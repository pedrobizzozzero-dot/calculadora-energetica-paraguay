"use strict";
const { test }=require("node:test");
const assert=require("node:assert/strict");
const {Proyectos}=require("./cargar.cjs");
for (const f of ["data/convencional","src/zonas","src/multizona","src/evaluacion","data/plantillas","casos/vivienda-urbana-luque/ambientes","src/fachadas"]) require("../"+f);
const cerca=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+" ≠ "+y);
test("80 m² · perímetro, superficies, cobertura y orientaciones",()=>{
  const d=Fachadas.ejemplo(), s=d.propuesta, a=Zonas.areas(d.proyecto,s), f=Fachadas.resumen(s);
  for(const [k,v] of Object.entries({util:80,piso:80,volumen:216,climatizada:64})) cerca(a[k],v);
  cerca(a.climatizada/a.util,.8);
  cerca(f.bruto/2.7,36);
  for(const [k,v] of Object.entries({bruto:97.2,ventanas:12.8,puertas:3.8,neto:80.6,wwr:1280/97.2})) cerca(f[k],v);
  for(const [i,v] of [4.4,5,2.4,1].entries()) cerca(Fachadas.resumen(s,s.muros.filter(m=>m.azimut===i*90)).ventanas,v);
  assert.deepEqual(s.climas.map(x=>[x.ambiente,x.capacidad,x.inicio,x.horas]),[["d1",18000,21,10],["d2",12000,21,10],["sala",24000,12,8]]);
  assert.deepEqual(s.cubiertas.map(c=>[c.ambiente,c.area]),d.proyecto.ambientes.map(a=>[a.id,a.area]));
});
test("Matriz · protege netos, respeta múltiples tramos y conserva vínculos",()=>{
  const d=Fachadas.ejemplo(),s=d.propuesta,a=d.proyecto.ambientes[0];
  const edit=(t,x)=>Fachadas.asignar(s,d.biblioteca,a,90,t,x,"este");
  assert.throws(()=>edit("ventana",1));
  edit("muro",6); edit("puerta",2); edit("ventana",4);
  assert.throws(()=>edit("muro",5)); assert.throws(()=>edit("ventana",5));
  edit("muro",7); assert.equal(s.aberturas.at(-1).muro,"este");
  assert.equal(s.muros.at(-1).sistema,"muro-eps");
  s.muros.push({...s.muros.at(-1),id:"extra"});
  assert.throws(()=>edit("muro",8));
  s.muros.pop(); edit("ventana",0); edit("puerta",0); edit("muro",0);
  cerca(Fachadas.resumen(s).bruto,97.2);
});
test("JSON distribuido · comparación automática, balance y exportación",()=>{
  const d=Proyectos.abrir(require("../casos/vivienda-80.json")).estado;
  const r=Evaluacion.calcular(d), c=Evaluacion.escenarios(d);
  assert.deepEqual(Fachadas.resumen(c.base),Fachadas.resumen(c.propuesta));
  cerca(r.base.anual.total,5352.595198363459); cerca(r.propuesta.anual.total,3993.371461152291);
  cerca(r.ahorroPct,25.39373307413);
  assert.ok(r.propuesta.zonas.some(z=>z.horasInsatisfechas>0));
  assert.ok(Proyectos.memoriaCSV(r).length>100);
  d.propuesta.muros[0].area++;
  cerca(Evaluacion.escenarios(d).base.muros[0].area,11.8);
});

test("Servicio por intervalos · demanda no satisfecha y horas-zona",()=>{
  const r=Evaluacion.calcular(Fachadas.ejemplo());
  for(const [escenario,horas,marcha,diferencia] of [[r.base,687.25,5894.75,2809.9958614814595],[r.propuesta,606.5,6038,2518.530323773027]]){
    const suma=k=>escenario.zonas.reduce((t,z)=>t+z[k],0);
    cerca(suma("horasProgramadas"),10220);
    cerca(suma("horasFuncionamiento"),marcha);
    cerca(suma("horasInsatisfechas"),horas);
    cerca(suma("noSatisfecha"),diferencia);
    for(const z of escenario.zonas){
      const ideal=z.frioIdeal+z.calorIdeal;
      assert.ok(z.noSatisfecha>=Math.max(0,ideal-z.frio-z.calor)-1e-6 && z.noSatisfecha<=ideal+1e-6);
      if(!z.horasProgramadas) cerca(z.noSatisfecha,0);
    }
  }
});
