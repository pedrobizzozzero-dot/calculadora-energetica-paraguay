"use strict";
/* Banco aislado. Convención de flujo positivo hacia el recinto.
   Resistencias por m² en las ramas. Potencias de zona en W, paso en s. */
require("../../src/unidades.js");
require("../../src/solar.js");
require("../../src/motor.js");
require("../../src/multizona.js");
const sigma=5.670374419e-8, suma=(xs,f)=>xs.reduce((s,x)=>s+f(x),0);
const caire=Unidades.kgAireM3*Unidades.cpAireJkgK;
function material(m) {
  if (![m.d,m.k,m.rho,m.cp].every(x=>Number.isFinite(x)&&x>0)) throw Error("Falta caracterizar la capa "+m.nombre);
  return {R:m.d/m.k,C:m.d*m.rho*m.cp,penetracion:Math.sqrt(86400*m.k/(Math.PI*m.rho*m.cp))};
}
// Convierte una ficha completa sin inventar densidades a partir de U.
function desdeFicha(s,b) {
  const faltan=[],capas=[];
  if (!s.capas?.length) faltan.push("composición");
  for (const f of s.capas??[]) {
    const m=b.materiales.find(x=>x.id===f.material);
    const x={nombre:m?.nombre??"resistencia equivalente",d:f.espesor??m?.espesor,k:m?.lambda,rho:m?.densidad,cp:m?.calor};
    if (f.r!=null||m?.r!=null||![x.d,x.k,x.rho,x.cp].every(v=>v>0)) faltan.push(x.nombre);
    else capas.push(x);
  }
  return faltan.length?{faltan,capas:null}:{capas,faltan};
}
function activa(capas) {
  let disponible=1,C=0;
  for(const m of capas.slice().reverse()){
    if(m.k<.1||disponible<=0) break;
    const x=material(m),espesor=Math.min(m.d,x.penetracion*disponible);
    C+=espesor*m.rho*m.cp;
    disponible-=espesor/x.penetracion;
  }
  return C;
}
function nodos(capas) {
  return capas.flatMap(m=>{
    const {R,C}=material(m),n=m.d>.08&&m.rho>500?2:1;
    return Array.from({length:n},()=>({R:R/n,C:C/n,t:25}));
  });
}
// Haz no polarizado, lámina transparente sin absorción, índice relativo 1,52.
function pasoVidrio(mu) {
  if(mu<=0) return 0;
  const n=1.52,ct=Math.sqrt(1-(1-mu*mu)/(n*n));
  const rs=((mu-n*ct)/(mu+n*ct))**2, rp=((n*mu-ct)/(n*mu+ct))**2;
  return ((1-rs)/(1+rs)+(1-rp)/(1+rp))/2;
}
const factor=mu=>pasoVidrio(mu)/pasoVidrio(1);
const difuso=suma(Array.from({length:100},(_,i)=>(i+.5)/100),mu=>2*mu*factor(mu)/100);
function radiativo(t,s,e){
  const T=t+273.15,S=s+273.15;
  return sigma*e*(T+S)*(T*T+S*S);
}
// Aproximación de bulbo húmedo por entalpía de aire saturado, presión en Pa.
function bulbo(t,td,p) {
  function w(T){const ps=610.78*Math.exp(17.2694*T/(237.3+T));return .62198*ps/(p-ps);}
  let a=Math.min(t,td),b=t;
  const E=1.006*t+w(a)*(2501+1.86*t);
  for(let i=0;i<26;i++){
    const m=(a+b)/2;
    if(1.006*m+w(m)*(2501+1.86*m)<E) a=m; else b=m;
  }
  return (a+b)/2;
}
function tiempo(met,i,hora,sub,pasos,lluvia){
  const [te,td,,p,ir,ghi,dni,dhi,mm]=met.horas[i];
  const previa=met.horas[(i+met.horas.length-1)%met.horas.length][8];
  const mojada=lluvia&&previa+(mm-previa)*(sub+1)/pasos>=.8;
  return {te,tc:mojada?bulbo(te,td,p):te,mojada,cielo:(ir/sigma)**.25-273.15,ghi,dni,dhi,
    sol:Solar.posicion(Math.floor(i/24)+1,hora+.5,met)};
}
function preparar(c,z,modelo) {
  const caras=z.caras.map(x=>({...x,cara:Solar.normal(x.az,x.tipo==="techo"?0:90)}));
  if(z.muebles.length) caras.push({id:"M",tipo:"mueble",capas:z.muebles,area:z.A,ri:.13,ventana:0});
  for(const x of caras){
    x.nodos=nodos(x.capas);
    x.ext=25;
    x.expuesta=x.tipo==="muro"||x.tipo==="techo";
    x.fs=x.tipo==="techo"?1:Math.pow(.5,1.5);
  }
  const R=modelo==="R", C=modelo==="C", area=suma(caras,x=>x.area);
  return {modelo,c,z,caras,area,t:25,tm:25,Ca:R?100000*z.A:caire*z.V,
    Cm:R||c.control?0:suma(caras,x=>x.area*(C?suma(x.nodos,n=>n.C):activa(x.capas))),
    Hm:3*area,metros:suma(caras,x=>x.ventana)};
}
function condiciones(o,w,h,fraccion=.9,angular=true) {
  const {c,z,modelo}=o;
  let sol=0;
  const activo=z.mando[h],R=modelo==="R";
  let rad=0,ganancia=0;
  for(const [k,key] of ["persona","luz","equipo"].entries()){
    ganancia+=z[key][h];
    if(!c.control&&!R)rad+=c.rad[k]*z[key][h];
  }
  for(const x of o.caras){
    if(!x.expuesta)continue;
    const I=Solar.incidente(w.sol,x.cara,w.ghi,w.dni,w.dhi,.2);
    x.sw=I*x.alpha;
    if(x.ventana){
      const mu=w.sol.z>0?Math.max(0,w.sol.n*x.cara.n+w.sol.e*x.cara.e):0;
      const haz=w.dni*mu;
      const J=R||!angular?I:haz*factor(mu)+(I-haz)*difuso;
      sol+=Motor.solarVidrio(x.ventana,1,c.g,c.sombra,J);
    }
  }
  const H=Motor.hAire(z.ren,z.V)+c.ug*o.metros;
  if(!R) rad+=fraccion*sol;
  return {H,B:H*w.te+ganancia+sol-rad,rad,sol,
    frioC:activo?c.frio:Infinity,calorC:activo?c.calor:-Infinity,
    frioW:activo?(c.limite||Infinity):0,calorW:activo?(c.limite||Infinity):0};
}
function exterior(x,w) {
  const hs=x.fs*radiativo(x.ext,w.cielo,x.emis);
  const hr=(1-x.fs)*radiativo(x.ext,w.te,x.emis);
  x.hs=hs;x.hr=hr;
  x.h=20+hs+hr;
  x.f=20*w.tc+hs*w.cielo+hr*w.te+x.sw;
}
function ir(x,w) {return x.hs*(w.cielo-x.ext)+x.hr*(w.te-x.ext);}
// Reducción de una cadena por unidad de superficie. f - y*T es el flujo
// entrante. Cada relación guardada permite recuperar las temperaturas.
function reducir(x,dt,w) {
  let y=0,f=0;
  if(x.expuesta){exterior(x,w);y=x.h;f=x.f;}
  let mitad=0;
  for(const n of x.nodos){
    const r=mitad+n.R/2;
    if(x.tipo==="piso"&&!mitad){y=1/r;f=23*y;}
    else {const div=1+r*y;y/=div;f/=div;}
    const almacenamiento=n.C/dt;
    y+=almacenamiento;f+=almacenamiento*n.t;
    n.y=y;n.f=f;n.r=r;
    mitad=n.R/2;
  }
  const div=1+mitad*y;
  x.y=y/div;x.b=f/div;
}
function recuperar(x,dt,w) {
  let t=x.si,mitad=0,almacen=0;
  for(let i=x.nodos.length-1;i>=0;i--){
    const n=x.nodos[i],r=mitad+n.R/2;
    t=(t+r*n.f)/(1+r*n.y);
    almacen+=n.C*(t-n.t)/dt;
    n.t=t;
    mitad=n.R/2;
  }
  let entrada=0;
  if(x.expuesta){
    x.ext=(t+mitad*x.f)/(1+mitad*x.h);
    entrada=x.f-x.h*x.ext;
  }else if(x.tipo==="piso")entrada=(23-t)/mitad;
  x.flujo=x.area*(x.b-x.y*x.si);
  return x.area*(entrada-almacen);
}
// Proyección en el aire de cada zona. El banco no tiene enlaces interiores.
function aire(t,C,dt,d) {
  const D=C/dt+d.H, libre=(C/dt*t+d.B)/D;
  const objetivo=Math.min(d.frioC,Math.max(d.calorC,libre));
  const W=Math.max(-d.frioW,Math.min(d.calorW,(objetivo-libre)*D));
  return {t:libre+W/D,W};
}
function paso(o,dt,w,h,fraccion=.9,angular=true) {
  const {modelo,c,caras,t,Ca,Cm,Hm}=o;
  const d=condiciones(o,w,h,fraccion,angular);
  const H0=d.H,B0=d.B;
  let r,borde=0,IR=null,Ts=null,radiante=null,flujo=null,almacen=0,conv=0;
  if(modelo==="C"&&!c.control){
    // Estrella radiante sin capacidad. Tsi = p + u Ta + v Tr.
    let G=0,P=0,U=0;
    for(const x of caras){
      reducir(x,dt,w);
      const hc=3,hr=1/x.ri-hc,D=x.y+hc+hr;
      x.p=(x.b+d.rad/o.area)/D;
      x.u=hc/D;x.v=hr/D;
      G+=hr*x.area*(1-x.v);
      P+=hr*x.area*x.p;
      U+=hr*x.area*x.u;
    }
    for(const x of caras){
      d.B+=3*x.area*(x.p+x.v*P/G);
      d.H+=3*x.area*(1-x.u-x.v*U/G);
    }
    r=aire(t,Ca,dt,d);
    radiante=(P+U*r.t)/G;
    for(const x of caras){
      x.si=x.p+x.u*r.t+x.v*radiante;
      borde+=recuperar(x,dt,w);
      if(x.id==="T"){IR=ir(x,w)*x.area;Ts=x.ext;flujo=x.flujo;conv=20*x.area*(w.tc-Ts);}
    }
  } else {
    for(const x of caras){
      if(x.tipo==="mueble")continue;
      if(c.control){
        x.Y=x.U;x.F=x.U*({caliente:35,frio:10,ganancia:25}[c.control]);
      }else if(x.tipo==="piso"){
        x.Y=x.U;x.F=x.U*23;
      }else if(modelo==="B"){
        exterior(x,w);
        x.Y=1/(x.R+x.ri+1/x.h);x.F=x.Y*x.f/x.h;
      }else{
        x.Y=x.U;x.F=x.U*w.te+Motor.solarOpaco(x.U,1,x.sw,modelo==="R"?20:25);
      }
      d.H+=x.area*x.Y;d.B+=x.area*x.F;
    }
    if(Cm){
      const D=Cm/dt+Hm;
      d.H+=Hm*(1-Hm/D);d.B+=Hm*(Cm/dt*o.tm+d.rad)/D;
    }
    r=modelo==="R"?Multizona.paso([{...d,t,C:Ca}],[[]],dt)[0]:aire(t,Ca,dt,d);
    if(Cm){
      const nuevo=(Cm/dt*o.tm+Hm*r.t+d.rad)/(Cm/dt+Hm);
      almacen=Cm*(nuevo-o.tm)/dt;
      o.tm=nuevo;
    }
    for(const x of caras){
      if(x.tipo==="mueble")continue;
      const q=x.F-x.Y*r.t;
      borde+=x.area*q;
      if(x.id==="T")flujo=x.area*q;
      if(modelo==="B"&&x.expuesta&&!c.control){
        x.ext=(x.f-q)/x.h;
        if(x.id==="T"){IR=ir(x,w)*x.area;Ts=x.ext;conv=20*x.area*(w.tc-Ts);}
      }
    }
  }
  const residuo=Ca*(r.t-t)/dt+almacen-(B0-H0*r.t+d.rad+borde+r.W);
  o.t=r.t;
  if(!Number.isFinite(residuo)||!Number.isFinite(r.t))throw Error("Balance no finito");
  return {T:r.t,W:r.W,residuo,IR,Ts,sol:d.sol,radiante,flujo,conv};
}
module.exports={material,desdeFicha,activa,nodos,factor,difuso,radiativo,bulbo,tiempo,preparar,condiciones,exterior,reducir,recuperar,aire,paso};
