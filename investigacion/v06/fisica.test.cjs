"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const m=require("./red.cjs"),x=require("./exactos.json");
const patron=require("./entradas/patron.json");
require("../../data/biblioteca.js");
function cerca(a,b,eps){assert.ok(Math.abs(a-b)<=eps,`${a} frente a ${b}, tolerancia ${eps}`);}
const libre=B=>({B,H:50,frioC:Infinity,calorC:-Infinity,frioW:0,calorW:0});
test("Escalón de 10 K, una hora",()=>{
  let t=25;
  for(let i=0;i<3600;i+=5)t=m.aire(t,1800000,5,libre(50*35)).t;
  cerca(t,x.escalon_C,.02);
});
test("Onda diaria, módulo y fase de la respuesta 1R1C",()=>{
  let t=25,c=0,s=0;
  const n=86400/30;
  for(let i=1;i<=10*n;i++){
    const a=2*Math.PI*i/n;
    t=m.aire(t,1800000,30,libre(50*(25+10*Math.cos(a)))).t;
    if(i>9*n){c+=2*(t-25)*Math.cos(a)/n;s+=2*(t-25)*Math.sin(a)/n;}
  }
  cerca(Math.hypot(c,s),x.amplitud_K,.02);
  cerca(Math.atan2(-s,c),x.fase_rad,.005);
});
function dos(t,tm,g){
  const dia=v=>Array(24).fill(v);
  const z={persona:dia(0),luz:dia(0),equipo:dia(g),mando:[0,1],ren:0,V:60};
  return {modelo:"A",c:{control:"",rad:[0,0,0],ug:0,frio:24,calor:18,limite:0},
    z,caras:[],t,tm,Ca:72000,Cm:1800000,Hm:90,metros:0};
}
function operar(o,n,encendido){
  let q=0;
  for(let i=0;i<n;i++){
    const r=m.paso(o,1,{te:25},encendido);
    cerca(r.residuo,0,1e-6);
    q-=r.W/3600000;
  }
  return q;
}
test("Dos capacidades aisladas y posterior arranque de dos horas",()=>{
  const o=dos(25,32,0);
  operar(o,3600,0);
  cerca(o.t,x.libre_aire_C,.02);cerca(o.tm,x.libre_masa_C,.02);
  cerca(operar(o,7200,1),x.arranque_kWh,.005*x.arranque_kWh);
});
test("Ciclo de 22 h libres y 2 h de servicio con 100 W continuos",()=>{
  const o=dos(24,x.masa_ciclo_C,100);
  operar(o,22*3600,0);
  cerca(operar(o,7200,1),x.frio_dia_kWh,.005*x.frio_dia_kWh);
  cerca(o.tm,x.masa_ciclo_C,.02);
});
test("Cielo frío, temperaturas absolutas y bulbo húmedo",()=>{
  cerca(-20*m.radiativo(26.85,6.85,.9),x.cielo_W_m2,1e-8);
  cerca(m.bulbo(30,30,100000),30,1e-6);
  const b=m.bulbo(30,18,101325);
  assert.ok(b>18&&b<30);
});
test("Haz rasante, normal e integración difusa",()=>{
  cerca(m.factor(0),0,1e-12);cerca(m.factor(1),1,1e-12);
  assert.ok(m.factor(.1)<m.factor(.6)&&m.difuso<1&&m.difuso>.7);
});
test("Derivación desde ficha, datos faltantes, orden y masa sin duplicación",()=>{
  const s={capas:[{material:"eps"}]};
  assert.equal(m.desdeFicha(s,BibliotecaOriginal).capas,null);
  assert.equal(m.desdeFicha({u:1},BibliotecaOriginal).capas,null);
  const {capas}=m.desdeFicha(s,{materiales:[{id:"eps",espesor:.05,lambda:.04,densidad:20,calor:1400}]});
  assert.equal(m.material(capas[0]).C,1400);
  const a=patron.zonas[0].caras.find(z=>z.id==="T").capas;
  assert.ok(m.activa(a)>m.activa(a.slice().reverse()));
  const sumar=(l,k)=>l.reduce((v,n)=>v+n[k],0);
  for(const k of ["C","R"])cerca(sumar(m.nodos(a),k),sumar(a.map(m.material),k),1e-8);
  assert.throws(()=>m.material({d:.2,k:.4}));
});
test("Red de capas en equilibrio y escalón exterior con límite de potencia",()=>{
  const c=structuredClone(patron),z=c.zonas[0];
  c.limite=1500;
  z.caras=z.caras.filter(x=>x.tipo!=="piso");
  for(const k of ["persona","luz","equipo"])z[k].fill(0);
  const o=m.preparar(c,z,"C");
  const w={te:25,tc:25,cielo:25,sol:{z:-1,n:0,e:0},ghi:0,dni:0,dhi:0};
  const a=m.paso(o,900,w,12);
  cerca(a.T,25,1e-9);cerca(a.IR,0,1e-8);cerca(a.residuo,0,1e-8);
  z.equipo[21]=6000;
  const r=m.paso(o,900,{...w,te:35,tc:35},21);
  cerca(r.W,-1500,1e-7);cerca(r.residuo,0,1e-7);
  assert.ok(r.T>25&&r.Ts>25);
});
