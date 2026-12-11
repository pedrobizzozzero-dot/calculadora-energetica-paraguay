"use strict";
[
  "../src/unidades", "../src/solar", "../src/motor", "../data/clima/pettirossi",
  "../data/biblioteca", "../data/referencia-manual", "../casos/vivienda-urbana-luque/caso",
  "../src/proyectos",
].forEach(modulo => require(modulo));
const { Motor, Solar, Unidades, Proyectos, CasoLuque, ClimaIncluido, ReferenciaManual, BibliotecaOriginal } = globalThis;
module.exports = {
  Motor, Solar, Unidades, Proyectos, CasoLuque, ClimaIncluido, ReferenciaManual, BibliotecaOriginal,
  ejecutar: d => Motor.comparar(d.proyecto, d.base, d.propuesta, d.biblioteca, d.clima),
};
