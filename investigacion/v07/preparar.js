// Generado por recursos.py desde src/multizona.js. No editar.
globalThis.preparar07=(()=>{
  const suma=(a,f)=>a.reduce((s,x)=>s+f(x),0);
  function preparar(p,e,b,geo) {
    const porId=new Map();
    const grupos=Zonas.agrupar(p);
    grupos.forEach((g,i)=>g.ambientes.forEach(a=>porId.set(a.id,i)));
    const u=Object.fromEntries(b.sistemas.map(s=>[s.id,Motor.transmitancia(s,b.materiales)]));
    const enlaces=grupos.map(()=>[]);
    for (const x of Zonas.contactos(p,e)) {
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
      const equipos=(e.climas??[]).filter(x=>Zonas.instalado(x)&&Zonas.zonaEquipo(p,x)===g.id);
      const capacidad=suma(equipos,x=>Zonas.capacidadW(x.capacidad,x.unidad)*x.cantidad);
      const turnos=Array.from({length:168},(_,i)=>{
        const activos=equipos.filter(x=>Zonas.activa(x,i%24,Math.floor(i/24)));
        const potencia=x=>Zonas.capacidadW(x.capacidad,x.unidad)*x.cantidad;
        const frioW=suma(activos,potencia);
        const calefactores=activos.filter(x=>x.modo==="ambos");
        const calorW=suma(calefactores,potencia);
        return {frioW,calorW,frioC:activos[0]?.frioC??Infinity,calorC:calefactores[0]?.calorC??-Infinity,
          divisorFrio:frioW?suma(activos,x=>potencia(x)/Zonas.copFrio(x))/frioW:0,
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
        return {iluminacion,fuentes,rad:.6*luz+.3*(interno+ocupantes+fan),ganancias:luz+interno+ocupantes+fan,
          ventiladores:fan+e.ventiladorW*ventilacion*proporcionMecanica,Hvent};
      });
      return {...g,C:e.capacidad*g.area*1000,capacidad,equipos:suma(equipos,x=>x.cantidad),op,vidrio,turnos,cargas,
        Henv:suma(op,x=>x.H)+suma(vidrio,x=>x.H)+e.puentesWK*g.area/p.util,
        Hsuelo:e.uPiso*suma(areas,Zonas.areaPiso), t:p.consignaFrio,tIdeal:p.consignaFrio};
    });
    return {nodos,enlaces};
  }

return preparar;})();
