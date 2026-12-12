"use strict";
globalThis.Fachadas=(()=>{
  const rumbos=["Norte","Este","Sur","Oeste"];
  const total=xs=>xs.reduce((t,x)=>t+x.area,0);
  function resumen(e,muros=e.muros){
    const ids=new Set(muros.map(m=>m.id));
    const huecos=e.aberturas.filter(x=>ids.has(x.muro));
    const bruto=total(muros), ventanas=total(huecos.filter(x=>x.tipo==="ventana")), puertas=total(huecos)-ventanas;
    return {bruto,ventanas,puertas,neto:bruto-ventanas-puertas,wwr:bruto?100*ventanas/bruto:null};
  }
  function ficha(e,b,tipo){
    const lista=(b.aberturas??FichasAberturas).filter(f=>f.tipo===tipo);
    const f=lista[e.patron?.[tipo]??0]??lista[0]??FichasAberturas.find(x=>x.tipo===tipo);
    const {u,factorSolar,fraccionVidrio,alcanceSolar}=f;
    return {tipo,u,factorSolar,fraccionVidrio,alcanceSolar,marco:"",sombra:1,proteccion:"Sin protección",sistemaAbertura:"",
      vidrio:"personalizado",clasePuerta:fraccionVidrio>0?"parcial":"opaca"};
  }
  function tramos(e,id,az,tipo){
    const ms=e.muros.filter(m=>m.ambiente===id && m.azimut===az);
    return tipo==="muro"?ms:e.aberturas.filter(x=>x.tipo===tipo&&ms.some(m=>m.id===x.muro));
  }
  function asignar(e,b,a,az,tipo,area,id){
    if(!Number.isFinite(area)||area<0) throw Error("Ingresar una superficie positiva o cero.");
    const ms=tramos(e,a.id,az,"muro"), xs=tramos(e,a.id,az,tipo);
    if(xs.length>1 || (!xs.length&&ms.length>1)) throw Error("Hay varios tramos. Distribuir las áreas en el detalle.");
    const nombre=a.nombre+" · "+(rumbos[az/90]??az+"°");
    const muro=tipo==="muro"?xs[0]:ms.find(m=>m.id===xs[0]?.muro)??ms[0];
    const huecos=e.aberturas.filter(x=>muro && x.muro===muro.id);
    if(tipo==="muro"){
      if(total(huecos)>area+1e-8||(!area&&huecos.length)) throw Error("Reducir o quitar primero las aberturas de esa fachada.");
    }else if(area && (!muro||area+total(huecos.filter(x=>x!==xs[0]))>muro.area+1e-8)){
      throw Error("Cargar primero un muro con área suficiente para todas sus aberturas.");
    }
    const lista=tipo==="muro"?e.muros:e.aberturas;
    if(xs.length){
      if(area) xs[0].area=area;
      else lista.splice(lista.indexOf(xs[0]),1);
    }else if(area){
      if(tipo==="muro") lista.push({id,nombre,ambiente:a.id,azimut:az,area,sistema:e.patron.muro,hExterior:20,emisividad:0.9,absortancia:0.3});
      else lista.push({...ficha(e,b,tipo),muro:muro.id,nombre:tipo+" · "+nombre,area});
    }
  }
  function techo(a,e){
    return {ambiente:a.id,nombre:"Losa · "+a.nombre,area:a.area,sistema:e.patron.cubierta,pendiente:0,azimut:0,
      tipoCubierta:"Plana",proyeccion:null,cielorraso:"No",entretecho:"",factorEntretecho:null,absortancia:0.3,hExterior:20,emisividad:0.9};
  }
  function ejemplo(){
    const d=LuqueAmbientes(), p=d.proyecto, e=d.propuesta;
    Object.assign(p,{nombre:"Vivienda didáctica de 80 m²",ubicacion:"Luque, Paraguay",climaUbicacion:"Luque, Paraguay",tipologia:"Vivienda unifamiliar",
      construida:80,util:80,piso:80,altura:2.7,climatizada:64,modoParticiones:"estandar",baseAutomatica:true,inversion:0,mantenimiento:0});
    p.ambientes=[["d1","Dormitorio principal",16,"Dormitorio",2],["bath","Baño en suite",4,"Baño",0],["d2","Dormitorio secundario",16,"Dormitorio",2],
      ["sala","Cocina, sala, estar y comedor",32,"Sala",0],["lav","Lavadero",12,"Lavadero",0]].map(([id,nombre,area,tipo,ocupantes])=>({...Zonas.nuevaHabitacion(id,nombre),area,tipo,ocupantes}));
    Object.assign(e,{muros:[],aberturas:[],particiones:[],patron:{muro:"muro-eps",cubierta:"techo-eps",ventana:0,puerta:0}});
    e.cubiertas=p.ambientes.map(a=>techo(a,e));
    for(const [i,az,l,v,h=0] of [[0,0,4,2],[0,270,4,1],[1,0,2,.4],[2,270,4,0],[2,180,4,1.8],[3,0,4,2],[3,90,6,4,2],[4,90,2,1],[4,180,6,.6,1.8]]){
      for(const [tipo,area] of [["muro",l*2.7],["ventana",v],["puerta",h]]) asignar(e,d.biblioteca,p.ambientes[i],az,tipo,area,"m"+i+"-"+az);
    }
    e.climas.forEach((x,i)=>Object.assign(x,{ambiente:x.zona,nombre:"Split inverter",capacidad:[18000,12000,24000][i],inicio:i===2?12:21,horas:i===2?8:10}));
    e.luces=p.ambientes.map((a,i)=>({...e.luces[0],nombre:"LED · "+a.nombre,cantidad:[2,1,2,3,1][i],ambiente:a.id})).concat(e.luces[1]);
    d.base=Evaluacion.convencional(e,d.biblioteca);
    return d;
  }
  return {resumen,tramos,asignar,techo,ficha,ejemplo};
})();
