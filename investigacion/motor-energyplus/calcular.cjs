"use strict";
const fs=require("node:fs");
const DosNodos=require("./dos-nodos.js");
require("../../tests/cargar.cjs");
const {Motor,Solar,Proyectos,ClimaIncluido}=globalThis;
const suma=(xs,f)=>xs.reduce((a,x)=>a+f(x),0);

function varianteLuque(id) {
  const d=Proyectos.nuevo();
  if (id.includes("100mm")) {
    d.biblioteca.sistemas.find(s=>s.id==="techo-eps").capas[0].espesor=.10;
  }
  return d;
}
function parametrosCubierta() {
  return ["50mm","100mm"].map(id=>{
    const d=varianteLuque(id);
    return Motor.transmitancia(d.biblioteca.sistemas.find(s=>s.id==="techo-eps"),d.biblioteca.materiales);
  });
}
const area={Este:12,Oeste:12,Sur:15,Norte:15,Techo:20,Piso:20};
const azimut={Este:90,Oeste:270,Sur:180,Norte:0,Techo:0,Piso:0};

function solar(cara,sol,fila,albedo=.2) {
  return Solar.incidente(sol,cara,fila[1],fila[2],fila[3],albedo);
}
function calcular(c) {
  const hs=Object.entries(c.superficies).map(([n,s])=>({
    n,...s,h:s.u*(area[n]-(n==="Sur"?(c.ventana?.area??0):0)),
    cara:Solar.normal(azimut[n],["Techo","Piso"].includes(n)?0:90),
  }));
  const aire=1207.2*c.caudal;
  const hVidrio=c.ventana?c.ventana.area*c.ventana.u:0;
  const H=suma(hs,x=>x.h)+aire+hVidrio;
  const gg=c.consigna_calor??(c.grupo==="Muro"||c.grupo==="Suelo"?25:18);
  const coordenadas=ClimaIncluido;
  const dt=1/c.pasos;
  const registros=[];
  let t=c.consigna;
  let estadoRC={ta:t,tm:t}, sensorMasa={ta:t,tm:t};
  const rc=DosNodos.parametros(60,c.C);
  function hora(fila,i,salida) {
    const ext=fila[0], h=i%24, activo=c.modo!=="libre"&&(c.modo!=="nocturno"||h<7||h>=18);
    const consigna=c.modo==="consigna_variable"?(h>=7&&h<18?28:24):c.consigna;
    const interna=c.carga*(c.perfil_carga==="continuo"||(h>=8&&h<17));
    const sol=Solar.posicion(Math.floor(i/24)+1,h+.5,coordenadas);
    const opacos=hs.map(x=>{
      const rad=["exterior","equivalente"].includes(x.borde)?solar(x.cara,sol,fila):0;
      return {...x,bordeC:x.borde==="suelo"?c.terreno:ext,
        solarW:Motor.solarOpaco(x.h,x.alpha,rad,c.he)};
    });
    const solVidrio=c.ventana?Motor.solarVidrio(c.ventana.area,1,c.ventana.g,1,solar(Solar.normal(180,90),sol,fila)):0;
    const B=suma(opacos,x=>x.h*x.bordeC+x.solarW)+(hVidrio+aire)*ext+interna+solVidrio;
    const ini=t;
    let frio=0,calor=0,media=0,frioRC=0,calorRC=0,mediaRC=0,cierreRC=0,frioSensor=0;
    for (let j=0;j<c.pasos;j++) {
      const r=Motor.pasoTermico(t,B,H,c.C,dt,activo?gg:-Infinity,activo?consigna:Infinity);
      t=r.t; frio+=r.frio; calor+=r.calor; media+=r.media*dt;
    }
    // El RC implícito usa intervalos de hasta cinco minutos, con el mismo forzante horario.
    const subpasos=Math.max(12,c.pasos);
    for (let j=0;j<subpasos;j++) {
      const r=DosNodos.paso(estadoRC,{H,B,radiante:interna*c.fraccion_radiante},rc,
        1/subpasos,activo?gg:-Infinity,activo?consigna:Infinity);
      estadoRC=r;
      frioRC+=r.frio; calorRC+=r.calor; mediaRC+=r.ta/subpasos; cierreRC+=r.cierre;
      sensorMasa=DosNodos.paso(sensorMasa,{H,B,radiante:interna*c.fraccion_radiante},rc,
        1/subpasos,activo?gg:-Infinity,activo?consigna:Infinity,rc.aire/c.C);
      frioSensor+=sensorMasa.frio;
    }
    if (salida) {
      const flujos=Object.fromEntries(opacos.map(x=>[x.n,x.h*(x.bordeC-media)+x.solarW]));
      const opacoW=suma(opacos,x=>x.solarW);
      const cierre=(B-H*media)*.001+calor-frio-c.C*(t-ini)/3_600_000;
      registros.push({frio,calor,media,t,ext,activo:Number(activo),consigna,interna,
        opacoW,solVidrio,techoW:flujos.Techo??0,esteW:flujos.Este??0,pisoW:flujos.Piso??0,
        ventilacionW:aire*(ext-media),vidrioW:hVidrio*(ext-media),cierre,
        rc_frio:frioRC,rc_calor:calorRC,rc_media:mediaRC,rc_masa:estadoRC.tm,rc_cierre:cierreRC,
        sensor_frio:frioSensor});
    }
  }
  for (let d=0;d<150;d++) {
    const ini=t, ia=estadoRC.ta, im=estadoRC.tm;
    c.horas.slice(0,24).forEach((f,i)=>hora(f,i,false));
    if (Math.max(Math.abs(t-ini),Math.abs(estadoRC.ta-ia),Math.abs(estadoRC.tm-im))<1e-9) break;
  }
  c.horas.slice(0,c.dias*24).forEach((f,i)=>hora(f,i,true));
  return registros;
}

// Reproduce el bucle horario de la versión conservada con sus funciones públicas.
// Verificación obligatoria contra Motor.comparar para la serie mensual y anual.
function historico(id) {
  const d=varianteLuque(id);
  const nombre=id.split(":")[0];
  const c=d.clima, p=d.proyecto, b=d.biblioteca, e=nombre==="base"?d.base:d.propuesta;
  const exacto=Motor.comparar(p,d.base,d.propuesta,b,c)[nombre==="base"?"base":"propuesta"];
  const plano=id.includes(":plano"), continuo=id.includes(":continuo"), muros=id.includes(":muros");
  if (plano||muros) for (const m of e.muros) m.area=p.altura*(["n","s"].includes(m.id)?p.piso/7.5:7.5);
  if (plano) for (const m of e.cubiertas) m.pendiente=0;
  const geo=Motor.areasNetas(e.muros,e.aberturas);
  const lookup=Object.fromEntries(b.sistemas.map(s=>[s.id,Motor.transmitancia(s,b.materiales)]));
  const op=[...e.muros.map((m,i)=>({...m,area:geo[i].neto,pendiente:90})),...e.cubiertas].map(m=>({
    ...m,H:lookup[m.sistema]*m.area,cara:Solar.normal(m.azimut+p.rotacion,m.pendiente),
  }));
  const ventanas=e.aberturas.map(a=>({...a,H:a.area*a.u,cara:Solar.normal(e.muros.find(m=>m.id===a.muro).azimut+p.rotacion,90)}));
  const Henv=suma(op,m=>m.H)+suma(ventanas,m=>m.H)+e.puentesWK;
  const C=e.capacidad*p.util*1000, hg=p.piso*e.uPiso;
  const hv=Motor.hAire(e.infiltracion+e.higiene,Motor.volumenProyecto(p));
  const hfan=Motor.hAire(e.mecanica,Motor.volumenProyecto(p));
  const factor=p.climatizada/p.util;
  const seguir=[];
  let t=p.consignaFrio;
  const rc=DosNodos.parametros(Motor.volumenProyecto(p),C);
  let rcConv={ta:t,tm:t}, rcRad={ta:t,tm:t}, rcSensor={ta:t,tm:t};
  function hora(f,i,m,guardar) {
    const h=i%24, ext=f[0], terreno=c.terreno05mC[m];
    const sol=Solar.posicion(Math.floor(i/24)+1,h+.5,c);
    const fila=[f[0],f[4],f[5],f[6]];
    const solop=x=>Motor.solarOpaco(x.H,x.absortancia,solar(x.cara,sol,fila,p.albedo),x.hExterior);
    const opacoW=suma(op,solop);
    const solVidrio=suma(ventanas,x=>Motor.solarVidrio(x.area,Motor.fraccionSolar(x),x.factorSolar,x.sombra,solar(x.cara,sol,fila,p.albedo)));
    const ocup=p.personas*(p.perfiles.despiertos[h]*p.sensibleDespierto+p.perfiles.dormidos[h]*p.sensibleDormido);
    const eq=suma(e.equipos,x=>{
      const ps=p.perfiles[x.perfil];
      return x.calor*Motor.potenciaEquipo(x,ps[h],suma(ps,v=>v)*365||1);
    });
    const luz=suma(e.luces,x=>x.calor*p.perfiles[x.perfil][h]*x.cantidad*x.potencia*x.control);
    const interna=ocup+eq+luz;
    const Hv=hv+hfan*p.perfiles.ventilacionMecanica[h];
    const H=Henv+hg+Hv;
    const B=ext*(Henv+Hv)+terreno*hg+opacoW+solVidrio+interna;
    const activo=continuo||p.perfiles.climatizacion[h]===1;
    const ini=t;
    const paso=Motor.pasoTermico(t,B,H,C,1,activo?p.consignaCalor:-Infinity,activo?p.consignaFrio:Infinity);
    t=paso.t;
    function pasoHora(estado,radiante,peso=1) {
      let frio=0,calor=0,media=0,cierre=0;
      for (let j=0;j<12;j++) {
        estado=DosNodos.paso(estado,{H,B,radiante},rc,1/12,activo?p.consignaCalor:-Infinity,activo?p.consignaFrio:Infinity,peso);
        frio+=estado.frio; calor+=estado.calor; media+=estado.ta/12; cierre+=estado.cierre;
      }
      return {...estado,frio,calor,media,cierre};
    }
    rcConv=pasoHora(rcConv,0);
    rcRad=pasoHora(rcRad,.3*(ocup+eq)+.55*luz+solVidrio);
    rcSensor=pasoHora(rcSensor,0,rc.aire/C);
    if (guardar) {
      seguir.push({frio:paso.frio,calor:paso.calor,media:paso.media,t,ext,activo:Number(activo),consigna:p.consignaFrio,
        interna,opacoW,solVidrio,techoW:suma(op.filter(m=>m.pendiente!==90),x=>x.H*(ext-paso.media)+solop(x)),
        esteW:suma(op.filter(m=>m.id==="e"),x=>x.H*(ext-paso.media)+solop(x)),
        pisoW:hg*(terreno-paso.media),ventilacionW:Hv*(ext-paso.media),
        vidrioW:suma(ventanas,x=>x.H*(ext-paso.media)),cierre:(B-H*paso.media)/1000+paso.calor-paso.frio-C*(t-ini)/3_600_000,
        rc_frio:rcConv.frio,rc_calor:rcConv.calor,rc_media:rcConv.media,rc_masa:rcConv.tm,rc_cierre:rcConv.cierre,
        sensor_frio:rcSensor.frio,
        rad_frio:rcRad.frio,rad_calor:rcRad.calor,rad_media:rcRad.media,rad_masa:rcRad.tm,rad_cierre:rcRad.cierre});
    }
  }
  c.meses[11].forEach((f,j)=>hora(f,8760-c.meses[11].length+j,11,false));
  let i=0;
  c.meses.forEach((ps,m)=>{
    const a=i;
    for (const f of ps) hora(f,i++,m,true);
    for (const k of ["frio","calor"]) {
      if (plano||continuo||muros) continue;
      const calculado=suma(seguir.slice(a,i),r=>r[k])*factor;
      if (Math.abs(calculado-exacto.meses[m].memoria[k])>1e-7) throw new Error(`Regresión histórica: ${id}, ${k}, mes ${m+1}.`);
    }
  });
  return {seguir,factor,frioHistorico:exacto.anual.frio,calorHistorico:exacto.anual.calor};
}
const [accion,entrada,salida]=process.argv.slice(2);
if (accion==="parametros") process.stdout.write(JSON.stringify(parametrosCubierta()));
else if (accion==="historico") fs.writeFileSync(salida,JSON.stringify(historico(entrada)));
else if (accion==="banco") fs.writeFileSync(salida,JSON.stringify(calcular(JSON.parse(fs.readFileSync(entrada,"utf8")))));
else throw new Error("Uso: calcular.cjs parametros | historico ID SALIDA | banco ENTRADA SALIDA");
