"use strict";
const path=require("node:path"),fs=require("node:fs");
require("../v07/red07.js");
const work=process.env.BANCO08||path.join(__dirname,"../../../ep08");
const meteos={};
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const modo=process.argv[2]||'diagnostico';
function simular(c,m,p=4){
 const ini=performance.now(),op=Red07.variantes[m];
 const met=meteos[c.clima]??=read(path.join(work,"meteo",c.clima+".json"));
 const zs=c.zonas.map(z=>{
  const caras=[...z.caras,{tipo:'mueble',area:z.A,capas:z.muebles,ri:.13}];
  const vidrio=z.caras.filter(x=>x.ventana).map(x=>({area:x.ventana,az:x.az,g:c.g*c.sombra,u:c.ug,fraccion:1}));
  const datos=z.mando.map((on,h)=>{
   const g=[z.persona[h],z.luz[h],z.equipo[h]];
   return {H:Motor.hAire(z.ren,z.V),gan:g[0]+g[1]+g[2],rad:g.reduce((s,x,k)=>s+x*c.rad[k],0),suelo:23,albedo:.2,
   turno:{frioW:on?(c.limite||Infinity):0,calorW:on?(c.limite||Infinity):0,frioC:on?(z.frio??c.frio):Infinity,calorC:on?c.calor:-Infinity}};
  });
  return {...z,caras,vidrio,datos};
 });
 const enlaces=zs.map(()=>[]);
 if(c.contacto){
  const H=(c.apilada?c.L*c.W:c.W*c.Z)/(.25+2*.13)+1.2*1006*c.mezcla/1000;
  enlaces[0].push({j:1,H});enlaces[1].push({j:0,H});
 }
 const r=Red07.red(zs,enlaces,op),N=c.dias*24;
 const campos='Ts Ti ir conv solar q alm haz total mu trans sol rad swP swT swM intercambio'.split(' ');
 const series=zs.map(()=>['aire,frio,calor']);
 const out=['hora,zona,frio,calor,aire,residuo,'+campos.join(',')+',capaExt,capaMed,capaInt'];
 let max=0,abs=0,clima=0,F=0,A=0;
 for(let i=-Math.min(N,744);i<N;i++){
  const k=(i+N)%N,h=k%24;
  const d=zs.map(z=>z.datos[h]);
  const a=zs.map(()=>Array(4+campos.length+3).fill(0));
  for(let b=0;b<p;b++){
   const w=Red07.clima(met,k,b,p,op,c.lluvia);
   const st=Red07.paso(r,w,d,3600/p);
   if(i<0)continue;
   st.forEach((s,j)=>{
    series[j].push([s.t,Math.max(0,-s.W)*900,Math.max(0,s.W)*900].join(','));
    const v=a[j];
    v[0]+=Math.max(0,-s.W)/1000/p;v[1]+=Math.max(0,s.W)/1000/p;v[2]+=s.t/p;
    v[3]+=Math.abs(s.residual)/1000/p;
    campos.forEach((key,t)=>v[t+4]+=s[key]/p);
    // Los techos del banco tienen tres o cuatro capas. Agrupar los centros por material.
    const x=zs[j].caras.find(x=>x.tipo==='techo');
    if(x){
     let t=0;
     x.capas.forEach((l,u)=>{
      const n=op.malla?Math.min(12,Math.ceil(l.d/Math.sqrt(86400*l.k/(Math.PI*l.rho*l.cp))*3)):(l.d>.08&&l.rho>500?2:1);
      for(let y=0;y<n;y++)v[4+campos.length+(u===0?0:u===x.capas.length-1?2:1)]+=s.capas[t++]/p;
     });
    }
    max=Math.max(max,Math.abs(s.residual));
   });
  }
  if(i>=0)a.forEach((v,j)=>{
   F+=v[0];A+=v[1];abs+=v[3];clima+=v[0]/3.2+v[1]/3;
   if(p===4)out.push([i,zs[j].id,...v].join(','));
  });
 }
 const ms=performance.now()-ini;
 series.forEach((v,j)=>fs.writeFileSync(path.join(work,c.id,zs[j].id+'-'+m+'-15.csv'),v.join('\n')+'\n'));
 const nombre=c.id;
 if(p===4)fs.writeFileSync(path.join(work,nombre+'-'+m+'.csv'),out.join('\n')+'\n');
 console.log(nombre,m,clima.toFixed(2),Math.round(ms));
 return [c.id,m,p,ms,max,abs,clima,process.memoryUsage().rss/1048576,F,A];
}

const dir=path.join(__dirname,'entradas');
const filas=[['caso','modelo','pasos','ms','max_W','residuo_kWh','electricidad','rss_MiB','frio','calor']];
for(const file of fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort()){
 const c=read(path.join(dir,file));
 if(['control','seco','equivalente'].includes(c.grupo))continue;
 if((c.grupo==='diagnostico')!==(modo==='diagnostico'))continue;
 // El cambio en Fijo y Euler se hace únicamente en EP.
 for(const m of (filas.length%4===1?['C1','C2']:['C2','C1']))filas.push(simular(c,m));
}
fs.mkdirSync(path.join(__dirname,'resultados'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'resultados','numerico-'+modo+'.csv'),filas.map(r=>r.join(',')).join('\n')+'\n');
