/* Banco de investigación. Paso implícito de dos balances sensibles [W]. */
(function (entorno) {
  "use strict";

  const concreto = Object.freeze({ espesor: .1, conductividad: 1.4, densidad: 2300, calorEspecifico: 900 });

  function parametros(volumen, capacidadTotal, hMasa = 3) {
    const aire = 1207.2 * volumen;
    const masa = capacidadTotal - aire;
    const { espesor, conductividad, densidad, calorEspecifico } = concreto;
    if (!(aire > 0 && masa > 0 && hMasa > 0)) throw new RangeError("Capacidades y película positivas requeridas.");
    const area = masa / (espesor * densidad * calorEspecifico);
    return { aire, masa, area, enlace: area / (1 / hMasa + espesor / (2 * conductividad)) };
  }

  function paso({ ta, tm }, { H, B, radiante }, { aire, masa, enlace }, horas, min, max, pesoAire = 1) {
    const a = aire / (horas * 3600);
    const m = masa / (horas * 3600);
    const dM = m + enlace;
    const bM = m * tm + radiante;
    const diagonal = a + H + enlace - enlace ** 2 / dM;
    const libre = (a * ta + B - radiante + enlace * bM / dM) / diagonal;
    const pesoMasa = 1 - pesoAire;
    const sensibilidad = pesoAire + pesoMasa * enlace / dM;
    const medida = sensibilidad * libre + pesoMasa * bM / dM;
    const consigna = Math.max(min, Math.min(max, medida));
    const tA = libre + (consigna - medida) / sensibilidad;
    const tM = (bM + enlace * tA) / dM;
    const potencia = diagonal * (tA - libre);
    const balance = B - H * tA + potencia - a * (tA - ta) - m * (tM - tm);
    return { ta: tA, tm: tM, frio: Math.max(0, -potencia) * horas / 1000,
      calor: Math.max(0, potencia) * horas / 1000, cierre: balance * horas / 1000 };
  }

  const motor = Object.freeze({ parametros, paso });
  if (typeof module === "object" && module.exports) module.exports = motor;
  else entorno.BancoDosNodos = motor;
})(globalThis);
