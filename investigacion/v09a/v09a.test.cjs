"use strict";
const {test}=require("node:test"), assert=require("node:assert/strict");
require("../v08/proyectos.cjs");
globalThis.Propiedades09=require("./propiedades.json");
require("./biblioteca.js");
const optica=require("./optica.cjs");

test("referencia optativa preserva fachadas, huecos y políticas históricas",()=>{
 const original=Fachadas.ejemplo();
 const d=structuredClone(original);
 d.biblioteca=Biblioteca09.activar(d.biblioteca,true);
 const r=Evaluacion.escenarios(d);
 const antes=Evaluacion.escenarios(original);
 for(const k of ["muros","cubiertas","aberturas"]){
  const geo=x=>x.map(({area,azimut,pendiente,ambiente,muro})=>({area,azimut,pendiente,ambiente,muro}));
  assert.deepEqual(geo(r.base[k]),geo(antes.base[k]));
 }
 assert.deepEqual(r.proyecto.ambientes,antes.proyecto.ambientes);
 assert.equal(r.proyecto.rotacion,antes.proyecto.rotacion);
 assert.equal(r.base.aberturas.find(x=>x.tipo==="ventana").u,Biblioteca09.ventana.u);
 assert.equal(r.base.aberturas.find(x=>x.tipo==="ventana").fraccionVidrio,.8);
 assert.equal(Proyectos.abrir(Proyectos.empaquetar(d)).estado.biblioteca.usarConvencional09,true);
 d.biblioteca=Biblioteca09.activar(d.biblioteca,false);
 assert.deepEqual(Evaluacion.escenarios(d),antes);
});
test("propiedades de una cámara sin masa se conservan al entrar a C2",()=>{
 const b=Biblioteca09.insertar(Fachadas.ejemplo().biblioteca);
 const s=b.sistemas.find(x=>x.id==="py09-muro-hueco");
 s.capas.splice(1,0,{material:"py09-aire",espesor:null,r:null});
 assert.deepEqual(Residencial08.sistema(s,b,"muro",new Set())[1],{r:.16});
});
test("U sola con o sin películas, λ sola y SRI informativo",()=>{
 const b=Fachadas.ejemplo().biblioteca;
 const d={nombre:"Panel 50",mm:50,panel:true,tipo:"cubierta",familia:"pur",u:.5,peliculas:true,sri:80};
 const con=Biblioteca09.comercial(b,d),sin=Biblioteca09.comercial(b,{...d,peliculas:false});
 const u=x=>Motor.transmitancia(x.sistema,x.biblioteca.materiales);
 assert.ok(Math.abs(u(con)-.5)<1e-12);
 assert.ok(Math.abs(u(sin)-1/(2+.14))<1e-12);
 assert.equal(sin.sistema.fichaComercial.absortancia,null);
 assert.equal(con.sistema.fichaComercial.sri,80);
 const lambda=Biblioteca09.comercial(b,{...d,u:null,lambda:.03,reflectancia:.7});
 assert.ok(Math.abs(lambda.sistema.fichaComercial.absortancia-.3)<1e-12);
 assert.ok(Math.abs(u(lambda)-1/(.14+2*.0006/58+.05/.03))<1e-12);
 assert.throws(()=>Biblioteca09.comercial(b,{...d,u:8}),/resistencia positiva/);
 assert.throws(()=>Biblioteca09.comercial(b,{...d,lambda:.05}),/difieren/);
 assert.ok(!b.sistemas.find(x=>x.nombre===d.nombre));
});
test("la variante óptica reparte la energía y mantiene no negativa la absorción",()=>{
 const d={rad:100,directa:60,area:80,piso:20,ventanas:[{area:10,u:5.9,g:.68,fraccion:1}],alfa:.6,tau:Red07.tau};
 const x=optica(d);
 assert.equal(x.piso,36);
 assert.ok(x.salida>0&&x.absorbida>=x.piso);
 assert.equal(x.absorbida+x.salida,100);
 assert.equal(optica({...d,ventanas:[]}).salida,0);
});
