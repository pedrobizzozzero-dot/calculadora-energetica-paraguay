"use strict";
globalThis.PlantillasActivas = {
  frio: [
    { nombre:"Split convencional · ejemplo", modoFrio:"COP", eficienciaFrio:2.8, modoCalor:"COP", eficienciaCalor:3, capacidadEquipo:null, potenciaEquipo:null,
      fuente:"Reconstrucción provisional del caso Luque. Sustituir por ficha de equipo.", estado:"supuesto fundamentado" },
    { nombre:"Split inverter · ejemplo", modoFrio:"COP", eficienciaFrio:3.6, modoCalor:"COP", eficienciaCalor:3.6, capacidadEquipo:null, potenciaEquipo:null,
      fuente:"Reconstrucción provisional del caso Luque. Sustituir por ficha de equipo.", estado:"supuesto fundamentado" },
  ],
  luces: [
    { nombre:"Tubo interior convencional · 18 W", cantidad:1, potencia:18, perfil:"luzInterior", control:1, calor:1,
      fuente:"Manual de vivienda social, tabla 4.4. Verificar luz entregada.", estado:"ilustrativo" },
    { nombre:"LED interior · 12 W", cantidad:1, potencia:12, perfil:"luzInterior", control:1, calor:1,
      fuente:"Manual de vivienda social, tabla 4.4. Verificar luz entregada.", estado:"ilustrativo" },
  ],
  acs: [
    { nombre:"Ducha eléctrica", eficiencia:1, solar:0, energia:"electricidad", fuente:"Supuesto del caso Luque.", estado:"supuesto fundamentado" },
    { nombre:"Solar con respaldo eléctrico", eficiencia:1, solar:0.5, energia:"electricidad", fuente:"Escenario ilustrativo de aporte solar.", estado:"ilustrativo" },
  ],
};
