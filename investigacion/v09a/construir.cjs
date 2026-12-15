"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const leer=f=>fs.readFileSync(path.join(__dirname,f),"utf8").replace(/\r\n/g,"\n").trimEnd();
let html=leer("../v08/Calculadora-experimental-V08.html");
function cambiar(a,b){
 assert.equal(html.split(a).length,2,"Marcador: "+a.slice(0,85));
 html=html.replace(a,()=>b);
}
function modulo(inicio,fin,contenido){
 const i=html.indexOf(inicio), f=html.indexOf(fin,i);
 assert.ok(i>=0&&f>i,inicio);
 html=html.slice(0,i)+contenido+"\n"+html.slice(f);
}
const anteriorEvaluacion=html.indexOf("globalThis.Evaluacion = (() => {");
const finEvaluacion=html.indexOf("\n})();",anteriorEvaluacion)+"\n})();".length;
assert.ok(anteriorEvaluacion>0&&finEvaluacion>anteriorEvaluacion);
html=html.slice(0,anteriorEvaluacion)+leer("../../src/evaluacion.js")+html.slice(finEvaluacion);
modulo("globalThis.Residencial08=(()=>{",'const meses = ["Ene",',leer("../v08/residencial.js")+"\n"+
 "globalThis.Propiedades09="+JSON.stringify(require("./propiedades.json"))+";\n"+leer("biblioteca.js"));
cambiar("<title>V0.8 experimental · Calculadora Energética Paraguay</title>","<title>V0.9a experimental · Calculadora Energética Paraguay</title>");
cambiar("<span>V0.8 · Experimental</span>","<span>V0.9a · Experimental</span>");
cambiar("<span>V0.8 experimental</span>","<span>V0.9a experimental</span>");
cambiar('const clave = "energia-py-investigacion08";','const clave = "energia-py-investigacion09a";');
cambiar("function catalogo08(){",leer("interfaz09.js")+"\nfunction catalogo08(){");
cambiar("tarjeta(\"Sistemas disponibles\",boton(\"catalogo08\",","referencia09()+tarjeta(\"Sistemas disponibles\",boton(\"catalogo08\",");
cambiar("const acciones = { comparar07,","const acciones = { activar09:cambiarReferencia09, catalogo09, producto09, guardarProducto09, comparar07,");
const civil='civil:Boolean(b().usarConvencional09)';
cambiar("actual:Residencial08.comparar(estado)","actual:Residencial08.comparar(estado,\"C2\",false,{"+civil+"})");
cambiar('Residencial08.comparar(estado,"C2",true).nuevo','Residencial08.comparar(estado,"C2",true,{'+civil+'}).nuevo');
cambiar('V0.8 experimental · C2 · Consumo operativo','V0.9a experimental · C2 · Consumo operativo');
cambiar('    <p class="bajada">Balance sensible con parámetros convencionales provisionales.',`    <p class="bajada">Referencia automática: ${"${"}b().usarConvencional09?"PY-ENV-09a-1, UTC−3":"histórica V0.8, hora EPW"${"}"}. Balance sensible con parámetros convencionales provisionales.`);
cambiar('Frente a dudas, consultar el informe V0.8.','Consultar el informe técnico V0.9a para el alcance de las comparaciones.');
cambiar('["version","motor","alcance","escenario","mes","final_kWh"','["version","motor","referencia_automatica","alcance","escenario","mes","final_kWh"');
cambiar('["0.8 experimental","C2","operativo sensible"','["0.9a experimental","C2",estado.biblioteca.usarConvencional09?"PY-ENV-09a-1":"V0.8","operativo sensible"');
cambiar('-V08-C2-operativo.csv','-V09a-C2-operativo.csv');
cambiar('nombreArchivo()+"-V08-entradas.json"','nombreArchivo()+"-V09a-entradas.json"');
cambiar('motor:"V0.8-C2",contenido:"Entradas de proyecto",referencia:"V0.5"','motor:"V0.9a-C2",contenido:"Entradas de proyecto",referencia:b().usarConvencional09?"PY-ENV-09a-1":"V0.8"');
cambiar('biblioteca-V08-entradas.json','biblioteca-V09a-entradas.json');
fs.writeFileSync(path.join(__dirname,"Calculadora-experimental-V09a.html"),html+"\n");
