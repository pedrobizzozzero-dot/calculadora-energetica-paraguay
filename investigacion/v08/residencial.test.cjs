"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {casos}=require("./proyectos.cjs");
function igual(a,b){assert.ok(Math.abs(a-b)<1e-6,String(a)+" / "+b);}
test("Biblioteca · 9 composiciones, sin alterar la referencia ni duplicar materiales",()=>{
 const orig=JSON.stringify(BibliotecaOriginal),b=Biblioteca08.agregar(BibliotecaOriginal);
 assert.equal(JSON.stringify(BibliotecaOriginal),orig);
 assert.deepEqual(Biblioteca08.agregar(b),b);
 assert.equal(b.sistemas.length-BibliotecaOriginal.sistemas.length,9);
 for(const s of Biblioteca08.sistemas){
   const capas=Residencial08.sistema(s,b,s.tipo,new Set());
   igual(1/Motor.transmitancia(s,b.materiales),s.rsi+s.rse+capas.reduce((q,c)=>q+c.d/c.k,0));
   for(const c of capas)assert.ok(c.d*c.rho*c.cp>0);
 }
 b.materiales.at(-1).lambda=3;
 assert.throws(()=>Biblioteca08.agregar(b),/editada/);
});
for(const [id,d] of casos())test("C2 · "+id+" conserva entradas, totales V0.7 y balance por uso, fuente, mes y zona",()=>{
 const anterior=JSON.stringify(d);
 const r=Residencial08.comparar(JSON.stringify(Proyectos.empaquetar(d)));
 const ref=require("../v07/resultados/"+id+".json").nuevo;
 igual(r.nuevo.pct,ref.pct);
 for(const k of ["base","propuesta"]){
  const y=r.total[k],x=r.nuevo[k];
  igual(x.anual.total,y.anual.total);igual(x.anual.intercambio,0);
  igual(x.anual.total,ref[k].anual.total);
  assert.ok(x.max<1e-6);
  assert.equal(y.meses.length,12);
  for(const m of y.meses){
   for(const z of [m.consumo,m.fuentes])igual(Object.values(z).reduce((a,b)=>a+b,0),m.total);
   assert.ok(m.fuera<=m.programadas&&m.fueraInicio<=m.fuera&&m.KhInicio<=m.Kh);
  }
 }
 assert.equal(JSON.stringify(d),anterior);
});
test("Ensayo de potencia · servicio deficiente no se confunde con ahorro acreditado",()=>{
 const d=Fachadas.ejemplo();
 for(const x of d.propuesta.climas){x.capacidad=1024;x.unidad="BTU/h";}
 const op=Residencial08.comparar(d),ideal=Residencial08.comparar(d,"C2",true);
 assert.ok(op.comun&&op.insuficiente);
 assert.ok(op.nuevo.propuesta.anual.fuera>0);
 assert.ok(ideal.nuevo.propuesta.anual.fuera<op.nuevo.propuesta.anual.fuera);
 assert.ok(op.avisos.some(x=>x.includes("parcial")));
});
test("Piso por capas y cupos de biblioteca intactos al importar el proyecto",()=>{
 const d=Fachadas.ejemplo();d.biblioteca=Biblioteca08.agregar(d.biblioteca);
 d.propuesta.sistemaPiso="py08-s9";
 const r=Residencial08.comparar(Proyectos.empaquetar(d));
 assert.ok(r.avisos.some(x=>x.includes("Piso por capas")));
 assert.ok(r.nuevo.propuesta.max<1e-5);
});
