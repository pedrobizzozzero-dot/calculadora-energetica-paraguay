"use strict";
// Comprobaciones suplementarias posteriores a la comparación. No se modifica la red.
const test=require("node:test"),assert=require("node:assert/strict"),m=require("./red.cjs");
const cerca=(x,y,tol)=>assert.ok(Math.abs(x-y)<=tol,`${x} frente a ${y}`);
test("C · perfil estacionario exacto a través de tres capas y dos películas",()=>{
  const techo=require("./entradas/patron.json").zonas[0].caras.find(x=>x.tipo==="techo");
  const x={...techo,expuesta:true,ext:35,fs:1,emis:0,sw:0,nodos:m.nodos(techo.capas)};
  const w={te:35,tc:35,cielo:35};
  const q=10/(1/20+.015/1+.05/.04+.12/1.4+.1);
  let resistencia=1/20;
  for(const n of x.nodos){
    n.t=35-q*(resistencia+n.R/2);
    resistencia+=n.R;
  }
  const inicio=x.nodos.map(n=>n.t);
  x.si=25+q*.1;
  m.reducir(x,900,w);
  const W=m.recuperar(x,900,w);
  cerca(W,q*x.area,1e-7);
  cerca(x.flujo,W,1e-7);
  cerca(x.ext,35-q/20,1e-8);
  x.nodos.forEach((n,i)=>cerca(n.t,inicio[i],1e-9));
});
test("C · relajación de una capacidad central con dorso aislado",()=>{
  const capa={d:.020,k:.14,rho:600,cp:1500};
  const x={tipo:"mueble",expuesta:false,area:20,nodos:m.nodos([capa]),si:25};
  x.nodos[0].t=35;
  let energia=0;
  for(let i=0;i<1800;i++){
    m.reducir(x,1,{});
    const potencia=m.recuperar(x,1,{});
    cerca(potencia,x.flujo,1e-6);
    energia+=potencia/3600000;
  }
  const T=25+10*Math.exp(-1800/(18000*.010/.14));
  cerca(x.nodos[0].t,T,.02);
  const esperada=20*18000*(35-T)/3600000;
  cerca(energia,esperada,.005*esperada);
});
