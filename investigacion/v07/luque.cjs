"use strict";
require("../../tests/cargar.cjs");for(const f of ["data/convencional","src/zonas","src/evaluacion","data/plantillas","casos/vivienda-urbana-luque/ambientes","src/fachadas"])require("../../"+f);require("../../src/multizona");for(const f of ["red07","materiales","cielo","preparar","adaptador"])require("./"+f);
const d=Proyectos.nuevo(),p=d.proyecto;
const datos={};
for(const k of ['base','propuesta']){
 const e=d[k];
 for(const m of e.muros)if(['n','s'].includes(m.id))m.area=p.piso/7.5*p.altura;
 e.cubiertas=[{...e.cubiertas[0],nombre:'Cubierta',area:p.piso,pendiente:0}];
 const z=Experimental07.preparar(p,e,d.biblioteca,new Set()).zonas[0];
 datos[k]={caras:z.caras,factor:p.climatizada/p.util,
  copF:Motor.rendimiento(e.modoFrio,e.eficienciaFrio),copC:Motor.rendimiento(e.modoCalor,e.eficienciaCalor)};
}
datos.resultado=Experimental07.comparar(d);
console.log(JSON.stringify(datos));
