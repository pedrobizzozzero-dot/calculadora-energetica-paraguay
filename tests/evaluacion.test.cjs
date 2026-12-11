"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Proyectos, Motor } = require("./cargar.cjs");
require("../src/evaluacion");

test("Luque V0.1 conserva los resultados registrados antes de la revisión", () => {
  const d=Proyectos.nuevo();
  const {proyecto,base,propuesta}=Evaluacion.escenarios(d);
  const r=Motor.comparar(proyecto,base,propuesta,d.biblioteca,d.clima);
  assert.equal(r.base.anual.total,3908.609720576931);
  assert.equal(r.propuesta.anual.total,3016.71240308836);
  assert.equal(r.ahorroPct,22.81878676177785);
});
test("la base automática usa las superficies, aberturas y servicios de un proyecto nuevo", () => {
  const d=Evaluacion.nuevoProyecto();
  assert.deepEqual(d.propuesta.muros,[]);
  Object.assign(d.proyecto,{construida:65,util:56,climatizada:46,ubicacion:"San Lorenzo"});
  d.propuesta.muros=[{...CasoLuque.propuesta.muros[0],id:"frente",area:21,azimut:270}];
  d.propuesta.cubiertas=[{...CasoLuque.propuesta.cubiertas[0],area:70}];
  d.propuesta.aberturas=[{...CasoLuque.propuesta.aberturas[0],muro:"frente",area:2.3}];
  d.propuesta.luces[0].potencia=12;
  d.propuesta.eficienciaFrio=4;
  let r=Evaluacion.escenarios(d);
  assert.equal(r.proyecto.piso,65);
  assert.equal(r.base.muros[0].sistema,"muro-base");
  assert.equal(r.base.muros[0].area,21);
  assert.equal(r.base.muros[0].azimut,270);
  assert.equal(r.base.cubiertas[0].area,70);
  assert.equal(r.base.aberturas[0].muro,"frente");
  assert.equal(r.base.aberturas[0].area,2.3);
  assert.equal(r.base.luces[0].perfil,r.propuesta.luces[0].perfil);
  assert.notEqual(r.base.luces[0].potencia,r.propuesta.luces[0].potencia);
  assert.notEqual(r.base.eficienciaFrio,r.propuesta.eficienciaFrio);
  r=Evaluacion.escenarios(Proyectos.abrir(Proyectos.empaquetar(d)).estado);
  assert.equal(r.base.muros[0].id,"frente");
});
test("el modo individual cambia un único parámetro y conserva ambos borradores", () => {
  const d=Proyectos.nuevo();
  Object.assign(d.proyecto,{tipoComparacion:"estrategia",ensayo:{clave:"sombra",indice:1,valor:0.6}});
  const anterior=structuredClone(d);
  const r=Evaluacion.escenarios(d);
  const esperado=structuredClone(r.base);
  esperado.aberturas[1].sombra=0.6;
  assert.deepEqual(r.propuesta,esperado);
  assert.deepEqual(d,anterior);
  d.proyecto.tipoComparacion="personalizado";
  assert.deepEqual(Evaluacion.escenarios(d).propuesta,d.propuesta);
});
test("piso y aberturas toman la U del sistema en los cálculos", () => {
  const d=Proyectos.nuevo();
  d.propuesta.sistemaPiso="muro-base";
  d.propuesta.aberturas[0].sistemaAbertura="techo-base";
  const r=Evaluacion.escenarios(d);
  assert.equal(r.propuesta.uPiso,1.22);
  assert.equal(r.propuesta.aberturas[0].u,0.719);
  assert.notEqual(d.propuesta.uPiso,r.propuesta.uPiso);
});
