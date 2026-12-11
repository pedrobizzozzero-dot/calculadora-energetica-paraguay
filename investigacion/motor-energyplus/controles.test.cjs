"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { parametros, paso } = require("./dos-nodos.js");
const cerca = (a, b, tolerancia = 1e-9) => assert.ok(Math.abs(a - b) < tolerancia, `${a} ≠ ${b}`);
const rc = parametros(60, 450_000);
const dt = 1 / 12;

test("la potencia estacionaria incluye toda la ganancia, incluso la radiante", () => {
  const radiante = 36, H = 15, B = 35 * H + 60;
  const r = paso({ ta: 25, tm: 25 + radiante / rc.enlace }, { H, B, radiante }, rc, dt, 18, 25);
  cerca(r.ta, 25);
  cerca(r.tm, 25 + radiante / rc.enlace);
  cerca(r.frio, 210 * dt / 1000);
  cerca(r.cierre, 0);
});

test("un impulso convectivo calienta antes el aire y conserva la energía", () => {
  const r = paso({ ta: 25, tm: 25 }, { H: 0, B: 300, radiante: 0 }, rc, dt, -Infinity, Infinity);
  assert.ok(r.ta > r.tm && r.tm > 25);
  cerca(rc.aire * (r.ta - 25) + rc.masa * (r.tm - 25), 300 * 300);
  cerca(r.cierre, 0);
});

test("cambiar el sensor conserva capacidades y modifica solo la variable regulada", () => {
  const w = rc.aire / (rc.aire + rc.masa);
  const previo = { ta: 29, tm: 28 }, carga = { H: 15, B: 600, radiante: 0 };
  const aire = paso(previo, carga, rc, dt, 18, 25);
  const combinado = paso(previo, carga, rc, dt, 18, 25, w);
  cerca(aire.ta, 25);
  cerca(w * combinado.ta + (1 - w) * combinado.tm, 25);
  assert.ok(combinado.frio > aire.frio);
  cerca(combinado.cierre, 0);
});
