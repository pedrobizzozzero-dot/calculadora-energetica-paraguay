"use strict";
globalThis.Solar = (() => {
  const { grados } = Unidades;
  // S01. Coordenadas locales este, norte y cenit. Hora estándar, al centro del intervalo.
  function posicion(dia, hora, { latitud, longitud, utc }) {
    const gamma = 2 * Math.PI / 365 * (dia - 1 + (hora - 12) / 24);
    const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
      - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
    const dec = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
      - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
      - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
    const H = grados((hora * 60 + eq + 4 * longitud - 60 * utc) / 4 - 180);
    const lat = grados(latitud);
    return {
      e: -Math.cos(dec) * Math.sin(H),
      n: Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(H),
      z: Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H),
    };
  }

  function normal(azimut, pendiente) {
    const a = grados(azimut);
    const p = grados(pendiente);
    return { e: Math.sin(p) * Math.sin(a), n: Math.sin(p) * Math.cos(a), z: Math.cos(p) };
  }

  // S02. Haz directo, cielo isotrópico y reflexión lambertiana. EPW con paso de 1 h.
  function incidente(sol, cara, ghi, dni, dhi, albedo) {
    if (cara.z === 1) return ghi;
    const coseno = cara.e * sol.e + cara.n * sol.n + cara.z * sol.z;
    const directa = sol.z > 0 ? dni * Math.max(0, coseno) : 0;
    const cielo = dhi * (1 + cara.z) / 2;
    const suelo = albedo * ghi * (1 - cara.z) / 2;
    return directa + cielo + suelo;
  }

  return { posicion, normal, incidente };
})();
