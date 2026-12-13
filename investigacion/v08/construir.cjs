"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const leer=f=>fs.readFileSync(path.join(__dirname,f),"utf8").replace(/\r\n/g,"\n");
let html=leer("../../Calculadora-GBC.html");
function cambiar(a,b){
 assert.equal(html.split(a).length,2,a.slice(0,90));
 html=html.replace(a,()=>b);
}
const red=leer("../v06/red.cjs").replace(/^require\(.*?\);/gm,"").replace("module.exports=","globalThis.Red06=");
const js=["../v07/cielo.js","../v07/materiales.js","../v07/preparar.js","../v07/red07.js","biblioteca08.js","residencial.js"].map(leer).join("\n");
const css=`<style>.elegir07,.dato07{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;margin:18px 0}.elegir07 label{flex:1;min-width:min(220px,100%)}.elegir07 select{display:block;width:100%;margin-top:6px}.dato07 div{background:#f2f6ed;padding:18px;border-radius:12px;flex:1;font-size:14px;color:#304537}.dato07 strong{display:block;font-size:24px;padding-top:5px;color:#274417}.exp07 h3{margin:22px 0 10px}main details{margin:14px 0}main summary{cursor:pointer;color:#396300;font-weight:600}main .tabla{overflow:auto}main li{margin:6px 0}.tarjeta{min-width:0}.tarjeta p,.aviso{overflow-wrap:anywhere}#ideal08{margin-top:16px}</style>`;
cambiar("</head>",css+"</head>");
cambiar('const clave = "energia-py-v1";','const clave = "energia-py-investigacion08";');
cambiar("<title>Calculadora Energética Paraguay</title>","<title>V0.8 experimental · Calculadora Energética Paraguay</title>");
cambiar("<span>Versión 0.5 · Experimental</span>","<span>V0.8 · Experimental</span>");
cambiar("<span>Proyecto</span>","<span>V0.8 experimental</span>");
const panel=leer("../v07/panel.js").replace("Experimental07.","Residencial08.").replace("V0.7","V0.8")
 .replace("El cálculo habitual y sus exportaciones corresponden a V0.5. Aquí se ensaya otra formulación sobre una copia.","La pestaña Resultados usa C2. Aquí se compara una copia con la referencia V0.5.")
 .replace('"comparacion-"','"V08-V05-comparacion-"');
cambiar("  function avanzada() {",panel+"\n  function avanzada() {");
const t='encabezado("Configuración avanzada","Respaldo, ajustes de referencia y alcance técnico.") +';
cambiar(t,t+' panelTermico() +');
cambiar("  function resultados() {",leer("vista.js")+"\n  function resultados05() {");
cambiar("  const acciones = {","  const acciones = { comparar07, csv08, ideal08, catalogo08, historico08:()=>{historial08=true;render(true);},volver08:()=>{historial08=false;render(true);},");
cambiar("    pagina = clave;","    historial08=false; pagina = clave;");
cambiar("  function calcular() {","  function calcular() { historial08=false; cache08=null;");
cambiar("    const a = resultado.base.meses[mesActivo].total;","    const datosMes=!historial08&&cache08?.original===resultado?cache08.actual.total:resultado;\n    const a = datosMes.base.meses[mesActivo].total;");
cambiar("const z = resultado.propuesta.meses[mesActivo].total;","const z = datosMes.propuesta.meses[mesActivo].total;");
cambiar('tarjeta("Sistemas disponibles",tabla','tarjeta("Sistemas disponibles",boton("catalogo08","Añadir nueve sistemas de ensayo V0.8")+nota("Fichas ilustrativas. Confirmar composición, absortancia y emisividad del acabado en cada superficie. No cambian el caso convencional.")+tabla');
cambiar('if(!multi())return indicadores(true);','if(!multi())return nota("Vista previa histórica V0.5 · Abrir Resultados para C2.")+indicadores(true);');
cambiar('tarjeta("Cuándo revisar un supuesto"','tarjeta("Supuestos del cálculo histórico V0.5"');
cambiar('boton("memoria","Resultados y memoria CSV")','boton("csv08","Resultados C2 · CSV")+boton("memoria","Memoria V0.5 · CSV")');
cambiar('nombreArchivo()+"-memoria.csv"','nombreArchivo()+"-V05-memoria.csv"');
cambiar('nombreArchivo()+"-zonas.csv"','nombreArchivo()+"-V05-zonas.csv"');
cambiar('nombreArchivo()+".json"','nombreArchivo()+"-V08-entradas.json"');
cambiar('Proyectos.empaquetar(estado)); },','{...Proyectos.empaquetar(estado),motor:"V0.8-C2",contenido:"Entradas de proyecto",referencia:"V0.5"}); },');
cambiar('guardarJSON("biblioteca-energia-py.json"','guardarJSON("biblioteca-V08-entradas.json"');
cambiar('guardarJSON("clima-"','guardarJSON("clima-V08-entradas-"');
cambiar('guardarArchivo(documento+".html"','guardarArchivo(documento+"-V05.html"');
const tag='const meses = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];';
cambiar(tag,'(()=>{'+red+'\n})();\n'+js+'\n'+tag);
fs.writeFileSync(path.join(__dirname,"Calculadora-experimental-V08.html"),html.trimEnd()+"\n");
