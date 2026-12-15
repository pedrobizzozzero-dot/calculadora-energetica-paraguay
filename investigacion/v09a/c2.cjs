"use strict";
const fs=require("node:fs");
require("../../src/unidades.js");
require("../../src/solar.js");
require("../../src/multizona.js");
require("../v07/red07.js");
const optica=require("./optica.cjs");
const P=require("./propiedades.json");
const [entrada,meteo,modo,num]=process.argv.slice(2);
const leer=f=>JSON.parse(fs.readFileSync(f,"utf8"));
const c=leer(entrada),met=leer(meteo),p=Number(num);
const op={...Red07.variantes.C2};
if(modo==="OPTICA")op.optica=datos=>optica({...datos,alfa:P.hipotesisBanco.absortanciaInterior});
const zonas=c.zonas.map(z=>{
 const mueble=Object.fromEntries(["d","k","rho","cp"].map((k,i)=>[k,P.capas.mueble[i]]));
 const caras=[...z.caras,{tipo:"mueble",area:z.A,capas:[mueble],ri:.13}];
 const datos=z.mando.map((on,h)=>{
  const gan=z.persona[h]+z.luz[h]+z.equipo[h],rad=.3*(z.persona[h]+z.equipo[h])+.6*z.luz[h];
  return {H:.65*z.V*1.2*1006/3600,gan,rad,suelo:23,albedo:.2,
          turno:{frioW:on?Infinity:0,calorW:on?Infinity:0,frioC:on?24:Infinity,calorC:on?20:-Infinity}};
 });
 return {...z,caras,vidrio:z.ventanas,datos};
});
const enlaces=zonas.map(()=>[]);
for(const {i,j,area} of c.contactosTermicos){
 const H=area/(P.hipotesisBanco.rTabique+2*.13)+(c.contactos==="mezcla"?1.2*1006*P.hipotesisBanco.aireContactoLs/1000:0);
 enlaces[i].push({j,H}); enlaces[j].push({j:i,H});
}
const r=Red07.red(zonas,enlaces,op),out=Object.fromEntries(zonas.map(z=>[z.id,[]]));
const control={max_W:0,residuo_kWh:0,salida_solar_kWh:0};
for(let i=-744;i<8760;i++){
 const k=(i+8760)%8760,datos=zonas.map(z=>z.datos[k%24]),f=zonas.map(()=>({aire:0,frio:0,calor:0,ir:0,sw:0,trans:0}));
 for(let j=0;j<p;j++){
  const est=Red07.paso(r,Red07.clima(met,k,j,p,op),datos,3600/p);
  if(i<0)continue;
  est.forEach((x,u)=>{
   f[u].aire+=x.t/p; f[u].frio+=Math.max(0,-x.W)/1000/p; f[u].calor+=Math.max(0,x.W)/1000/p;
   f[u].ir+=x.ir/1000/p; f[u].sw+=x.rad/1000/p; f[u].trans+=x.trans/1000/p;
   control.max_W=Math.max(control.max_W,Math.abs(x.residual));
   control.residuo_kWh+=Math.abs(x.residual)/1000/p;
   control.salida_solar_kWh+=(x.salida??0)/1000/p;
  });
 }
 if(i>=0)f.forEach((x,j)=>out[zonas[j].id].push(x));
}
console.log(JSON.stringify({zonas:out,control}));
