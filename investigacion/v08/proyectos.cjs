"use strict";
require("../../tests/cargar.cjs");
for(const f of ["data/convencional","src/zonas","src/evaluacion","data/plantillas","casos/vivienda-urbana-luque/ambientes","src/fachadas","src/multizona"])require("../../"+f);
for(const f of ["red07","materiales","cielo","preparar"])require("../v07/"+f);
require("./biblioteca08.js");require("./residencial.js");
const path=require("node:path"),fs=require("node:fs");
const casos=()=>[["vivienda80",Fachadas.ejemplo()],["luque-unica",Proyectos.nuevo()],["luque-zonas",LuqueAmbientes()]];
module.exports={casos};
if(require.main===module){
 const folder=path.join(__dirname,'resultados'),tmp=path.join(__dirname,'../../../ep08/proyectos');
 fs.mkdirSync(tmp,{recursive:true});
 const ficha=[["sistema","nombre","tipo","material","espesor_m","lambda","densidad","cp","R_capa","capacidad_J_m2K","U_sistema","alfa_hipotesis","emisividad_hipotesis","procedencia","fuente"]];
 for(const s of Biblioteca08.sistemas)for(const c of s.capas){
   const m=Biblioteca08.materiales.find(x=>x.id===c.material);
   ficha.push([s.id,s.nombre,s.tipo,m.nombre,m.espesor,m.lambda,m.densidad,m.calor,m.espesor/m.lambda,m.espesor*m.calor*m.densidad,
    Motor.transmitancia(s,Biblioteca08.materiales),s.tipo==="piso"?"":s.tipo==="muro"?.4:.55,s.tipo==="piso"?"":.9,"supuesto",m.fuente]);
 }
 const csv=(file,a)=>fs.writeFileSync(path.join(folder,file),Proyectos.csv(a).replace(/\r/g,"").trimEnd()+"\n");
 csv('materiales.csv',ficha);
 const h=[["proyecto","modelo","escenario","mes","frio","calor","refrigeracion","calefaccion","iluminacion","equipos","acs","ventiladores","total","fuera","Kh","diferencia_kWh","porcentaje"]];
 for(const [nombre,d] of casos()){
  fs.writeFileSync(path.join(tmp,nombre+".json"),JSON.stringify(Proyectos.empaquetar(d)));
  for(const m of ["C1","C2"]){
   const {nuevo,total}=Residencial08.comparar(d,m);
   for(const k of ["base","propuesta"])for(let i=0;i<=12;i++){
    const x=i?nuevo[k].meses[i-1]:nuevo[k].anual,y=i?total[k].meses[i-1]:total[k].anual;
    const a=i?nuevo.base.meses[i-1].total:nuevo.base.anual.total,b=i?nuevo.propuesta.meses[i-1].total:nuevo.propuesta.anual.total;
    h.push([nombre,m,k,i,x.frio,x.calor,...Motor.usos.map(u=>y.consumo[u]),x.total,x.fuera,x.Kh,a-b,a?100*(1-b/a):null]);
   }
  }
 }
 csv('proyectos.csv',h);
}
