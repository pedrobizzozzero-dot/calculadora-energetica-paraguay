"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Motor, Solar, Unidades, Proyectos, ClimaIncluido, ReferenciaManual, ejecutar } = require("./cargar.cjs");

const cerca = (x, y, eps = 1e-7) => assert.ok(Math.abs(x-y) < eps, `${x} ≠ ${y}`);
const d = Proyectos.nuevo();
const resultado = ejecutar(d);
const casosIguales = () => {
  const p = Proyectos.nuevo();
  p.propuesta = structuredClone(p.base);
  return p;
};

test("escenarios idénticos producen ahorro cero", () => {
  const r = ejecutar(casosIguales());
  assert.equal(r.reduccion, 0);
  assert.equal(r.ahorroPct, 0);
  assert.deepEqual(r.base, r.propuesta);
});
test("U01 · W × h, MJ, EER y caudal", () => {
  cerca(Unidades.kWh(100, 10), 1);
  cerca(Unidades.mjAkWh(3.6), 1);
  cerca(Unidades.eerBtuACOP(10.236424899), 3);
  cerca(Unidades.renovacionesAM3s(0.5, 80), 40/3600);
});
test("T01 · U de capas, R declarada, U directa y espesor", () => {
  const p = Proyectos.nuevo();
  const { materiales, sistemas } = p.biblioteca;
  const muro = sistemas.find(x => x.id === "muro-eps");
  const techo = sistemas.find(x => x.id === "techo-eps");
  cerca(Motor.transmitancia(muro, materiales), 0.529);
  cerca(Motor.transmitancia(techo, materiales), 0.687);
  muro.capas[0].espesor = 0.1;
  assert.ok(Motor.transmitancia(muro, materiales) < 0.529);
  cerca(Motor.transmitancia({modo:"directa",u:2}, []), 2);
  cerca(Motor.transmitancia({modo:"capas",rsi:0.13,rse:0.04,capas:[{r:0.33}]}, []), 2);
});
test("T02 · áreas netas, WWR y abertura asignada una sola vez", () => {
  const muro = {id:"n",nombre:"Norte",area:10};
  const vidrio = {muro:"n",nombre:"Ventana",area:2,fraccionVidrio:0.8};
  const puerta = {muro:"n",nombre:"Puerta",area:1.5,fraccionVidrio:0};
  const [g] = Motor.areasNetas([muro],[vidrio,puerta]);
  cerca(g.neto, 6.5);
  cerca(g.wwr, 0.16);
  assert.throws(() => Motor.areasNetas([muro,muro],[vidrio]), /repetido/);
  assert.throws(() => Motor.areasNetas([muro],[{...vidrio,area:11}]), /superiores/);
  assert.throws(() => Motor.areasNetas([],[vidrio]), /muro existente/);
});
test("T03 / V01 · conductancias W/K", () => {
  cerca(Motor.hTransmision(1.2, 10), 12);
  cerca(Motor.hAire(0.5,100), 1.2*1006*50/3600);
});
test("S01 a S04 · dirección solar, plano horizontal y cargas entrantes", () => {
  const am = Solar.posicion(81, 9, {latitud:0,longitud:0,utc:0});
  const pm = Solar.posicion(81, 15, {latitud:0,longitud:0,utc:0});
  assert.ok(am.e > 0 && pm.e < 0 && am.z > 0);
  const sol = {e:1,n:0,z:0.1};
  cerca(Solar.incidente(sol,Solar.normal(90,0),600,500,100,0.2), 600);
  cerca(Solar.incidente(sol,Solar.normal(90,90),600,500,100,0.2), 610);
  cerca(Solar.incidente(sol,Solar.normal(270,90),600,500,100,0.2), 110);
  cerca(Motor.solarOpaco(12,0.5,500,25),120);
  cerca(Motor.solarVidrio(2,0.8,0.7,0.5,500),280);
});
test("H02 · respuesta exponencial, termostato y cierre dimensional", () => {
  const t = 20, H = 100, C = 360000, B = 3000;
  const libre = Motor.pasoTermico(t,B,H,C,1,-Infinity,Infinity);
  cerca(libre.t,30 - 10/Math.E);
  cerca(libre.media,20 + 10/Math.E);
  const frio = Motor.pasoTermico(t,B,H,C,1,18,25);
  cerca(frio.t,25);
  cerca(frio.calor,0);
  assert.ok(frio.frio > 0);
  cerca(360000*(frio.t-t)/3600000, (B-H*frio.media)/1000 - frio.frio);
  cerca(Motor.pasoTermico(20,100,0,360000,1,-Infinity,Infinity).t,21);
  const calor = Motor.pasoTermico(18,1500,H,C,1,18,25);
  cerca(calor.calor,0.3);
});
test("J01 · al aumentar COP disminuye electricidad sin variar carga", () => {
  const p = casosIguales();
  p.propuesta.eficienciaFrio = p.base.eficienciaFrio * 2;
  const r = ejecutar(p);
  cerca(r.base.anual.frio,r.propuesta.anual.frio);
  cerca(r.propuesta.anual.consumo.refrigeracion,r.base.anual.consumo.refrigeracion/2);
  cerca(Motor.rendimiento("EER (Btu/Wh)",10.236424899),3);
  assert.throws(() => Motor.rendimiento("Rendimiento",1.1));
});
test("L01 · iluminación con nivel de servicio fijo y medio consumo", () => {
  const p = casosIguales();
  p.propuesta.luces.forEach(l => {l.potencia /= 2;});
  const r = ejecutar(p);
  cerca(r.base.anual.consumo.iluminacion,(5*18*6+4*18*3)*365/1000);
  cerca(r.propuesta.anual.consumo.iluminacion,r.base.anual.consumo.iluminacion/2);
});
test("Q01 · la etiqueta reemplaza la potencia de placa", () => {
  cerca(Motor.potenciaEquipo({cantidad:2,anual:100,potencia:999},1,1000),200);
  cerca(Motor.potenciaEquipo({cantidad:2,anual:null,potencia:200},0.5,10),200);
  cerca(resultado.base.anual.consumo.equipos,237.6+1080+138.24);
});
test("W01 · energía útil del agua, solar, COP y salto nulo", () => {
  const acs = {litrosPersonaDia:20,usoC:40,entradaC:20,solar:.5,eficiencia:2};
  const sal = Motor.aguaCaliente(acs,4,1);
  cerca(sal.util,80*4.186*20/3600);
  cerca(sal.final,sal.util/4);
  cerca(Motor.aguaCaliente({...acs,entradaC:50},4,1).final,0);
});
test("A01 · horas, usos, fuentes, meses, intensidad y reproducibilidad", () => {
  assert.equal(ClimaIncluido.meses.flat().length,8760);
  for (const e of [resultado.base,resultado.propuesta]) {
    cerca(e.meses.reduce((s,x) => s+x.total,0),e.anual.total);
    cerca(Object.values(e.anual.fuentes).reduce((s,x) => s+x,0),e.anual.total);
    cerca(Object.values(e.anual.consumo).reduce((s,x) => s+x,0),e.anual.total);
    cerca(e.anual.intensidad,e.anual.total/d.proyecto.construida);
    e.meses.forEach(m => Object.values(m.consumo).forEach(v => assert.ok(v>=0 && Number.isFinite(v))));
  }
  assert.deepEqual(ejecutar(d),resultado);
  assert.notEqual(resultado.base.anual.total,ReferenciaManual.total.base);
});
test("A02 · cero carga y ahorro de base cero; tarifa nula o cero", () => {
  const p = casosIguales();
  p.proyecto.climatizada = 0;
  p.proyecto.personas = 0;
  for (const s of [p.base,p.propuesta]) {s.luces=[];s.equipos=[];}
  let r = ejecutar(p);
  assert.equal(r.base.anual.total,0);
  assert.equal(r.ahorroPct,null);
  assert.equal(r.economia.bruto,null);
  p.proyecto.tarifa = 0;
  r = ejecutar(p);
  assert.equal(r.economia.bruto,0);
  assert.equal(r.economia.retorno,null);
});
test("E01/K01 · ventiladores, compra eléctrica y retorno simple", () => {
  const p = Proyectos.nuevo();
  p.proyecto.tarifa = 500;
  p.proyecto.inversion = 2e6;
  p.proyecto.mantenimiento = 50000;
  p.propuesta.acs.energia = "glp";
  p.propuesta.ventiladorW = 50;
  const r = ejecutar(p);
  cerca(r.propuesta.anual.consumo.ventiladores, 50*5*365/1000);
  const bruto = 500*(r.base.anual.fuentes.electricidad-r.propuesta.anual.fuentes.electricidad);
  cerca(r.economia.bruto,bruto);
  cerca(r.economia.neto,bruto-50000);
  cerca(r.economia.retorno,2e6/(bruto-50000));
});
test("faltantes, nulos fuera de esquema y valores inválidos se explican", () => {
  const p = Proyectos.nuevo();
  p.proyecto.util = null;
  assert.throws(() => ejecutar(p),/Superficie útil/);
  p.proyecto.util = 45;
  delete p.base.capacidad;
  assert.throws(() => ejecutar(p),/Capacidad/);
  p.base.capacidad = 100;
  p.clima.meses[0][0][0] = 999;
  assert.throws(() => ejecutar(p),/Dato climático inválido/);
  const a = Proyectos.nuevo();
  a.proyecto.perfiles.climatizacion[0] = 0.5;
  assert.throws(() => ejecutar(a),/binario/);
  a.proyecto.perfiles.climatizacion[0] = 1;
  a.proyecto.perfiles.dormidos[8] = 1;
  assert.throws(() => ejecutar(a),/Presencia total/);
});
test("JSON de proyecto, biblioteca y clima y memoria CSV hacen ida y vuelta", () => {
  const archivo = JSON.stringify(Proyectos.empaquetar(d));
  const abierto = Proyectos.abrir(archivo);
  assert.equal(abierto.motorOrigen,Motor.version);
  assert.deepEqual(ejecutar(abierto.estado),resultado);
  assert.deepEqual(Proyectos.abrirBiblioteca(JSON.stringify(d.biblioteca)),d.biblioteca);
  assert.deepEqual(Proyectos.abrirClima(JSON.stringify(d.clima)),d.clima);
  assert.throws(() => Proyectos.abrir("{}"),/incompatible/);
  assert.equal(Proyectos.memoriaCSV(resultado).trim().split("\r\n").length,25);
  assert.equal(Proyectos.csv([['a"b',2,null]]),'\uFEFF"a""b","2",\r\n');
});
test("guardado, recuperación, duplicado y predeterminados mantienen instantáneas", () => {
  const mapa = new Map();
  const storage = { getItem: k => mapa.get(k), setItem: (k,v) => mapa.set(k,v) };
  assert.deepEqual(Proyectos.leer(storage).proyectos,[]);
  const p = Proyectos.nuevo();
  Proyectos.guardar(storage,p);
  const duplicado = Proyectos.duplicar(p);
  assert.notEqual(duplicado.proyecto.id,p.proyecto.id);
  duplicado.biblioteca.materiales[0].lambda = 0.08;
  Proyectos.guardarPredeterminados(storage,duplicado);
  const recuperado = Proyectos.abrir(Proyectos.leer(storage).proyectos[0]).estado;
  assert.equal(recuperado.biblioteca.materiales[0].lambda,0.036);
  Proyectos.guardar(storage,duplicado);
  assert.equal(Proyectos.leer(storage).proyectos.length,2);
  Proyectos.guardarPredeterminados(storage,null);
  assert.equal(Proyectos.leer(storage).predeterminados,null);
});
