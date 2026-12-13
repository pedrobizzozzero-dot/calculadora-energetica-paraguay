"use strict";
require("../../tests/cargar.cjs");for(const f of ["data/convencional","src/zonas","src/evaluacion","data/plantillas","casos/vivienda-urbana-luque/ambientes","src/fachadas"])require("../../"+f);require("../../src/multizona");for(const f of ["red07","materiales","cielo","preparar","adaptador"])require("./"+f);
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const filas=[["caso","escenario","periodo","indicador","V05","C2","diferencia"]],zonas=[];
for(const [id,d] of [["vivienda80",Fachadas.ejemplo()],["luque-unica",Proyectos.nuevo()],["luque-zonas",LuqueAmbientes()]]){
 const original=JSON.stringify(d);
 const r=Experimental07.comparar(Proyectos.empaquetar(d));
 assert.equal(original,JSON.stringify(d));
 const ref=require("../../documentacion/datos/"+id+"-resultados.json");
 const {nuevo:n,viejo:v}=r;
 const fila=(k,mes,i,a,b)=>filas.push([id,k,mes,i,a,b,a==null||b==null?null:b-a]);
 for(const k of ["base","propuesta"]){
  assert.ok(Math.abs(v[k].anual.total-ref[k].anual.total)<1e-5);
  for(const i of ["frio","calor","clima","total","fuera"])fila(k,0,i,v[k].anual[i],n[k].anual[i]);
  for(let j=0;j<12;j++)for(const i of ["frio","calor","clima","total"]){
   fila(k,j+1,i,v[k].meses[j][i],n[k].meses[j][i]);
   assert.ok(Number.isFinite(v[k].meses[j][i]));
  }
  for(const z of n[k].zona)zonas.push({idCaso:id,escenario:k,...z});
 }
 for(const i of ["ahorro","pct"])fila("comparacion",0,i,v[i],n[i]);
 console.log(id,n.base.anual.total,n.propuesta.anual.total,n.pct,r.ms);
 fs.writeFileSync(path.join(__dirname,"resultados",id+".json"),JSON.stringify(r,null,1)+"\n");
}
fs.writeFileSync(path.join(__dirname,"resultados/historicos.csv"),filas.map(r=>r.join(",")).join("\n")+"\n");
fs.writeFileSync(path.join(__dirname,"resultados/historicos-zonas.csv"),[Object.keys(zonas[0]),...zonas.map(x=>Object.values(x))].map(r=>r.join(",")).join("\n")+"\n");
