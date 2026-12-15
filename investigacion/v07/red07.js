"use strict";
// Extensión aislada. El cálculo de V0.6 se importa sin modificar.
globalThis.Red07=(()=>{
const base=typeof require==="function"?require("../v06/red.cjs"):globalThis.Red06;
const suma=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const variantes={C0:{},Malla:{malla:true},Tiempo:{tiempo:true},Cielo:{cielo:true},Reparto:{reparto:true},
 SolarSub:{malla:true,tiempo:true,cielo:true,reparto:true,solarSub:true},
 Interior:{malla:true,tiempo:true,cielo:true,reparto:true,interior:true},
 C2:{malla:true,tiempo:true,cielo:true,reparto:true,fisica:true},
 C1:{malla:true,tiempo:true,cielo:true,reparto:true}};
function red(zonas,enlaces,op){
 return {op,enlaces,zonas:zonas.map(z=>{
  const caras=z.caras.filter(x=>x.area>0).map(x=>{
   const cara=Solar.normal(x.az??0,x.beta??(x.tipo==="techo"?0:90));
   const expuesta=["techo","muro"].includes(x.tipo);
   const nodos=x.capas.flatMap(a=>{
    if(a.r!=null)return [{R:a.r,C:0,t:25}];
    if(!op.malla)return base.nodos([a]);
    const p=base.material(a),n=Math.max(1,Math.min(12,Math.ceil(a.d/(p.penetracion/3))));
    return Array.from({length:n},()=>({R:p.R/n,C:p.C/n,t:25}));
   });
   if(!nodos.length||!(x.ri>0&&x.ri<1/3))throw Error("Revisar capas y resistencia interior de "+x.id);
   return {...x,expuesta,cara,nodos,fs:((1+cara.z)/2)**1.5,ext:25,sw:0};
  });
  const area=suma(caras,x=>x.area),piso=suma(caras,x=>x.tipo==="piso"?x.area:0);
  if(!(area>0&&z.V>0))throw Error("Área o volumen nulo en "+z.id);
  const vidrio=z.vidrio.map(x=>({...x,cara:Solar.normal(x.az,90)}));
  return {z,caras,vidrio,area,piso,C:z.V*1.2*1006,t:25,Hg:suma(vidrio,x=>x.area*x.u)};
 })};
}
function clima(m,i,k,p,op,lluvia=false){
 const h=i%24,w=base.tiempo(m,i,h,k,p,lluvia);
 if(op.tiempo){
  const old=m.horas[(i+m.horas.length-1)%m.horas.length],a=(k+1)/p;
  w.te=a*w.te+(1-a)*old[0];if(!w.mojada)w.tc=w.te;
  w.cielo=((a*m.horas[i][4]+(1-a)*old[4])/5.670374419e-8)**.25-273.15;
 }
 if(op.fisica||op.solarSub){
  w.sol=Solar.posicion(Math.floor(i/24)+1,h+(k+.5)/p,m);
  w.ghi=w.dhi+w.dni*Math.max(0,w.sol.z);
 }
 w.dia=Math.floor(i/24)+1;
 return w;
}
function luz(w,n,op,albedo){
 const mu=w.sol.z>0?Math.max(0,n.n*w.sol.n+n.e*w.sol.e+n.z*w.sol.z):0;
 const haz=w.dni*mu,iso=(1+n.z)/2;
 let total=Solar.incidente(w.sol,n,w.ghi,w.dni,w.dhi,albedo);
 if(op.cielo&&n.z<.999999&&w.sol.z>0){
  const dni0=1367*(1+.033*Math.cos(2*Math.PI*w.dia/365));
  const a=Math.min(1,w.dni/dni0);
  total+=w.dhi*a*(mu/Math.max(.08716,w.sol.z)-iso);
 }
 return {mu,haz,total};
}
// Transmitancia solar normal del sistema simple. EnergyPlus 25.1, 7.141–144.
function tau(u,g){
 const a=g<=.15?.41040*g:.085775*g*g+.963954*g-.084958;
 const b=g<.7206?.939998*g*g+.20332*g:1.30415*g-.30515;
 return Math.min(g,Math.max(0,a+(b-a)*Math.min(1,Math.max(0,(u-3.4)/1.1))));
}
function armar(o,w,d,dt,op){
 const H0=o.Hg+d.H;
 let haz=0,total=0,mu=0,sol=0,trans=0,directa=0;
 for(const v of o.vidrio){
  const l=luz(w,v.cara,op,d.albedo);
  const A=v.area*v.fraccion,J=l.haz*base.factor(l.mu),K=(l.total-l.haz)*base.difuso;
  const t=tau(v.u,v.g);
  sol+=A*v.g*(J+K);trans+=A*t*(J+K);directa+=A*t*J;
  haz+=l.haz*v.area;total+=l.total*v.area;mu=l.mu;
 }
 let rad=op.reparto?trans:.9*sol;
 let piso=op.reparto&&o.piso?directa:0;
 let salida=0;
 if(op.optica){
  const balance=op.optica({rad,directa,area:o.area,piso:o.piso,ventanas:o.vidrio,tau});
  rad=balance.absorbida;piso=balance.piso;salida=balance.salida;
 }
 const B0=H0*w.te+d.gan+sol-salida;
 let B=B0-d.rad-rad,H=H0,P=0,U=0,G=0;
 for(const x of o.caras){
  if(x.expuesta)x.sw=x.alpha*luz(w,x.cara,op,d.albedo).total;
  // Un corrimiento uniforme de referencia permite imponer el suelo mensual.
  x.des=x.tipo==="piso"?d.suelo-23:0;
  if(x.des)for(const n of x.nodos)n.t-=x.des;
  base.reducir(x,dt,w);
  x.bs=x.b+x.des*x.y;
  x.radSol=(rad-piso)/o.area+(x.tipo==="piso"?piso/o.piso:0);
  const hr=(op.fisica||op.interior)?base.radiativo(x.si??o.t,o.t,.9/(2-.9)):1/x.ri-3,D=x.y+3+hr;
  x.p=(x.bs+x.radSol+d.rad/o.area)/D;
  x.u=3/D;x.v=hr/D;
  G+=hr*x.area*(1-x.v);P+=hr*x.area*x.p;U+=hr*x.area*x.u;
 }
 for(const x of o.caras){
  B+=3*x.area*(x.p+x.v*P/G);H+=3*x.area*(1-x.u-x.v*U/G);
 }
 o.constantes={P,U,G,B0,H0,haz,total,mu,sol,trans,rad,piso};
 if(op.optica)o.constantes.salida=salida;
 return {H,B,C:o.C,t:o.t,...d.turno};
}
function paso(red,w,datos,dt){
 const eq=red.zonas.map((o,j)=>armar(o,w,datos[j],dt,red.op));
 const estados=Multizona.paso(eq,red.enlaces,dt);
 return red.zonas.map((o,j)=>{
  const r=estados[j],s=o.constantes,tr=(s.P+s.U*r.t)/s.G;
  let borde=0,Ts=0,Ti=0,ir=0,conv=0,solar=0,q=0,alm=0,swP=0,swT=0,swM=0,capas=[];
  for(const x of o.caras){
   x.si=x.p+x.u*r.t+x.v*tr-x.des;
   const antes=x.tipo==="techo"?x.nodos.map(n=>n.t):null;
   borde+=base.recuperar(x,dt,w);
   if(x.des){for(const n of x.nodos)n.t+=x.des;x.si+=x.des;}
   if(x.tipo==="piso")swP+=x.radSol*x.area;
   if(x.tipo==="muro")swM+=x.radSol*x.area;
   if(x.tipo==="techo"){
    Ts=x.ext;Ti=x.si;
    swT+=x.radSol*x.area;
    ir+=x.area*(x.hs*(w.cielo-x.ext)+x.hr*(w.te-x.ext));
    conv+=20*x.area*(w.tc-Ts);solar+=x.sw*x.area;q+=x.flujo;
    for(let k=0;k<x.nodos.length;k++){
     const n=x.nodos[k],pot=x.area*n.C*(n.t-antes[k])/dt;
     capas.push(pot);alm+=pot;
    }
   }
  }
  const residual=o.C*(r.t-o.t)/dt-(s.B0-s.H0*r.t+borde+r.W+r.intercambio);
  if(!Number.isFinite(residual)||Math.abs(residual)>1e-4)throw Error("Revisar cierre de "+o.z.id+" "+residual);
  o.t=r.t;
  return {...r,...s,Ts,Ti,ir,conv,solar,q,alm,capas,swP,swT,swM,residual};
 });
}
return {red,variantes,clima,paso,luz,tau};
})();
