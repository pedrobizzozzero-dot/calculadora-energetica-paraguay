"use strict";
globalThis.Multizona = (() => {
  const version="experimental-0.3.0";
  const suma=(a,f)=>a.reduce((t,x)=>t+f(x),0);
  const limitar=(x,min,max)=>Math.min(max,Math.max(min,x));
  const estadistica=()=>({frio:0,calor:0,electricidad:0,picoFrioW:0,picoCalorW:0,
    horasInsatisfechas:0,desviacionMaxC:0,intercambio:0});

  // M01–M03. Euler implícito: ecuaciones acopladas a temperatura de fin de paso.
  // La proyección local resuelve el termostato limitado como parte del balance.
  function paso(datos,enlaces,segundos) {
    const temperatura=datos.map(z=>z.t);
    const diagonal=datos.map((z,i)=>z.C/segundos+z.H+suma(enlaces[i],x=>x.H));
    const rhs=datos.map(z=>z.C/segundos*z.t+z.B);

    const libre=i=>(rhs[i]+suma(enlaces[i],l=>l.H*temperatura[l.j]))/diagonal[i];
    function termino(i) {
      const t=libre(i);
      const z=datos[i];
      return t>z.frioC?Math.max(z.frioC,t-z.frioW/diagonal[i]):
        t<z.calorC?Math.min(z.calorC,t+z.calorW/diagonal[i]):t;
    }
    let converge=false;
    for (let vuelta=0;vuelta<1000;vuelta++) {
      let diferencia=0;
      for (let i=0;i<datos.length;i++) {
        const ajustada=termino(i);
        diferencia=Math.max(diferencia,Math.abs(temperatura[i]-ajustada));
        temperatura[i]=ajustada;
      }
      if (diferencia<1e-10) {converge=true;break;}
    }
    if (!converge) throw new Error("El balance por zonas no convergió. Revisá superficies, masa y caudales.");
    return datos.map((z,i)=>{
      const t=temperatura[i];
      const sinHVAC=libre(i);
      const ideal=diagonal[i]*(limitar(sinHVAC,z.calorC,z.frioC)-sinHVAC);
      const W=limitar(ideal,-z.frioW,z.calorW);
      const intercambio=suma(enlaces[i],l=>l.H*(temperatura[l.j]-t));
      return {t,W,ideal,intercambio,desviacion:Math.max(0,t-z.frioC,z.calorC-t),
        residuo:z.C*(t-z.t)/segundos-(z.B-z.H*t+W+intercambio)};
    });
  }

  function preparar(p,e,b,geo) {
    const porId=new Map();
    const grupos=Zonas.agrupar(p);
    grupos.forEach((g,i)=>g.ambientes.forEach(a=>porId.set(a.id,i)));
    const u=Object.fromEntries(b.sistemas.map(s=>[s.id,Motor.transmitancia(s,b.materiales)]));
    const enlaces=grupos.map(()=>[]);
    for (const x of e.particiones??[]) {
      const i=porId.get(x.origen), j=porId.get(x.destino);
      if (i===j) continue;
      const H=(x.sistema?u[x.sistema]:x.u)*x.area+Unidades.kgAireM3*Unidades.cpAireJkgK*x.aireLs/1000;
      enlaces[i].push({j,H});
      enlaces[j].push({j:i,H});
    }
    const opacos=[...e.muros.map((m,i)=>({...m,area:geo[i].neto,pendiente:90})),...e.cubiertas];
    const muros=new Map(e.muros.map(m=>[m.id,m]));
    const airePorAmbiente=new Map(p.ambientes.map(x=>{
      const ficha=e.aireAmbientes?.find(a=>a.ambiente===x.id);
      const V=Zonas.volumen(x,p);
      const tasa=Zonas.aire(ficha,V,e);
      return [x.id,{natural:Motor.hAire(tasa.higiene+tasa.infiltracion,V),mecanica:Motor.hAire(tasa.mecanica,V)}];
    }));
    const mecanicaTotal=suma([...airePorAmbiente.values()],a=>a.mecanica);
    const presentes=suma(p.ambientes,x=>x.ocupantes??0);
    const areaSinOcupacion=suma(p.ambientes,x=>x.ocupantes==null?x.area:0);
    const zonaDe=(x,i)=>porId.get(x.ambiente)===i;
    const zonaFactor=(x,i,g)=>x.ambiente ? Number(zonaDe(x,i)) : g.area/p.util;
    const nodos=grupos.map((g,i)=>{
      const areas=g.ambientes;
      const aire=areas.map(x=>airePorAmbiente.get(x.id));
      const proporcionMecanica=mecanicaTotal?suma(aire,x=>x.mecanica)/mecanicaTotal:0;
      const op=opacos.filter(x=>zonaDe(x,i)).map(x=>({...x,H:u[x.sistema]*x.area,cara:Solar.normal(x.azimut+p.rotacion,x.pendiente)}));
      const vidrio=e.aberturas.filter(x=>zonaDe(muros.get(x.muro),i)).map(x=>({...x,H:x.area*x.u,cara:Solar.normal(muros.get(x.muro).azimut+p.rotacion,90)}));
      const equipos=(e.climas??[]).filter(x=>x.zona===g.id);
      const capacidad=suma(equipos,x=>Zonas.capacidadW(x.capacidad,x.unidad)*x.cantidad);
      const turnos=Array.from({length:24},(_,h)=>{
        const activos=equipos.filter(x=>Zonas.activa(x,h));
        const potencia=x=>Zonas.capacidadW(x.capacidad,x.unidad)*x.cantidad;
        const frioW=suma(activos,potencia);
        const calefactores=activos.filter(x=>x.modo==="ambos");
        const calorW=suma(calefactores,potencia);
        return {frioW,calorW,frioC:activos[0]?.frioC??Infinity,calorC:calefactores[0]?.calorC??-Infinity,
          divisorFrio:frioW?suma(activos,x=>potencia(x)/x.copFrio)/frioW:0,
          divisorCalor:calorW?suma(calefactores,x=>potencia(x)/x.copCalor)/calorW:0};
      });
      const cargas=Array.from({length:24},(_,h)=>{
        const iluminacion=suma(e.luces,x=>x.cantidad*x.potencia*x.control*p.perfiles[x.perfil][h]*zonaFactor(x,i,g));
        const luz=suma(e.luces,x=>x.cantidad*x.potencia*x.control*p.perfiles[x.perfil][h]*zonaFactor(x,i,g)*x.calor);
        const fuentes=Object.fromEntries(Motor.flex.map(k=>[k,0]));
        let interno=0;
        for (const x of e.equipos) {
          const perfil=p.perfiles[x.perfil];
          const W=Motor.potenciaEquipo(x,perfil[h],365*suma(perfil,y=>y)||1)*zonaFactor(x,i,g);
          fuentes[x.fuenteEnergia]+=W;
          interno+=W*x.calor;
        }
        const ocupantes=suma(areas,x=>{
          const personas=x.ocupantes??(Math.max(0,p.personas-presentes)*x.area/(areaSinOcupacion||1));
          const actividad=x.perfil==="residencial" ?
            p.perfiles.despiertos[h]*p.sensibleDespierto+p.perfiles.dormidos[h]*p.sensibleDormido :
            p.perfiles[x.perfil][h]*p.sensibleDespierto;
          return personas*actividad;
        });
        const fan=suma(e.ventiladores??[],x=>x.cantidad*x.potencia*p.perfiles[x.perfil][h]*zonaFactor(x,i,g));
        const ventilacion=p.perfiles.ventilacionMecanica[h];
        const Hvent=suma(aire,x=>x.natural+x.mecanica*ventilacion);
        return {iluminacion,fuentes,ganancias:luz+interno+ocupantes+fan,
          ventiladores:fan+e.ventiladorW*ventilacion*proporcionMecanica,Hvent};
      });
      return {...g,C:e.capacidad*g.area*1000,capacidad,equipos:suma(equipos,x=>x.cantidad),op,vidrio,turnos,cargas,
        Henv:suma(op,x=>x.H)+suma(vidrio,x=>x.H)+e.puentesWK*g.area/p.util,
        Hsuelo:e.uPiso*suma(areas,Zonas.areaPiso), t:p.consignaFrio,estadistica:estadistica()};
    });
    return {nodos,enlaces};
  }

  function simular(p,e,b,c,pasos=4) {
    if (!Number.isInteger(pasos)||pasos<1||pasos>60) throw new Error("Paso horario inválido.");
    const geo=Motor.validarEscenario(e,p,b);
    Zonas.validar(p,e,b);
    const {nodos,enlaces}=preparar(p,e,b,geo);
    const segundos=3600/pasos;
    let residuoMaxW=0;
    function hora(fila,i,h,acum) {
      const [exterior,,,,ghi,dni,dhi]=fila;
      const terreno=c.terreno05mC[i.mes];
      const sol=Solar.posicion(Math.floor(i.anual/24)+1,h+0.5,c);
      const incidente=x=>Solar.incidente(sol,x.cara,ghi,dni,dhi,p.albedo);
      const datos=nodos.map(g=>{
        const op=suma(g.op,x=>Motor.solarOpaco(x.H,x.absortancia,incidente(x),x.hExterior)*Motor.factorCubierta(x));
        const vid=suma(g.vidrio,x=>Motor.solarVidrio(x.area,Motor.fraccionSolar(x),x.factorSolar,x.sombra,incidente(x)));
        const carga=g.cargas[h];
        const H=g.Henv+carga.Hvent+g.Hsuelo;
        const B=(g.Henv+carga.Hvent)*exterior+g.Hsuelo*terreno+op+vid+carga.ganancias;
        return {...g.turnos[h],t:g.t,H,C:g.C,B,op,vid,carga};
      });
      for (let sub=0;sub<pasos;sub++) {
        const nuevos=paso(datos,enlaces,segundos);
        nuevos.forEach((r,j)=>{
          const g=nodos[j],d=datos[j];
          datos[j].t=r.t;
          g.t=r.t;
          if (!acum) return;
          const kwh=W=>W/(1000*pasos);
          const frío=kwh(Math.max(0,-r.W)), calor=kwh(Math.max(0,r.W));
          const fríoEl=frío*d.divisorFrio, calorEl=calor*d.divisorCalor;
          const consumo=acum.consumo, m=acum.memoria, a=g.estadistica;
          a.frio+=frío; a.calor+=calor; a.electricidad+=fríoEl+calorEl;
          a.picoFrioW=Math.max(a.picoFrioW,-r.ideal); a.picoCalorW=Math.max(a.picoCalorW,r.ideal);
          if (r.desviacion>0.1) a.horasInsatisfechas+=1/pasos;
          a.desviacionMaxC=Math.max(a.desviacionMaxC,r.desviacion);
          a.intercambio+=kwh(r.intercambio);
          residuoMaxW=Math.max(residuoMaxW,Math.abs(r.residuo));
          consumo.refrigeracion+=fríoEl; consumo.calefaccion+=calorEl;
          acum.fuentes.electricidad+=fríoEl+calorEl;
          m.frio+=frío; m.calor+=calor; m.solarVidrio+=kwh(d.vid); m.solarOpaco+=kwh(d.op);
          m.internas+=kwh(d.carga.ganancias); m.transmision+=kwh(g.Henv*(exterior-r.t));
          m.aire+=kwh(d.carga.Hvent*(exterior-r.t)); m.suelo+=kwh(g.Hsuelo*(terreno-r.t));
          m.interiorC+=r.t*g.area/p.util/pasos;
        });
      }
      if (!acum) return;
      for (const {carga} of datos) {
        acum.consumo.iluminacion+=carga.iluminacion/1000;
        acum.consumo.ventiladores+=carga.ventiladores/1000;
        acum.fuentes.electricidad+=(carga.iluminacion+carga.ventiladores)/1000;
        for (const k of Motor.flex) {
          acum.consumo.equipos+=carga.fuentes[k]/1000;
          acum.fuentes[k]+=carga.fuentes[k]/1000;
        }
      }
      acum.memoria.exteriorC+=exterior;
    }
    const ultimo=c.meses[11];
    ultimo.forEach((f,j)=>hora(f,{mes:11,anual:8760-ultimo.length+j},j%24));
    let anual=0;
    const meses=c.meses.map((filas,mes)=>{
      const m=Motor.mesVacio(mes+1,filas.length);
      filas.forEach((f,j)=>hora(f,{mes,anual:anual++},j%24,m));
      const agua=Motor.aguaCaliente(e.acs,e.acs.usuarios??p.personas,filas.length/24);
      m.consumo.acs=agua.final;
      m.fuentes[e.acs.energia]+=agua.final;
      m.memoria.acsUtil=agua.util;
      m.memoria.interiorC/=filas.length;
      m.memoria.exteriorC/=filas.length;
      m.total=suma(Object.values(m.consumo),x=>x);
      return m;
    });
    const zonas=nodos.map(g=>({nombre:g.nombre,id:g.id,area:g.area,capacidadW:g.capacidad,
      equipos:g.equipos,ambientes:g.ambientes.map(a=>a.nombre),...g.estadistica}));
    return {meses,anual:Motor.consolidar(meses,p.construida),geometria:geo,zonas,residuoMaxW,
      h:{envolvente:suma(nodos,g=>g.Henv),suelo:suma(nodos,g=>g.Hsuelo)},
      capacidadJk:suma(nodos,g=>g.C),fraccionClimatizada:Zonas.areas(p,e).climatizada/p.util};
  }

  function comparar(p,a,z,b,c) {
    Motor.validarProyecto(p);
    Motor.validarBiblioteca(b);
    Motor.validarClima(c);
    const base=simular(p,a,b,c), propuesta=simular(p,z,b,c);
    const r=Motor.compararResultados(p,base,propuesta,c,true);
    r.version=version;
    if (!a.muros.length&&!a.cubiertas.length&&p.piso===0) r.alertas.push("La base se configuró como recinto aislado del exterior.");
    const sa=Zonas.areas(p,a), sz=Zonas.areas(p,z);
    if (sa.climatizada!==sz.climatizada) r.alertas.push("La superficie climatizada difiere entre escenarios.");
    if ([base,propuesta].some(x=>x.zonas.some(y=>y.horasInsatisfechas>0))) {
      r.alertas.push("Hay horas con demanda sensible no satisfecha. Compará el servicio térmico antes de interpretar el ahorro.");
    }
    return r;
  }
  return {version,paso,simular,comparar};
})();
