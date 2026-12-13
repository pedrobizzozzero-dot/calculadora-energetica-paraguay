"use strict";
// Ensayo inverso de conducción. Las dos temperaturas son impuestas, sin control HVAC.
const m=require("../v06/red.cjs"),fs=require("node:fs"),zlib=require("node:zlib"),path=require("node:path");
const filas=[["caso","malla","mes","q_EP_kWh","q_red_kWh","error_kWh","MAE_flujo_W","MAE_almacenamiento_W","max_cierre_W"]];
for(const id of ["D2_50","D2_100"]){
 const c=require("./entradas/"+id+".json"),techo=c.zonas[0].caras.find(x=>x.id==="T");
 const raw=zlib.gunzipSync(fs.readFileSync(path.join(__dirname,"horas",id+"-EP.csv.gz"))).toString("utf8").trim().split(/\r?\n/);
 const col=raw.shift().split(",");
 const ref=raw.map(f=>Object.fromEntries(f.split(",").map((v,j)=>[col[j],Number(v)])));
 for(const modo of ["original","refinada","doble"]){
  const nodos=techo.capas.flatMap(l=>{
   if(modo==="original")return m.nodos([l]);
   const {R,C,penetracion}=m.material(l),n=Math.min(12,Math.ceil(3*l.d/penetracion))*(modo==="doble"?2:1);
   return Array.from({length:n},()=>({R:R/n,C:C/n,t:25}));
  });
  const x={tipo:"piso",area:techo.area,nodos};
  const mes=Array.from({length:13},()=>({q:0,ep:0,d:0,a:0,h:0,c:0}));
  for(let i=-744;i<8760;i++){
   const k=(i+8760)%8760,r=ref[k];
   let q=0,alm=0,peor=0;
   for(let b=1;b<=4;b++){
    const u=b/4-.5;
    const f=ref[(k+8760+Math.sign(u))%8760];
    const borde=key=>r[key]+Math.abs(u)*(f[key]-r[key]);
    const des=borde('Ts')-23;
    nodos.forEach(n=>{n.t-=des;n.antes=n.t;});
    x.si=borde("Ti")-des;
    m.reducir(x,900,{});
    const w=m.recuperar(x,900,{});
    peor=Math.max(peor,Math.abs(w-x.flujo));
    q+=x.flujo/4;
    for(const n of nodos){alm+=n.C*(n.t-n.antes)*x.area/3600;n.t+=des;}
   }
   if(i>=0)for(const t of [mes[0],mes[new Date(Date.UTC(2001,0,1,i)).getUTCMonth()+1]]){
    t.q+=q/1000;t.ep+=r.q/1000;t.d+=Math.abs(q-r.q);t.a+=Math.abs(alm-r.alm);t.h++;t.c=Math.max(t.c,peor);
   }
  }
  mes.forEach((t,j)=>filas.push([id,modo,j,t.ep,t.q,t.q-t.ep,t.d/t.h,t.a/t.h,t.c]));
 }
}
fs.writeFileSync(path.join(__dirname,"resultados/bordes.csv"),filas.map(r=>r.join(",")).join("\n")+"\n");
