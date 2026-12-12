"use strict";
// Comparación de resultados históricos de una segunda copia, ejecutada en otro proceso.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
if(!process.argv[2])throw Error("Indicar la carpeta de la edición 0.4.");
const programa=[
  'const {Proyectos}=require("./tests/cargar.cjs");',
  'for(const m of ["data/convencional","src/zonas","src/multizona","src/evaluacion","data/plantillas","casos/vivienda-urbana-luque/ambientes","src/fachadas"]) require("./"+m);',
  'const casos=[Proyectos.abrir(require("./casos/vivienda-80.json")).estado,Proyectos.nuevo(),LuqueAmbientes()];',
  'process.stdout.write(JSON.stringify(casos.map(d=>Evaluacion.calcular(d))));'
].join("\n");
const anterior=JSON.parse(execFileSync(process.execPath,["-e",programa],{cwd:path.resolve(process.argv[2])}));
let n=0;
function verificar(a,b,clave){
  if (typeof a==="number"){assert.equal(a,b,clave);n++;}
  if (a && typeof a==="object") for (const k of Object.keys(a)) verificar(a[k],b[k],clave+"."+k);
}
for(const [i,nombre] of ["vivienda80","luque-unica","luque-zonas"].entries()){
 const actual=JSON.parse(fs.readFileSync(path.join(__dirname,"../documentacion/datos",nombre+"-resultados.json"),"utf8"));
 verificar(anterior[i],actual,nombre);
 console.log(nombre,actual.base.anual.total,actual.propuesta.anual.total);
}
console.log(n,"valores numéricos históricos idénticos");