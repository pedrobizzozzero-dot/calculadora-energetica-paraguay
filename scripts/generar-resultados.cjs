"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { Proyectos, Motor, ReferenciaManual: fuente, ejecutar } = require("../tests/cargar.cjs");
const root = path.join(__dirname,"..");
const guardar = (ruta, filas) => fs.writeFileSync(path.join(root,ruta),Proyectos.csv(filas).replaceAll("\r\n","\n"));
const redondear = valor => Number.isFinite(valor) ? Number(valor.toFixed(6)) : valor;
const redondearFilas = filas => filas.map(f => f.map(redondear));
const original = Proyectos.nuevo();
const r = ejecutar(original);
const publicado = fuente.total;
const ahorroManual = 100*(publicado.base-publicado.propuesta)/publicado.base;
const fila = (indicador,unidad,referencia,calculado,origen) =>
  [indicador,unidad,referencia,calculado,calculado-referencia,referencia ? 100*(calculado/referencia-1) : null,origen];
const comparacion = [
  ["indicador","unidad","manual","calculado","diferencia_calculado_menos_manual","diferencia_relativa_pct","fuente_manual"],
  fila("Consumo base","kWh/año",publicado.base,r.base.anual.total,"MAN tabla 4.3 pág. 183"),
  fila("Consumo propuesto","kWh/año",publicado.propuesta,r.propuesta.anual.total,"MAN tabla 4.3 pág. 183"),
  fila("Reducción","kWh/año",publicado.base-publicado.propuesta,r.reduccion,"Derivado de tabla 4.3"),
  ["Ahorro","% (diferencia en pp)",ahorroManual,r.ahorroPct,r.ahorroPct-ahorroManual,null,"Derivado de tabla 4.3"],
  fila("Intensidad base","kWh/m²·año",publicado.base/fuente.area,r.base.anual.intensidad,"Tablas 4.3 y 4.8"),
  fila("Intensidad propuesta","kWh/m²·año",publicado.propuesta/fuente.area,r.propuesta.anual.intensidad,"Tablas 4.3 y 4.8"),
];
for (const [uso, ref] of Object.entries(fuente.figura46)) {
  for (const clave of ["base","propuesta"]) {
    const fin = r[clave].anual.consumo;
    const estimado = uso === "climatizacion" ? fin.refrigeracion+fin.calefaccion : fin[uso];
    comparacion.push(fila(uso + " " + clave,"kWh/año",ref[clave],estimado,"MAN figura 4.6 pp. 194–195; comparación indicativa"));
  }
}
guardar("revision-tecnica/RESULTADOS_CASO_MANUAL.csv",redondearFilas(comparacion));
fs.writeFileSync(path.join(root,"revision-tecnica/MEMORIA_CALCULO_MENSUAL.csv"),Proyectos.memoriaCSV(r).replaceAll("\r\n","\n"));
const pruebas = [
  ["Aislamiento de cubierta","50→100 mm",d => {d.biblioteca.sistemas.find(x=>x.id==="techo-eps").capas[0].espesor=0.10;}],
  ["Aislamiento de muros","50→100 mm",d => {d.biblioteca.sistemas.find(x=>x.id==="muro-eps").capas[0].espesor=0.10;}],
  ["U efectiva de piso","0,65→0,45 W/(m²·K)",d => {d.propuesta.uPiso=0.45;}],
  ["Orientación","+90° sobre el norte supuesto",d => {d.proyecto.rotacion=90;}],
  ["Área de cada ventana","×1,25",d => {d.propuesta.aberturas.filter(a=>a.tipo==="ventana").forEach(a=>{a.area*=1.25;});}],
  ["SHGC","0,80→0,60",d => {d.propuesta.aberturas.filter(a=>a.tipo==="ventana").forEach(a=>{a.factorSolar=0.60;});}],
  ["Multiplicador de sombra","0,75→0,50",d => {d.propuesta.aberturas.filter(a=>a.tipo==="ventana").forEach(a=>{a.sombra=0.50;});}],
  ["Absortancia de cubierta","0,30→0,55",d => {d.propuesta.cubiertas.forEach(a=>{a.absortancia=0.55;});}],
  ["COP de refrigeración","3,60→4,50",d => {d.propuesta.eficienciaFrio=4.50;}],
  ["Potencia de iluminación","12→9 W por unidad",d => {d.propuesta.luces.forEach(l=>{l.potencia=9;});}],
  ["Horario de climatización","13→24 h/día",d => {d.proyecto.perfiles.climatizacion.fill(1);}],
  ["Consumo anual de heladera","237,60→190,08 kWh/año",d => {d.propuesta.equipos[0].anual*=0.8;}],
];
const sensibilidad = [["variable","cambio","antes_kWh_año","despues_kWh_año","delta_kWh_año","delta_pct",
  "delta_frio_util_kWh","delta_calor_util_kWh","delta_iluminacion_kWh","delta_equipos_kWh"]];
const anterior = r.propuesta.anual;
for (const [nombre,cambio,editar] of pruebas) {
  const d = Proyectos.nuevo();
  editar(d);
  const v = ejecutar(d).propuesta.anual;
  sensibilidad.push([nombre,cambio,anterior.total,v.total,v.total-anterior.total,100*(v.total/anterior.total-1),
    v.frio-anterior.frio,v.calor-anterior.calor,v.consumo.iluminacion-anterior.consumo.iluminacion,
    v.consumo.equipos-anterior.consumo.equipos]);
}
guardar("revision-tecnica/PRUEBAS_SENSIBILIDAD.csv",redondearFilas(sensibilidad));

// Irradiación de cuatro planos despejados y los faldones hipotéticos.
const c = original.clima;
const solar = [["mes","GHI_kWh_m2","vertical_N","vertical_E","vertical_S","vertical_O","cubierta_E18","cubierta_O18"]];
const planos = [[0,90],[90,90],[180,90],[270,90],[90,18],[270,18]].map(([a,z]) => globalThis.Solar.normal(a,z));
let horaAnual = 0;
c.meses.forEach((filas,i) => {
  const acumulado = Array(7).fill(0);
  for (const fila of filas) {
    const sol = globalThis.Solar.posicion(Math.floor(horaAnual/24)+1,horaAnual%24+0.5,c);
    const [ghi,dni,dhi] = fila.slice(4,7);
    acumulado[0] += ghi;
    planos.forEach((plano,j)=>{acumulado[j+1]+=globalThis.Solar.incidente(sol,plano,ghi,dni,dhi,original.proyecto.albedo);});
    horaAnual++;
  }
  solar.push([i+1,...acumulado.map(v=>v/1000)]);
});
guardar("data/clima/irradiacion-pettirossi.csv",redondearFilas(solar));
console.table(redondearFilas(comparacion.slice(1,7)));
console.table(redondearFilas(sensibilidad.slice(1)).map(f=>f.slice(0,7)));
