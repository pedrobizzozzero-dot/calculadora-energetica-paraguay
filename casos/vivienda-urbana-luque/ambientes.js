"use strict";
// Reconstrucción de ensayo. El caso original y sus entradas permanecen separados.
globalThis.LuqueAmbientes = () => {
  const d=Proyectos.duplicar(Proyectos.nuevo());
  const p=d.proyecto;
  p.nombre="Modelo U · reconstrucción por ambientes";
  p.modoTermico="ambientes";
  p.ambientes=[
    {...Zonas.nuevaHabitacion("d1","Dormitorio 1"),area:10,ocupantes:2},
    {...Zonas.nuevaHabitacion("d2","Dormitorio 2"),area:9,ocupantes:1},
    {...Zonas.nuevaHabitacion("sala","Estar y cocina"),tipo:"Sala",area:20,ocupantes:1},
    {...Zonas.nuevaHabitacion("bano","Baño y circulación"),tipo:"Baño",area:6,ocupantes:0},
  ];
  p.perfiles.noche=Array.from({length:24},(_,h)=>Number(h>=21||h<7));
  const asignacion={n:["d1","bano","sala"],s:["d2","sala","sala"],e:["sala"],o:[]};
  const partes={n:[["d1",0.4],["bano",0.2],["sala",0.4]],s:[["d2",0.4],["sala",0.6]],
    e:[["d1",0.3],["sala",0.7]],o:[["d2",0.45],["sala",0.55]]};
  for (const e of [d.base,d.propuesta]) {
    const indice=new Map();
    e.aberturas.forEach(a=>{
      const i=indice.get(a.muro)??0;
      const ambiente=asignacion[a.muro][i];
      indice.set(a.muro,i+1);
      a.muro=a.muro+"-"+ambiente;
    });
    e.muros=e.muros.flatMap(x=>partes[x.id].map(([ambiente,f])=>({...x,id:x.id+"-"+ambiente,
      nombre:x.nombre+" · "+p.ambientes.find(a=>a.id===ambiente).nombre,ambiente,area:x.area*f})));
    e.cubiertas=e.cubiertas.flatMap(x=>p.ambientes.map(a=>({...x,ambiente:a.id,nombre:x.nombre+" · "+a.nombre,area:x.area*a.area/p.util})));
    e.particiones=[
      {nombre:"Dormitorio 1 / estar",origen:"d1",destino:"sala",area:8,sistema:"",u:2,aireLs:0},
      {nombre:"Dormitorio 2 / estar",origen:"d2",destino:"sala",area:8,sistema:"",u:2,aireLs:0},
      {nombre:"Baño / estar",origen:"bano",destino:"sala",area:6,sistema:"",u:2,aireLs:0},
    ];
    e.climas=["d1","d2","sala"].map((id,i)=>({...Zonas.nuevoClima("split-"+id,id,p),modo:"ambos",
      nombre:"Split "+id,tecnologia:e===d.base?"Convencional":"Inverter",capacidad:i===2?12000:9000,
      horas:i===2?5:10,inicio:i===2?17:21,copFrio:e.eficienciaFrio,copCalor:e.eficienciaCalor}));
    e.equipos.forEach(x=>{x.ambiente="sala";});
    e.aireAmbientes=[];
  }
  return d;
};
