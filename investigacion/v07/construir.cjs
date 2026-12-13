"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const leer=f=>fs.readFileSync(path.join(__dirname,f),"utf8");
let html=leer("../../Calculadora-GBC.html");
function cambiar(a,b){
 assert.equal(html.split(a).length,2,a.slice(0,90));
 html=html.replace(a,()=>b);
}
const red=leer("../v06/red.cjs").replace(/^require\(.*?\);/gm,"").replace("module.exports=","globalThis.Red06=");
const js=["cielo.js","materiales.js","preparar.js","red07.js","adaptador.js"].map(leer).join("\n");
const css=`<style>.elegir07,.dato07{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;margin:18px 0}.elegir07 label{flex:1;min-width:min(220px,100%)}.elegir07 select{display:block;width:100%;margin-top:6px}.dato07 div{background:#f2f6ed;padding:18px;border-radius:12px;flex:1;font-size:14px;color:#304537}.dato07 strong{display:block;font-size:24px;padding-top:5px;color:#274417}.exp07 h3{margin:22px 0 10px}.exp07 details{margin:14px 0}.exp07 summary{cursor:pointer;color:#396300;font-weight:600}.exp07 .tabla{overflow:auto}.exp07 li{margin:6px 0}</style>`;
cambiar("</head>",css+"</head>");
cambiar("const clave = \"energia-py-v1\";",'const clave = "energia-py-investigacion07";');
cambiar("<title>Calculadora Energética Paraguay</title>","<title>V0.7 experimental · Calculadora Energética Paraguay</title>");
cambiar("<span>Versión 0.5 · Experimental</span>","<span>V0.7 · Investigación</span>");
cambiar("<span>Proyecto</span>","<span>V0.7 experimental</span>");
cambiar("  function avanzada() {",leer("panel.js")+"\n  function avanzada() {");
const t='encabezado("Configuración avanzada","Respaldo, ajustes de referencia y alcance técnico.") +';
cambiar(t,t+' panelTermico() +');
cambiar("  const acciones = {","  const acciones = { comparar07,");
cambiar('tarjeta("Cuándo revisar un supuesto"','tarjeta("Supuestos del cálculo V0.5"');
const tag='const meses = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];';
cambiar(tag,'(()=>{'+red+'\n})();\n'+js+'\n'+tag);
fs.writeFileSync(path.join(__dirname,"Calculadora-experimental-V07.html"),html.trimEnd()+"\n");
