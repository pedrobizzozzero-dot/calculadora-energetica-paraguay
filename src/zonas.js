"use strict";
globalThis.Zonas = (() => {
  const suma=(lista,f)=>lista.reduce((a,x)=>a+f(x),0);
  const tipos=["Dormitorio","Sala","Comedor","Cocina","Baño","Lavadero","Circulación","Otro"];
  const unidadesAire=[["ls","L/s"],["m3h","m³/h"],["ach","ren/h"]];
  const nuevaHabitacion=(id,nombre)=>({id,nombre,tipo:"Dormitorio",grupo:"",area:null,altura:null,
    planta:1,ocupantes:null,perfil:"residencial",piso:null});
  const nuevoClima=(id,zona,p)=>({id,zona,nombre:"Split",tecnologia:"Inverter",cantidad:1,
    capacidad:12000,unidad:"BTU/h",copFrio:3.6,copCalor:3.6,modo:"frio",inicio:21,horas:8,frioC:p.consignaFrio,calorC:p.consignaCalor});
  const nuevoAire=()=>({tipo:"directa",caudal:0,unidad:"ls",infiltracion:0,unidadInf:"ach",minimo:null});
  function numero(x,min,max,nombre) {
    if (!Number.isFinite(x)||x<min||x>max) throw new Error(nombre+" fuera de rango.");
    return x;
  }
  function ren(valor,unidad,volumen) {
    numero(valor,0,100000,"Caudal");
    numero(volumen,0.001,1000000,"Volumen");
    if (unidad==="ach") return valor;
    if (unidad==="m3h") return valor/volumen;
    if (unidad==="ls") return valor*3.6/volumen;
    throw new Error("Unidad de caudal desconocida.");
  }
  const capacidadW=(valor,unidad)=>unidad==="BTU/h"?valor*1000/3412.14163312794:valor*1000;
  const activa=(equipo,h)=>(h-equipo.inicio+24)%24<equipo.horas;
  const areaPiso=x=>x.piso ?? (x.planta===1?x.area:0);
  const volumen=(x,p)=>x.area*(x.altura??p.altura);
  const claveZona=x=>x.grupo?.trim() ? "grupo:"+x.grupo.trim() : x.id;
  function agrupar(p) {
    const grupos=new Map();
    for (const x of p.ambientes??[]) {
      const id=claveZona(x);
      if (!grupos.has(id)) grupos.set(id,{id,nombre:x.grupo?.trim()||x.nombre,ambientes:[]});
      grupos.get(id).ambientes.push(x);
    }
    return [...grupos.values()].map(g=>({...g,area:suma(g.ambientes,x=>x.area),volumen:suma(g.ambientes,x=>volumen(x,p))}));
  }
  function areas(p,e) {
    const recintos=p.ambientes??[];
    const atendidas=new Set((e.climas??[]).filter(x=>x.horas>0&&x.cantidad>0&&x.capacidad>0).map(x=>x.zona));
    return { util:suma(recintos,x=>x.area),volumen:suma(recintos,x=>volumen(x,p)),
      piso:suma(recintos,areaPiso),climatizada:suma(recintos,x=>atendidas.has(claveZona(x))?x.area:0) };
  }
  function aire(ingreso,vol,legado) {
    if (!ingreso||ingreso.tipo==="legado") return {higiene:legado.higiene,mecanica:legado.mecanica,infiltracion:legado.infiltracion};
    if (!["directa","mecanica"].includes(ingreso.tipo)) throw new Error("Elegí cómo se suministra el aire exterior.");
    const ach=ren(ingreso.caudal,ingreso.unidad,vol);
    return {higiene:ingreso.tipo==="directa"?ach:0,mecanica:ingreso.tipo==="mecanica"?ach:0,
      infiltracion:ren(ingreso.infiltracion,ingreso.unidadInf,vol)};
  }
  function validar(p,e,b) {
    if (!p.ambientes?.length||p.ambientes.length>30) throw new Error("Registrá entre 1 y 30 ambientes completos.");
    const ids=new Set();
    for (const x of p.ambientes) {
      if (!x.nombre?.trim()||!x.id||ids.has(x.id)) throw new Error("Cada ambiente requiere un nombre y una identidad única.");
      ids.add(x.id);
      numero(x.area,0.01,10000,x.nombre+" · superficie útil");
      numero(x.altura??p.altura,0.1,20,x.nombre+" · altura");
      numero(x.planta,1,p.niveles,x.nombre+" · nivel");
      if (!Number.isInteger(x.planta)) throw new Error(x.nombre+" requiere un nivel entero.");
      numero(areaPiso(x),0,x.area,x.nombre+" · piso sobre terreno");
      if (x.planta>1 && areaPiso(x)>0) throw new Error(x.nombre+" está sobre planta baja. Revisá el piso sobre terreno.");
      if (x.ocupantes!=null) numero(x.ocupantes,0,500,x.nombre+" · ocupantes");
      if (x.perfil!=="residencial"&&!Object.hasOwn(p.perfiles,x.perfil)) throw new Error(x.nombre+" requiere un perfil válido.");
    }
    for (const x of [...e.muros,...e.cubiertas]) if (!ids.has(x.ambiente)) throw new Error(x.nombre+" requiere un ambiente asignado.");
    for (const x of [...e.luces,...e.equipos,...(e.ventiladores??[])]) {
      if (x.ambiente&&!ids.has(x.ambiente)) throw new Error(x.nombre+" tiene un ambiente inexistente.");
    }
    const pares=new Set();
    for (const x of e.particiones??[]) {
      if (x.origen===x.destino||!ids.has(x.origen)||!ids.has(x.destino)) throw new Error("Elegí dos ambientes distintos para cada partición.");
      const clave=[x.origen,x.destino].sort().join("/")+"/"+String(x.nombre).trim().toLowerCase();
      if (pares.has(clave)) throw new Error("Partición duplicada: "+x.nombre);
      pares.add(clave);
      numero(x.area,0,10000,"Área de partición");
      numero(x.aireLs,0,1000,"Intercambio de aire interior");
      if (x.sistema) Motor.transmitancia(b.sistemas.find(s=>s.id===x.sistema),b.materiales);
      else numero(x.u,0,50,"Transmitancia de partición");
    }
    const zonas=new Set(agrupar(p).map(x=>x.id));
    const consignas=new Map();
    for (const x of e.climas??[]) {
      if (!zonas.has(x.zona)) throw new Error(x.nombre+" requiere una zona térmica existente.");
      if (!["BTU/h","kW"].includes(x.unidad)||!["frio","ambos"].includes(x.modo)) throw new Error("Unidad o modo HVAC desconocido.");
      numero(x.capacidad,0.01,x.unidad==="kW"?500:1700000,"Capacidad térmica");
      numero(x.cantidad,1,100,"Cantidad de equipos");
      if (!Number.isInteger(x.cantidad)) throw new Error("Cantidad de equipos debe ser entera.");
      numero(x.inicio,0,23,"Inicio del equipo");
      numero(x.horas,0,24,"Horas del equipo");
      if (![x.inicio,x.horas].every(Number.isInteger)) throw new Error("Usá horas enteras en los horarios HVAC.");
      numero(x.copFrio,0.01,20,"Eficiencia de frío");
      if (x.modo==="ambos") numero(x.copCalor,0.01,20,"Eficiencia de calor");
      numero(x.frioC,5,45,"Consigna de frío");
      numero(x.calorC,5,x.frioC,"Consigna de calor");
      const previa=consignas.get(x.zona);
      if (previa && (x.frioC!==previa.frioC||x.calorC!==previa.calorC)) throw new Error("Usá consignas iguales para los equipos de una misma zona.");
      consignas.set(x.zona,x);
    }
    const asignados=new Set();
    for (const air of e.aireAmbientes??[]) {
      if (!ids.has(air.ambiente)||asignados.has(air.ambiente)) throw new Error("Asigná como máximo una ficha de aire exterior por ambiente existente.");
      asignados.add(air.ambiente);
      aire(air,volumen(p.ambientes.find(x=>x.id===air.ambiente),p),e);
    }
  }
  return {tipos,unidadesAire,nuevaHabitacion,nuevoClima,nuevoAire,ren,capacidadW,activa,volumen,areaPiso,claveZona,agrupar,areas,aire,validar};
})();
