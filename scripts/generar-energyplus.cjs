"use strict";
const fs = require("node:fs");
const path = require("node:path");
const datos = require("../tests/cargar.cjs");
const { Motor, Proyectos, ejecutar } = datos;
const estado = Proyectos.nuevo();
const p = estado.proyecto;
const c = estado.clima;
const ruta = process.argv[2] ?? path.join(__dirname, "../casos/vivienda-urbana-luque/energyplus");
fs.mkdirSync(ruta, {recursive:true});

function idf(e, biblioteca, titulo) {
  const bloques = ["! Modelo U reconstruido. Calculadora Energética Paraguay v0.1."];
  const add = (tipo, ...campos) => bloques.push(tipo + ",\n  " + campos.join(",\n  ") + ";");
  const esc = numero => +numero.toFixed(8);
  const x = p.piso / 7.5, y = 7.5, z = p.altura;
  const puntos = {
    n: [[x,y,z],[x,y,0],[0,y,0],[0,y,z]],
    e: [[x,0,z],[x,0,0],[x,y,0],[x,y,z]],
    s: [[0,0,z],[0,0,0],[x,0,0],[x,0,z]],
    o: [[0,y,z],[0,y,0],[0,0,0],[0,0,z]],
  };
  // El test usa un volumen ortogonal cerrado y un techo horizontal equivalente.
  // Se conserva la conductancia U·A de los faldones sin reproducir su incidencia.
  const volumen = Motor.volumenProyecto(p);
  add("Version", "25.1");
  add("Timestep", 4);
  add("SimulationControl","No","No","No","No","Yes");
  add("Building",titulo,p.rotacion,"Suburbs",0.04,0.4,"FullExterior",25,6);
  add("RunPeriod","Año típico",1,1,"",12,31,"","Sunday","No","No","No","Yes","Yes");
  add("Site:Location","Pettirossi",c.latitud,c.longitud,c.utc,c.elevacionM);
  add("Site:GroundTemperature:BuildingSurface",...c.terreno05mC);
  add("Site:GroundReflectance",...Array(12).fill(p.albedo));
  add("GlobalGeometryRules","UpperLeftCorner","Counterclockwise","World");
  add("Zone","Casa",0,0,0,0,1,1,z,volumen,p.piso);
  add("ScheduleTypeLimits","Fraccion",0,1,"Continuous","Dimensionless");
  add("ScheduleTypeLimits","Temperatura",-100,100,"Continuous","Temperature");
  add("ScheduleTypeLimits","Actividad",0,1000,"Continuous","ActivityLevel");
  add("ScheduleTypeLimits","Mando",0,4,"Discrete");
  const constSchedule = (nombre,tipo,valor) => add("Schedule:Constant",nombre,tipo,valor);
  const schedule = (nombre,fila) => add("Schedule:Compact",nombre,"Fraccion","Through: 12/31","For: AllDays",
    ...fila.flatMap((v,i)=>[`Until: ${String(i+1).padStart(2,"0")}:00`,v]));
  Object.entries(p.perfiles).forEach(([nombre,fila]) => schedule(nombre,fila));
  constSchedule("Siempre","Fraccion",1);
  constSchedule("Consigna calor","Temperatura",p.consignaCalor);
  constSchedule("Consigna frio","Temperatura",p.consignaFrio);
  constSchedule("Mando dual","Mando",4);
  constSchedule("Actividad despierto","Actividad",p.sensibleDespierto);
  constSchedule("Actividad dormido","Actividad",p.sensibleDormido);
  add("ZoneControl:Thermostat","Control casa","Casa","Mando dual","ThermostatSetpoint:DualSetpoint","Consignas");
  add("ThermostatSetpoint:DualSetpoint","Consignas","Consigna calor","Consigna frio");
  add("ZoneHVAC:EquipmentConnections","Casa","Lista casa","Impulsion","","Aire casa","Retorno");
  add("ZoneHVAC:EquipmentList","Lista casa","SequentialLoad","ZoneHVAC:IdealLoadsAirSystem","Ideal",1,1);
  add("ZoneHVAC:IdealLoadsAirSystem","Ideal","climatizacion","Impulsion","","",50,13,0.015,0.009,
    "NoLimit","","","NoLimit","","","","","None","","None");
  const pared = (nombre,u,alpha,epsilon) => {
    add("Material:NoMass","R "+nombre,"MediumRough",esc(Math.max(0.03,1/u-0.17)),epsilon,alpha,alpha);
    add("Construction",nombre,"R "+nombre);
  };
  const superficie = (nombre,tipo,construccion,vertices,ext) => add("BuildingSurface:Detailed",nombre,tipo,
    construccion,"Casa","",ext ? "Outdoors" : "Ground","",ext ? "SunExposed" : "NoSun",
    ext ? "WindExposed" : "NoWind","",vertices.length,...vertices.flat().map(esc));
  const u = id => Motor.transmitancia(biblioteca.sistemas.find(s=>s.id===id),biblioteca.materiales);
  for (const m of e.muros) {
    pared("Muro "+m.id,u(m.sistema),m.absortancia,m.emisividad);
    superficie("Muro "+m.id,"Wall","Muro "+m.id,puntos[m.id],true);
  }
  const uTecho = e.cubiertas.reduce((s,a)=>s+u(a.sistema)*a.area,0)/p.piso;
  pared("Techo",uTecho,e.cubiertas[0].absortancia,e.cubiertas[0].emisividad);
  superficie("Cubierta","Roof","Techo",[[0,y,z],[0,0,z],[x,0,z],[x,y,z]],true);
  pared("Suelo",e.uPiso,0.6,0.9);
  superficie("Piso","Floor","Suelo",[[0,0,0],[0,y,0],[x,y,0],[x,0,0]],false);
  add("Material","Masa material","MediumRough",0.10,1.4,2300,900,0.9,0.6,0.6);
  add("Construction","Masa interna","Masa material");
  add("InternalMass","Masa agregada","Masa interna","Casa","",esc(e.capacidad*p.util*1000/(0.1*2300*900)));
  e.muros.forEach(m => {
    const aberturas = e.aberturas.filter(a=>a.muro===m.id);
    const [a,b,fin] = puntos[m.id];
    const largo = Math.hypot(fin[0]-b[0],fin[1]-b[1]);
    const v = (dist, altura) => [a[0]+(fin[0]-a[0])*dist/largo,
      a[1]+(fin[1]-a[1])*dist/largo,altura];
    const colocar = (a,i) => {
      const nombre = "Abertura "+m.id+" "+(i+1);
      const esVentana = a.tipo === "ventana";
      const alto = esVentana ? 1.1 : 2.05;
      const ancho = a.area/alto;
      const centro = largo * (i+1)/(aberturas.length+1);
      const ini = centro-ancho/2, end = centro+ancho/2;
      const abajo = esVentana ? 0.9 : 0.03;
      if (esVentana) {
        add("WindowMaterial:SimpleGlazingSystem","Vidrio "+nombre,a.u,
          esc(a.fraccionVidrio*a.factorSolar*a.sombra),0.6);
        add("Construction",nombre,"Vidrio "+nombre);
      } else pared(nombre,a.u,0.5,0.9);
      add("FenestrationSurface:Detailed",nombre,esVentana ? "Window" : "Door",nombre,"Muro "+m.id,
        "","","",1,4,...[v(ini,abajo+alto),v(ini,abajo),v(end,abajo),v(end,abajo+alto)].flat().map(esc));
    };
    aberturas.forEach(colocar);
  });
  [["despiertos","despierto"],["dormidos","dormido"]].forEach(([perfil,nombre]) => add("People",nombre,
    "Casa",perfil,"People",p.personas,"","",0.3,1,"Actividad "+nombre));
  e.luces.forEach((l,i) => {
    if (l.calor > 0) add("Lights","Luz "+i,"Casa",l.perfil,"LightingLevel",
      l.cantidad*l.potencia*l.control,"","",0,0.32*l.calor,0.23*l.calor,0,"Interior");
    else add("Exterior:Lights","Luz exterior "+i,l.perfil,l.cantidad*l.potencia*l.control,"ScheduleNameOnly","Exterior");
  });
  e.equipos.forEach((e,i) => {
    const h = p.perfiles[e.perfil].reduce((a,b)=>a+b,0)*365;
    add("ElectricEquipment","Equipo "+i,"Casa",e.perfil,"EquipmentLevel",
      esc(Motor.potenciaEquipo(e,1,h)),"","",0,0.3*e.calor,1-e.calor,"Equipamiento");
  });
  add("ZoneInfiltration:DesignFlowRate","Infiltracion","Casa","Siempre","AirChanges/Hour",
    "","","",e.infiltracion,1,0,0,0);
  add("ZoneInfiltration:DesignFlowRate","Ventilacion higienica equivalente","Casa","Siempre","AirChanges/Hour",
    "","","",e.higiene,1,0,0,0);
  for (const variable of ["Zone Ideal Loads Zone Sensible Cooling Energy",
    "Zone Ideal Loads Zone Sensible Heating Energy","Zone Mean Air Temperature",
    "Zone Lights Electricity Energy","Exterior Lights Electricity Energy","Zone Electric Equipment Electricity Energy"]) {
    add("Output:Variable","*",variable,"Monthly");
  }
  add("Output:SQLite","Simple");
  return bloques.join("\n\n")+"\n";
}

const sensibilidad = [
  ["propuesta-eps-cubierta-100mm", d => {d.biblioteca.sistemas.find(s=>s.id==="techo-eps").capas[0].espesor=0.1;}],
  ["propuesta-vidrio-factor-060", d => {d.propuesta.aberturas.filter(a=>a.tipo==="ventana").forEach(a=>a.factorSolar=0.6);}],
];
const cases = [["base",estado,"base"],["propuesta",estado,"propuesta"],
  ...sensibilidad.map(([nombre, editar]) => {
    const copia = Proyectos.nuevo();
    editar(copia);
    return [nombre,copia,"propuesta"];
  })];
const controles = {};
for (const [nombre,d,k] of cases) {
  fs.writeFileSync(path.join(ruta,nombre+".idf"),idf(d[k],d.biblioteca,nombre));
  const resumen = ejecutar(d)[k];
  controles[nombre] = {
    meses: resumen.meses, anual: resumen.anual,
    copFrio: Motor.rendimiento(d[k].modoFrio,d[k].eficienciaFrio),
    copCalor: Motor.rendimiento(d[k].modoCalor,d[k].eficienciaCalor),
    fraccion: p.climatizada/p.util,
  };
}
if (process.argv[3]) fs.writeFileSync(process.argv[3],JSON.stringify(controles));
