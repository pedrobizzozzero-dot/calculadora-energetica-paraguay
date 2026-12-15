"use strict";
// Modelo de caja difusa. La parte secundaria del factor solar queda como ganancia al aire.
// La salida solo se aplica al flujo corto que ya entró a la zona.
function optica({rad, directa, area, piso, ventanas, alfa, tau}) {
 const aVidrio = ventanas.reduce((s,v)=>s+v.area*v.fraccion,0);
 const factor = aVidrio ? ventanas.reduce((s,v)=>s+v.area*v.fraccion*tau(v.u,v.g),0)/aVidrio : 0;
 const f = aVidrio/(area+aVidrio);
 const escapeDifuso = f*factor/(alfa*(1-f)+f*factor);
 const inicialPiso = piso ? directa*alfa : 0;
 const reciclar = Math.max(0,rad-inicialPiso);
 const salida = reciclar*escapeDifuso;
 return {absorbida:rad-salida,piso:inicialPiso,salida};
}
module.exports = optica;

