"use strict";
const fs=require("node:fs"), path=require("node:path");
const m=require("./red.cjs");
const work=path.resolve(process.argv[2]||path.join(__dirname,"../../../ep06"));
const meteo={};
const leer=p=>JSON.parse(fs.readFileSync(p,"utf8"));
function simular(c,modelo,pasos=4,fraccion=.90,angular=true,guardar=true) {
  const met=meteo[c.clima]??=leer(path.join(work,"meteo",c.clima+".json"));
  const inicio=performance.now();
  const zonas=c.zonas.map(z=>m.preparar(c,z,modelo));
  const filas=["hora,zona,frio,calor,aire,sol_ventana,Ts,ir,flujo_techo,conv_techo,residuo_abs,peor_W,mojada,bulbo"];
  let frio=0,calor=0,falla=0,peor=0,solar=0,ir=0;
  const N=c.dias*24,dt=3600/pasos;
  // Diciembre previo en año típico. En laboratorio, 14 días de preacondicionamiento.
  for(let pos=-Math.min(744,N);pos<N;pos++){
    const i=(pos+N)%N,h=i%24;
    const pasosClima=Array.from({length:pasos},(_,k)=>m.tiempo(met,i,h,k,pasos,c.lluvia));
    for(const o of zonas){
      let F=0,H=0,T=0,S=0,Ts=0,I=0,Q=0,A=0,B=0,R=0,max=0,M=0;
      for(const w of pasosClima){
        const x=m.paso(o,dt,w,h,fraccion,angular);
        F+=Math.max(0,-x.W)/pasos/1000;H+=Math.max(0,x.W)/pasos/1000;
        T+=x.T/pasos;S+=x.sol/pasos;Q+=x.flujo/pasos;B+=w.tc/pasos;
        A+=x.conv/pasos;M+=Number(w.mojada)/pasos;
        if(x.IR!=null){I+=x.IR/pasos;Ts+=x.Ts/pasos;}else{I=null;Ts=null;}
        R+=Math.abs(x.residuo)/pasos/1000;
        max=Math.max(max,Math.abs(x.residuo));
      }
      if(pos<0)continue;
      falla+=R;peor=Math.max(peor,max);frio+=F;calor+=H;solar+=S/1000;ir+=I/1000;
      if(guardar)filas.push([i,o.z.id,F,H,T,S,Ts,I,c.control?null:Q,I==null?null:A,R,max,M,B].join(","));
    }
  }
  const ms=performance.now()-inicio;
  if(guardar)fs.writeFileSync(path.join(work,c.id,modelo+".csv"),filas.join("\n")+"\n");
  const nodos=zonas.map(o=>modelo==="C"&&!c.control?1+o.caras.reduce((s,x)=>s+x.nodos.length,0):1+Number(o.Cm>0));
  return {caso:c.id,modelo,pasos,fraccion,angular,nodos:nodos.join("+"),Ca_JK:zonas.map(o=>o.Ca).join("+"),
    Cm_JK:zonas.map(o=>o.Cm).join("+"),frio,calor,electricidad:frio/c.copF+calor/c.copC,
    solar,ir:['B','C'].includes(modelo)&&!c.control?ir:null,residuo_kWh:falla,max_W:peor,
    ms:ms.toFixed(2),rss_MiB:(process.memoryUsage().rss/1048576).toFixed(2)};
}
const dir=path.join(__dirname,"entradas");
const grupo=process.argv[3]||"control",reg=[];
for(const nombre of fs.readdirSync(dir).filter(x=>x.endsWith(".json")).sort()){
  const c=leer(path.join(dir,nombre));
  if(grupo!==c.grupo)continue;
  for(const modelo of ["R","A","B","C"]){
    reg.push(simular(c,modelo));
    if(c.id==="patron"){
      reg.push(simular(c,modelo,8,.9,true,false));
      if(modelo!=="R")for(const [f,ang] of [[.7,true],[1,true],[.9,false]])reg.push(simular(c,modelo,4,f,ang,false));
    }
  }
  console.log(c.id,reg.at(-1).frio.toFixed(2),reg.at(-1).max_W.toExponential(2));
}
if(!reg.length)throw Error("Faltan las entradas de la serie "+grupo);
const out=[Object.keys(reg[0]),...reg.map(x=>Object.values(x))].map(x=>x.join(",")).join("\n")+"\n";
fs.writeFileSync(path.join(work,"numerico-"+grupo+".csv"),out);
