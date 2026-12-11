"use strict";
// Node.js sin dependencias. Crea dos CSV reproducibles de la revisión V0.3.
const fs=require("node:fs");
const path=require("node:path");
const {Proyectos,Motor}=require("../tests/cargar.cjs");
for (const fuente of ["data/convencional","src/zonas","src/multizona","src/evaluacion","casos/vivienda-urbana-luque/ambientes"]) require("../"+fuente);
const dir=path.join(__dirname,"../revision-tecnica");
const original=Evaluacion.calcular(Proyectos.nuevo());
const d=LuqueAmbientes();
const r=Evaluacion.calcular(d);
const antes=r.propuesta.anual.total;
const guardar=(nombre,filas)=>fs.writeFileSync(path.join(dir,nombre),Proyectos.csv(filas.map(f=>f.map(x=>typeof x==="number"?Number(x.toFixed(8)):x))).replaceAll("\r\n","\n"));
guardar("RESULTADOS_V0.3.csv",[
  ["modelo","base_kWh","propuesta_kWh","ahorro_pct","frio_base_util_kWh","frio_propuesta_util_kWh"],
  ["V0.2 y V0.3 global",original.base.anual.total,original.propuesta.anual.total,original.ahorroPct,original.base.anual.frio,original.propuesta.anual.frio],
  ["V0.3 por ambientes",r.base.anual.total,r.propuesta.anual.total,r.ahorroPct,r.base.anual.frio,r.propuesta.anual.frio],
  ["Manual, Tabla 4.3",5318,3311,37.74,null,null],
]);
const acciones=[
  ["EPS de muro 50 → 100 mm",x=>{x.biblioteca.sistemas.find(s=>s.id==="muro-eps").capas[0].espesor=.1;}],
  ["EPS de cubierta 50 → 100 mm",x=>{x.biblioteca.sistemas.find(s=>s.id==="techo-eps").capas[0].espesor=.1;}],
  ["Rotación 0 → 90°",x=>{x.proyecto.rotacion=90;}],
  ["Mayor superficie de ventanas (+25 %)",x=>{x.propuesta.aberturas.filter(a=>a.tipo==="ventana").forEach(a=>a.area*=1.25);}],
  ["Factor solar de vidrio 0,80 → 0,60",x=>{x.propuesta.aberturas.filter(a=>a.tipo==="ventana").forEach(a=>a.factorSolar=.6);}],
  ["Sombra de ventanas 0,75 → 0,50",x=>{x.propuesta.aberturas.filter(a=>a.tipo==="ventana").forEach(a=>a.sombra=.5);}],
  ["Ventilación higiénica 0,30 → 0,60 ren/h",x=>{x.propuesta.higiene=.6;}],
  ["COP de frío +25 %",x=>{x.propuesta.climas.forEach(a=>a.copFrio*=1.25);}],
  ["Horas de uso +2 h por equipo",x=>{x.propuesta.climas.forEach(a=>a.horas+=2);}],
  ["Consigna de frío +1 °C",x=>{x.propuesta.climas.forEach(a=>a.frioC+=1);}],
];
guardar("SENSIBILIDAD_V0.3.csv",[
  ["cambio_unico","original_propuesta_kWh","variacion_kWh","delta_kWh","delta_pct","frio_util_kWh","horas_no_satisfechas_suma_zonas"],
  ...acciones.map(([etiqueta,editar])=>{
    const x=LuqueAmbientes();
    editar(x);
    const {propuesta:s}=Evaluacion.calcular(x);
    return [etiqueta,antes,s.anual.total,s.anual.total-antes,100*(s.anual.total/antes-1),s.anual.frio,
      s.zonas.reduce((a,z)=>a+z.horasInsatisfechas,0)];
  }),
]);
guardar("PASO_TERMICO_V0.3.csv",[
  ["pasos_por_hora","base_kWh","propuesta_kWh","frio_base_kWh","frio_propuesta_kWh","residuo_maximo_W"],
  ...[1,2,4,8].map(pasos=>{
    const c=Evaluacion.escenarios(d);
    const a=Multizona.simular(c.proyecto,c.base,d.biblioteca,d.clima,pasos);
    const b=Multizona.simular(c.proyecto,c.propuesta,d.biblioteca,d.clima,pasos);
    return [pasos,a.anual.total,b.anual.total,a.anual.frio,b.anual.frio,Math.max(a.residuoMaxW,b.residuoMaxW).toExponential(5)];
  }),
]);
