"use strict";
// D2. Examinar si la inversión persiste al variar solo el paso del integrador.
const fs=require("node:fs"),path=require("node:path"),m=require("./red.cjs");
const met=JSON.parse(fs.readFileSync(path.join(process.argv[2],"meteo","AS.json"),"utf8"));
const filas=[["caso","pasos","mes","frio","calor","residuo_kWh"]];
for(const id of ["D2","D2_eps"]){
  const c=require("./entradas/"+id+".json");
  for(const p of [4,8,16]){
    const z=m.preparar(c,c.zonas[0],"C"); // Solo Z1 está climatizada.
    const r=Array.from({length:13},()=>[0,0,0]);
    for(let t=-744;t<8760;t++){
      const i=(8760+t)%8760,h=i%24;
      const mes=new Date(Date.UTC(2001,0,1,i)).getUTCMonth()+1;
      for(let j=0;j<p;j++){
        const w=m.tiempo(met,i,h,j,p,false);
        const x=m.paso(z,3600/p,w,h);
        if(t<0)continue;
        for(const a of [r[0],r[mes]]){
          a[0]+=Math.max(-x.W,0)/(1000*p);
          a[1]+=Math.max(x.W,0)/(1000*p);
          a[2]+=Math.abs(x.residuo)/(1000*p);
        }
      }
    }
    r.forEach((a,k)=>filas.push([id,p,k,...a]));
  }
}
fs.writeFileSync(path.join(__dirname,"resultados","D2-refinamiento.csv"),filas.map(x=>x.join(",")).join("\n")+"\n");
