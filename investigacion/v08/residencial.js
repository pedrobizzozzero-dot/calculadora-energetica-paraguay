"use strict";
globalThis.Residencial08=(()=>{
const suma=(xs,f)=>xs.reduce((s,x)=>s+f(x),0);
function fisico(id){
 const [d,k,rho,cp]=Materiales07[id];
 return {nombre:id,d,k,rho,cp};
}
function equivalente(R,id){
 if(!(R>0))throw Error("La resistencia sólida debe ser positiva.");
 const m=fisico(id);
 m.d=Math.min(m.d,m.k*R);
 const resto=R-m.d/m.k;
 return [...(resto>1e-10?[{r:resto}]:[]),m];
}
function sistema(s,b,tipo,avisos){
 const U=Motor.transmitancia(s,b.materiales);
 const R=1/U-s.rse-s.rsi;
 if(!(R>0))throw Error("Revisar las películas de "+s.nombre);
 const familia=tipo==="muro"?"ladrillo":"losa";
 let capas=[];
 const estimar=(r)=>{
  avisos.add(s.nombre+" · masa equivalente de "+familia+" y resistencia residual. Confirmar composición.");
  return equivalente(r,familia);
 };
 if(s.modo==="directa")capas=estimar(R);
 else for(const f of s.capas){
  const mat=b.materiales.find(x=>x.id===f.material);
  const r=f.r??mat?.r;
  if(r!=null){
   if(r>0)capas.push(...(mat?.sinMasa && f.r==null ? [{r}] : estimar(r)));
   continue;
  }
  if(!mat)throw Error("Falta una capa de "+s.nombre);
  const pred=Materiales07[mat.id];
  if(!mat.densidad||!mat.calor){
   if(!pred)throw Error("Faltan densidad o calor específico de "+mat.nombre+". La versión anterior sigue disponible.");
   avisos.add(mat.nombre+" · propiedades dinámicas provisionales de la biblioteca base de V0.7.");
  }
  capas.push({nombre:mat.nombre,d:f.espesor??mat.espesor,k:mat.lambda,rho:mat.densidad??pred?.[2],cp:mat.calor??pred?.[3]});
 }
 if(Math.abs(suma(capas,x=>x.r??x.d/x.k)-R)>1e-6)throw Error("No coincide la resistencia de "+s.nombre);
 return capas;
}
function unica(p,e,geo){
 const V=Motor.volumenProyecto(p);
 const op=[...e.muros.map((x,j)=>({...x,area:geo[j].neto,pendiente:90})),...e.cubiertas];
 const vidrio=e.aberturas.map(x=>({...x,cara:Solar.normal(e.muros.find(y=>y.id===x.muro).azimut+p.rotacion,90)}));
 const cargas=Array.from({length:24},(_,h)=>{
  const luz=suma(e.luces,x=>x.cantidad*x.potencia*x.control*p.perfiles[x.perfil][h]*x.calor);
  const equipo=suma(e.equipos,x=>Motor.potenciaEquipo(x,p.perfiles[x.perfil][h],365*suma(p.perfiles[x.perfil],v=>v)||1)*x.calor);
  const fan=suma(e.ventiladores??[],x=>x.cantidad*x.potencia*p.perfiles[x.perfil][h]);
  const gente=p.personas*(p.perfiles.despiertos[h]*p.sensibleDespierto+p.perfiles.dormidos[h]*p.sensibleDormido);
  return {ganancias:luz+equipo+fan+gente,rad:.6*luz+.3*(equipo+fan+gente),
    Hvent:Motor.hAire(e.infiltracion+e.higiene+e.mecanica*p.perfiles.ventilacionMecanica[h],V)};
 });
 const turnos=Array.from({length:168},(_,i)=>{
  const on=p.climatizada>0&&p.perfiles.climatizacion[i%24]===1;
  return {frioC:on?p.consignaFrio:Infinity,calorC:on?p.consignaCalor:-Infinity,frioW:on?Infinity:0,calorW:on?Infinity:0,
   divisorFrio:1/Motor.rendimiento(e.modoFrio,e.eficienciaFrio),divisorCalor:1/Motor.rendimiento(e.modoCalor,e.eficienciaCalor)};
 });
 return {enlaces:[[]],nodos:[{id:"unica",nombre:"Zona única",area:p.util,volumen:V,op,vidrio,cargas,turnos}]};
}
function preparar(p,e,b,avisos){
 const geo=Motor.validarEscenario(e,p,b);
 const multi=p.modoTermico==="ambientes";
 const {nodos,enlaces}=multi?preparar07(p,e,b,geo):unica(p,e,geo);
 if(!multi)avisos.add("Zona única · se conserva el prorrateo histórico y la potencia ideal. Las horas no prueban suficiencia de equipo.");
 const zonas=nodos.map(g=>{
  const caras=g.op.filter(x=>x.area>0).map(x=>{
   const tipo=e.muros.some(y=>y.id&&y.id===x.id)?"muro":"techo";
   const s=b.sistemas.find(y=>y.id===x.sistema);
   if(x.hExterior!==20)avisos.add("Coeficiente solar histórico separado del balance de C, que usa convección de 20 W/(m²·K).");
   return {id:x.id??x.nombre,tipo,area:x.area,az:x.azimut+p.rotacion,beta:x.pendiente,ri:s.rsi,
    alpha:x.absortancia*Motor.factorCubierta(x),emis:x.emisividad??.9,capas:sistema(s,b,tipo,avisos)};
  });
  const area=multi?suma(g.ambientes,Zonas.areaPiso):p.piso;
  if(area&&e.uPiso){
   const ficha=b.sistemas.find(s=>s.id===e.sistemaPiso);
   if(ficha?.modo==="capas"&&ficha.rse===0){
     caras.push({tipo:"piso",area,ri:ficha.rsi,capas:sistema(ficha,b,"piso",avisos)});
     avisos.add("Piso por capas con temperatura mensual impuesta. Verificar resistencia efectiva del terreno.");
   }else{
   caras.push({tipo:"piso",area,ri:.17,capas:equivalente(1/e.uPiso-.17,"piso")});
   avisos.add("Piso equivalente con base de hormigón y temperatura mensual de terreno.");
   }
  }
  caras.push({tipo:"mueble",area:g.area,ri:.13,capas:[fisico("madera")]});
  const vidrio=g.vidrio.map(v=>({tipo:v.tipo,area:v.area,u:v.u,g:v.factorSolar*v.sombra,fraccion:Motor.fraccionSolar(v),
    az:Math.atan2(v.cara.e,v.cara.n)*180/Math.PI}));
  return {id:g.id,nombre:g.nombre,V:g.volumen,caras,vidrio,horas:g.turnos.map((turno,i)=>{
   const c=g.cargas[i%24];
   return {turno,H:c.Hvent+e.puentesWK*g.area/p.util,gan:c.ganancias,rad:c.rad,albedo:p.albedo};
  })};
 });
 return {zonas,enlaces,factor:multi?1:p.climatizada/p.util};
}
function meteorologia(c){
 const ir=IR07[c.sha256EPW];
 if(ir?.length!==8760)throw Error("El cálculo experimental requiere una de las tres estaciones originales con radiación infrarroja disponible.");
 return {latitud:c.latitud,longitud:c.longitud,utc:c.utc,horas:c.meses.flat().map((h,i)=>[...h.slice(0,4),ir[i],...h.slice(4,7),0])};
}
function correr(d,p,e,r,m,met,avisos,ideal=false,civil=false){
 const {zonas,enlaces,factor}=preparar(p,e,d.biblioteca,avisos);
 const servicio=zonas.map(z=>({id:z.id,turnos:z.horas.map(({turno:a})=>[a.frioW>0?a.frioC:null,a.calorW>0?a.calorC:null]),potencias:z.horas.map(({turno:a})=>[a.frioW,a.calorW])}));
 const con=servicio.filter(z=>z.turnos.some(x=>x.some(t=>t!=null))).length;
 if(con>0&&con<zonas.length){
   const H=Math.max(0,...enlaces.flat().map(x=>x.H));
   avisos.add(H>0?"Climatización parcial con contacto interior. Mayor conductancia declarada "+H.toFixed(1)+" W/K. Revisar tabiques, puertas y mezcla de aire.":"Climatización parcial sin intercambio declarado. Si hay comunicación frecuente, comparar con particiones en modo avanzado.");
 }
 if(ideal)for(const z of zonas)for(const d of z.horas){
   const t=d.turno;
   d.turno={...t,frioW:t.frioW?Infinity:0,calorW:t.calorW?Infinity:0};
 }
 const red=Red07.red(zonas,enlaces,Red07.variantes[m]);
 const resumen=()=>({frio:0,calor:0,clima:0,refrigeracion:0,calefaccion:0,fueraInicio:0,KhInicio:0,fuera:0,Kh:0,programadas:0,arranque:0,intercambio:0});
 const zona=zonas.map(z=>({id:z.id,nombre:z.nombre,...resumen()}));
 const meses=r.meses.map((x,j)=>({mes:j+1,...resumen(),otros:x.total-x.consumo.refrigeracion-x.consumo.calefaccion}));
 let max=0;
 const offset=civil?-3-met.utc:0;
 if(!Number.isInteger(offset))throw Error("La conversión horaria requiere un huso EPW entero.");
 const mesesPorHora=d.clima.meses.flatMap((x,j)=>Array(x.length).fill(j));
 for(let i=-744;i<8760;i++){
  const k=(i+8760)%8760,civilK=k+offset,h=(civilK+8760)%24;
  const turno=Zonas.diaSemana(d.clima,Math.floor(civilK/24))*24+h;
  const mes=mesesPorHora[(civilK+8760)%8760], mesEPW=mesesPorHora[k];
  const datos=zonas.map(z=>{
   const dato=z.horas[turno];
   dato.suelo=d.clima.terreno05mC[mesEPW];
   return dato;
  });
  for(let j=0;j<4;j++){
   const est=Red07.paso(red,Red07.clima(met,k,j,4,red.op),datos,900);
   if(i<0)continue;
   for(let l=0;l<est.length;l++){
    const x=est[l],a=datos[l].turno;
    const frio=Math.max(0,-x.W)/4000*factor,calor=Math.max(0,x.W)/4000*factor;
    const activo=a.frioW>0||a.calorW>0;
    const ini=activo&&[1,2].some(offset=>!zonas[l].horas[(turno+168-offset)%168].turno.frioW);
    max=Math.max(max,Math.abs(x.residual));
    for(const q of [meses[mes],zona[l]]){
     q.refrigeracion+=frio*a.divisorFrio;q.calefaccion+=calor*a.divisorCalor;
     if(ini){q.fueraInicio+=x.desviacion>.1?.25:0;q.KhInicio+=x.desviacion/4;}
     q.frio+=frio;q.calor+=calor;q.clima+=frio*a.divisorFrio+calor*a.divisorCalor;
     q.fuera+=x.desviacion>.1?.25:0;q.Kh+=x.desviacion/4;
     if(ini)q.arranque+=frio;
     q.programadas+=activo?.25:0;q.intercambio+=x.intercambio/4000;
    }
   }
  }
 }
 for(const q of meses)q.total=q.clima+q.otros;
 const anual=Object.fromEntries([...Object.keys(resumen()),"total","otros"].map(k=>[k,suma(meses,v=>v[k])]));
 if(!Number.isFinite(anual.total))throw Error("Revisar las propiedades térmicas.");
 return {meses,anual,zona,max,servicio};
}
function anterior(r){
 const conv=x=>({frio:x.frio,calor:x.calor,clima:x.consumo.refrigeracion+x.consumo.calefaccion,total:x.total});
 const fuera=r.zonas?suma(r.zonas,x=>x.horasInsatisfechas):null;
 return {anual:{...conv(r.anual),fuera},meses:r.meses.map(x=>conv({...x,...x.memoria}))};
}
function comparar(entrada,m="C2",ideal=false,{civil=false}={}){
 const inicio=performance.now(),avisos=new Set();
 const d=entrada.formato||typeof entrada==="string"?Proyectos.abrir(entrada).estado:structuredClone(entrada);
 const e=Evaluacion.escenarios(d),r=Evaluacion.calcular(d,e),met=meteorologia(d.clima);
 const nuevo={},viejo={};
 for(const k of ["base","propuesta"]){
  viejo[k]=anterior(r[k]);
  nuevo[k]=correr(d,e.proyecto,e[k],r[k],m,met,avisos,ideal,civil);
 }
 for(const a of [nuevo,viejo]){
  a.ahorro=a.base.anual.total-a.propuesta.anual.total;
  a.pct=a.base.anual.total?100*a.ahorro/a.base.anual.total:null;
 }
 const pares=[nuevo.base,nuevo.propuesta];
 const firma=k=>JSON.stringify(k.servicio.map(x=>[x.id,x.turnos]));
 const comun=firma(pares[0])===firma(pares[1]);
 const potencia=JSON.stringify(pares[0].servicio)===JSON.stringify(pares[1].servicio);
 const insuficiente=pares.some(x=>x.anual.fuera>0);
 const hayServicio=pares.every(x=>x.anual.programadas>0);
 if(!hayServicio)avisos.add("Falta servicio programado. El escenario sin equipo no demuestra eficiencia energética.");
 if(!comun)avisos.add("Los horarios, las consignas o la cobertura de los ambientes difieren. Igualarlos antes de atribuir ahorros.");
 if(!potencia&&comun)avisos.add("Diferencias de potencia instalada. Consultar la comparación sin límite.");
 if(insuficiente)avisos.add("Hay desvíos superiores a 0,1 K durante el servicio. El consumo reducido puede deberse a falta de potencia.");
 const vista={};
 for(const k of ["base","propuesta"]){
   const meses=r[k].meses.map((x,i)=>{
     const y=nuevo[k].meses[i],consumo={...x.consumo,refrigeracion:y.refrigeracion,calefaccion:y.calefaccion};
     const fuentes={...x.fuentes,electricidad:x.fuentes.electricidad+y.total-x.total};
     return {...y,consumo,fuentes,memoria:{frio:y.frio,calor:y.calor}};
   });
   vista[k]={meses,anual:Motor.consolidar(meses,e.proyecto.construida)};
 }
 const total=Motor.compararResultados(e.proyecto,vista.base,vista.propuesta,d.clima,e.proyecto.modoTermico==="ambientes");
 return {m,nuevo,viejo,total,comun,potencia,insuficiente,hayServicio,ideal,avisos:[...avisos],ms:performance.now()-inicio};
}
return {comparar,preparar,sistema,meteorologia};
})();
