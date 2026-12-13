"use strict";
// Auditoría de solo lectura. El observador registra una copia efímera del módulo.
const fs=require("node:fs"), path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const raiz=path.join(__dirname,"../..");
const leer=f=>fs.readFileSync(path.join(raiz,f),"utf8");
require("../../tests/cargar.cjs");
for(const f of ["data/convencional","src/zonas","src/evaluacion","data/plantillas","casos/vivienda-urbana-luque/ambientes","src/fachadas"]) require("../../"+f);
const firma="a.frio+=frío;";
const src=leer("src/multizona.js");
assert.equal(src.split(firma).length,2);
let sumas;
globalThis.observar=(id,turnos,indice,frio)=>{
  const encendido=k=>turnos[(indice-k+168)%168].frioW>0;
  const a=sumas[id]??=[0,0,0];
  if(!encendido(1))a[0]+=frio;
  if(!encendido(1)||!encendido(2))a[1]+=frio;
  a[2]+=frio;
};
vm.runInThisContext(src.replace(firma,"observar(g.id,g.turnos,turno,frío);"+firma));
const arr=[["caso","escenario","zona","frio_kWh","primera_pct","primeras_dos_pct","total_kWh","solar_opaco_kWh","total_he25_kWh","solar_opaco_he25_kWh","delta_total_kWh"]];
for(const [nombre,caso] of [["vivienda80",Fachadas.ejemplo()],["luque-zonas",LuqueAmbientes()],["luque-unica",Proyectos.nuevo()]]){
  const c=Evaluacion.escenarios(caso);
  const original=JSON.parse(leer("documentacion/datos/"+nombre+"-resultados.json"));
  for(const k of ["base","propuesta"]){
    const e=c[k];
    const opaco=r=>r.meses.reduce((t,m)=>t+m.memoria.solarOpaco,0);
    const sim=(e)=>e.climas?Multizona.simular(c.proyecto,e,caso.biblioteca,caso.clima):Motor.comparar(c.proyecto,e,e,caso.biblioteca,caso.clima).base;
    const alt=structuredClone(e);
    for(const x of [...alt.muros,...alt.cubiertas])x.hExterior=25;
    sumas={};
    const altR=sim(alt);
    sumas={};
    const r=sim(e);
    assert.ok(Math.abs(original[k].anual.total-r.anual.total)<1e-6);
    if(!r.zonas)sumas.unica=[null,null,r.anual.frio];
    for(const [id,[una,dos,Q]] of Object.entries(sumas)){
      if(!Q)continue;
      arr.push([nombre,k,id,Q,una==null?"":100*una/Q,dos==null?"":100*dos/Q,r.anual.total,opaco(r),altR.anual.total,opaco(altR),altR.anual.total-r.anual.total]);
    }
  }
}
const csv=arr.map(a=>a.join(",")).join("\n")+"\n";
fs.writeFileSync(path.join(__dirname,"auditoria05.csv"),csv);
console.log(csv);
