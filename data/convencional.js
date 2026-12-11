"use strict";
// Referencia provisional editable. Luque original mantiene su propia instantánea.
globalThis.ConvencionalParaguay = {
  fuente:"Reconstrucción de Luque V0.2. No hay aún una caracterización paraguaya general.",
  muro:{sistema:"muro-base",absortancia:0.30,hExterior:20,emisividad:0.9},
  cubierta:{sistema:"techo-base",absortancia:0.55,hExterior:20,emisividad:0.9},
  ventana:{u:5.7,factorSolar:0.8,sombra:1},
  puerta:{u:3,factorSolar:0,sombra:1},
  termicos:{capacidad:100,uPiso:0.65,puentesWK:0,modoFrio:"COP",eficienciaFrio:2.8,modoCalor:"COP",eficienciaCalor:3},
  luz:{potencia:18,control:1},
  acs:{eficiencia:1,solar:0,energia:"electricidad"},
  aire:{higiene:0.30,infiltracion:0.45,mecanica:0},
};

globalThis.FichasAberturas = [
  {nombre:"Ventana de vidrio simple · ejemplo",tipo:"ventana",u:5.7,factorSolar:0.8,alcanceSolar:"vidrio",fraccionVidrio:0.8,
    fuente:"Hipótesis de la reconstrucción de Luque. Sustituir por ficha de producto.",estado:"ilustrativo"},
  {nombre:"Puerta opaca · ejemplo",tipo:"puerta",u:3,factorSolar:0,alcanceSolar:"vidrio",fraccionVidrio:0,
    fuente:"Hipótesis de la reconstrucción de Luque. Sustituir por ficha de producto.",estado:"ilustrativo"},
];
