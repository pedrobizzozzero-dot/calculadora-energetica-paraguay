"use strict";
const {Proyectos}=require("../tests/cargar.cjs");
for (const fuente of ["data/convencional","src/zonas","src/multizona","src/evaluacion","casos/vivienda-urbana-luque/ambientes"]) require("../"+fuente);
console.log("modo,capacidad_kJ_m2K,base_kWh,propuesta_kWh,ahorro_pct");
for(const modo of ["avanzada","estandar"]) {
  for(const C of [50,100,150]) {
    const d=LuqueAmbientes();
    d.proyecto.modoParticiones=modo;
    d.base.capacidad=d.propuesta.capacidad=C;
    const r=Evaluacion.calcular(d);
    console.log([modo,C,...[r.base.anual.total,r.propuesta.anual.total,r.ahorroPct].map(v=>v.toFixed(5))].join(","));
  }
}
