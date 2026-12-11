"use strict";
globalThis.Unidades = Object.freeze({
  kWh: (watts, horas) => watts * horas / 1000,
  mjAkWh: (mj) => mj / 3.6,
  eerBtuACOP: (eer) => eer / 3.412141633,
  renovacionesAM3s: (ach, m3) => ach * m3 / 3600,
  grados: (valor) => valor * Math.PI / 180,
  kgAireM3: 1.2,
  cpAireJkgK: 1006,
  cpAguaKJkgK: 4.186,
});
