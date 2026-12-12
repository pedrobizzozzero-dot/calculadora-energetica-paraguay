"use strict";
const fs=require("node:fs"), path=require("node:path");
const {Proyectos}=require("../tests/cargar.cjs");
for (const s of ["data/convencional","src/zonas","src/multizona","src/evaluacion","data/plantillas","casos/vivienda-urbana-luque/ambientes","src/fachadas"]) require("../"+s);
const dir=path.join(__dirname,"../documentacion/datos");
fs.mkdirSync(dir,{recursive:true});
const guardar=(nombre,x)=>fs.writeFileSync(path.join(dir,nombre),typeof x==="string"?x:JSON.stringify(x,null,2));
const d=Fachadas.ejemplo();
// Identificadores fijos únicamente en los archivos de revisión.
d.proyecto.id='vivienda80-05';
fs.writeFileSync(path.join(__dirname,"../casos/vivienda-80.json"),JSON.stringify(Proyectos.empaquetar(d)));
const filas=[["Escenario","Ambiente","Área útil (m²)","Área climatizada (m²)","Programación (h)","Marcha (h)","Fuera de consigna (h)","Demanda ideal (kWh)","Entrega (kWh)","Demanda no satisfecha por intervalo (kWh)","Electricidad (kWh)"]];
for(const [id,caso] of [["vivienda80",Proyectos.abrir(Proyectos.empaquetar(d)).estado],["luque-unica",Proyectos.nuevo()],["luque-zonas",LuqueAmbientes()]]){
 caso.proyecto.id=id+'-05';
 const c=Evaluacion.escenarios(caso),r=Evaluacion.calcular(caso,c);
 const {clima,biblioteca}=caso;
 guardar(id+"-entradas.json",{...c,biblioteca,estacion:clima.id,sha256:clima.sha256EPW});
 guardar(id+"-resultados.json",r);
 console.log(id,r.base.anual.total,r.propuesta.anual.total,r.ahorroPct);
 if(id!=="vivienda80")continue;
 guardar("perfiles.csv",Proyectos.csv([["Hora inicial","Vigilia","Sueño","Iluminación interior","Iluminación exterior","Cocción","Televisión","Refrigerador","Dormitorios","Ambiente integrado"],...Array.from({length:24},(_,h)=>[h,...["despiertos","dormidos","luzInterior","luzExterior","cocina","television","continuo"].map(k=>c.proyecto.perfiles[k][h]),...["d1","sala"].map(id=>Number(Zonas.activa(c.propuesta.climas.find(x=>x.ambiente===id),h,0)))])]));
 for(const k of ["base","propuesta"]){
   const zonas=r[k].zonas, nombre=k==="base"?"Convencional":"Propuesta";
   const datos=zonas.map(z=>[z.area,z.horasProgramadas?z.area:0,z.horasProgramadas,z.horasFuncionamiento,z.horasInsatisfechas,z.frioIdeal+z.calorIdeal,z.frio+z.calor,z.noSatisfecha,z.electricidad]);
   datos.forEach((x,i)=>filas.push([nombre,zonas[i].nombre,...x]));
   const totales=datos[0].map((_,i)=>datos.reduce((t,f)=>t+f[i],0));
   filas.push([nombre,"Vivienda (horas-zona)",...totales]);console.log(nombre,totales,datos.map(x=>x[7]));
 }
 guardar("servicio.csv",Proyectos.csv(filas));
 guardar("mensual.csv",Proyectos.memoriaCSV(r));
}
