"use strict";
const fs=require("node:fs"),path=require("node:path");
const simular=require("./c2.cjs");
const leer=f=>JSON.parse(fs.readFileSync(f,"utf8"));
const work=process.argv[2]??path.resolve(__dirname,"../../../ep08");
const ids=["P0","N35","N28","N35s","R2","R2b","R2i","R2bi"];
const rows=[["caso","modelo","frio","calor","transmitida","absorbida_opaca_EP_o_total_C2","salida_OPTICA"]];
for(const id of ids){
 const c=leer(path.join(__dirname,"../v08/entradas",id+".json"));
 c.contactosTermicos=[];
 c.zonas.forEach(z=>{z.ventanas=z.caras.filter(x=>x.ventana).map(x=>({area:x.ventana,az:x.az,u:c.ug,g:c.g*c.sombra,fraccion:1}));});
 const m=leer(path.join(work,"meteo",c.clima+".json"));
 function sums(a){return a.reduce((t,x)=>t.map((y,i)=>y+x[i]),[0,0,0,0]);}
 const epdir=path.join(work,id,"Z1.csv");
 const lines=fs.readFileSync(epdir,"utf8").trim().split(/\r?\n/);
 const keys=lines.shift().split(",");
 const idx=k=>keys.indexOf(k);
 const v=sums(lines.map(l=>{
  const r=l.split(",").map(Number);
  const opaco=["P","T","N","E","S","O"].map(f=>idx("sw"+f)).filter(i=>i>=0);
  return [r[idx("frio")]/3600000,r[idx("calor")]/3600000,(r[idx("trans")]??0)/1000,opaco.reduce((s,i)=>s+r[i]/1000,0)];
 }));
 if(idx("trans")<0){v[2]="";v[3]="";}
 rows.push([id,"EP",...v,""]);
 for(const op of ["C2","OPTICA"]){
  const r=simular(c,m,op,4),x=sums(r.zonas.Z1.map(x=>[x.frio,x.calor,x.trans,x.sw]));
  if(op==="C2"){
   const archivo=fs.readFileSync(path.join(work,id+"-C2.csv"),"utf8").trim().split(/\r?\n/).slice(1);
   const f=archivo.reduce((s,l)=>s+Number(l.split(",")[2]),0);
   if(Math.abs(f-x[0])>1e-7)throw Error(`Regresión en ${id}: ${x[0]} / ${f}`);
  }
  rows.push([id,op,...x,r.control.salida_solar_kWh]);
 }
}
const dest=path.join(__dirname,"resultados");
fs.mkdirSync(dest,{recursive:true});
fs.writeFileSync(path.join(dest,"optica-historica.csv"),rows.map(x=>x.join(",")).join("\n")+"\n");
