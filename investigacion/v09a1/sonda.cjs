"use strict";
// Observación en memoria del control. Un proceso por caso.
const fs=require("node:fs"),path=require("node:path");
const simular=require("../v09a/c2.cjs"), base=require("../v06/red.cjs");
const id=process.argv[2], raiz=path.resolve(__dirname,"../../..");
const read=f=>JSON.parse(fs.readFileSync(f,"utf8"));
const viejo=["N35","R2i","R2bi"].includes(id);
const origen=({"P-MIX":"AIRE","C-MIX":"TODO-A","C-TAB":"TODO-A","S-FIJA":"CASA-S"})[id]||id;
const c=read(viejo?path.join(__dirname,"../v08/entradas",id+".json"):path.join(raiz,"ep09a/campana",origen,"entrada.json"));
if(viejo){
 c.contactosTermicos=[];
 for(const z of c.zonas)z.ventanas=z.caras.filter(x=>x.ventana).map(x=>({area:x.ventana,az:x.az,u:c.ug,g:c.g*c.sombra,fraccion:1}));
}
if(id.endsWith("MIX"))c.contactosTermicos.forEach(x=>x.area=0);
if(id==="C-TAB")c.contactos="tabique";
if(id==="S-FIJA")for(const z of c.zonas)for(const v of z.ventanas){v.g=.68;v.fraccion=.55;}
const met=read(path.join(raiz,viejo?"ep08/meteo":"ep09a/campana",(c.estacion||c.clima)+".json"));
const paso=Red07.paso,filas=[],zonas=c.zonas.map(()=>({neto:0,absoluto:0}));
let k=-744*4, maxCierre=0, hora;
const solar={haz:0,dif:0,directa:0,difusa:0,piso:0,muro:0,techo:0,masa:0,sol:0,neto:0};
const ang=Array.from({length:3},()=>[0,0]);
Red07.paso=(r,w,d,dt)=>{
 const xs=paso(r,w,d,dt);
 if(k++<=-1)return xs;
 maxCierre=Math.max(maxCierre,Math.abs(xs.reduce((s,x)=>s+x.intercambio,0)));
 if(k%4===1)hora={};
 xs.forEach((x,i)=>{
  zonas[i].neto+=x.intercambio/4000;
  zonas[i].absoluto+=Math.abs(x.intercambio)/4000;
  const v=r.zonas[i].vidrio[0], directa=x.haz*base.factor(x.mu)*Red07.tau(v.u,v.g)*v.fraccion;
  const flujo={haz:x.haz,dif:x.total-x.haz,directa,difusa:x.trans-directa,
   piso:x.swP,muro:x.swM,techo:x.swT,masa:x.rad-x.swP-x.swM-x.swT,sol:x.sol,neto:x.sol+r.zonas[i].Hg*(w.te-x.t)};
  for(const a in flujo)solar[a]+=flujo[a]/4000;
  const b=ang[x.mu<.5?0:x.mu<.8660254?1:2];
  b[0]+=x.haz/4000;b[1]+=directa/4000;
  if(origen.startsWith("ASM")){
   for(const a of ["Ts","Ti","ir","solar","conv","q","alm","t"])hora[a]=(hora[a]||0)+x[a]/4;
   hora.frio=(hora.frio||0)+Math.max(0,-x.W)/4000;
   hora.calor=(hora.calor||0)+Math.max(0,x.W)/4000;
  }
 });
 if(k%4===0&&origen.startsWith("ASM"))filas.push(hora);
 return xs;
};
const s=simular(c,met,"C2",4);
let frio=0,calor=0;
for(const [i,z] of Object.values(s.zonas).entries()){
 zonas[i].frio=z.reduce((a,x)=>a+x.frio,0);frio+=zonas[i].frio;
 zonas[i].calor=z.reduce((a,x)=>a+x.calor,0);calor+=zonas[i].calor;
}
const {u,g}=c.zonas[0].ventanas[0];
console.log(JSON.stringify({frio,calor,zonas,solar,ang,u,g,tau:Red07.tau(u,g),maxCierre,filas,...s.control}));
