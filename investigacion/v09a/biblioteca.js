"use strict";
globalThis.Biblioteca09=(()=>{
 const p=globalThis.Propiedades09;
 const id=k=>"py09-"+k;
 const nombres={revoque:"Revoque cemento-arena",hueco12:"Mampostería hueca equivalente de 12 cm",
  macizo:"Ladrillo cerámico macizo",bloque:"Bloque hueco de hormigón equivalente",teja:"Teja colonial",
  mortero:"Mortero de asiento",tejuelon:"Tejuelón equivalente",chapa:"Acero de cubierta",eps:"EPS",
  xps:"XPS",pur:"PUR",pir:"PIR",lanam:"Lana mineral",lanav:"Lana de vidrio",yeso:"Placa de yeso",
  hormigon:"Hormigón",contrapiso:"Contrapiso",baldosa:"Baldosa"};
 const materiales=Object.entries(nombres).map(([k,nombre])=>{
  const [espesor,lambda,densidad,calor]=p.capas[k];
  return {id:id(k),nombre,espesor,lambda,densidad,calor,r:null,estado:"provisional",
    fuente:"Biblioteca V0.9a. Consultar la matriz de evidencia."};
 });
 materiales.push({id:id("aire"),nombre:"Cámara de aire vertical cerrada de 20 mm",espesor:.02,
   lambda:null,densidad:null,calor:null,r:.16,sinMasa:true,estado:"provisional",
   fuente:"IRAM 11601:2002, tabla 3, superficies con media o alta emisividad y flujo horizontal."});
 const capa=(k,espesor=null)=>({material:id(k),espesor,r:null});
 const sistemas=Object.entries(p.sistemas).map(([k,[tipo,nombre,capas]])=>{
   const [rsi,rse]=p.peliculas[tipo];
   return {id:id(k),nombre,tipo,modo:"capas",u:null,rsi,rse,capas:capas.map(k=>capa(k)),estado:"provisional",
     fuente:"V0.9a · composición de cálculo. Revisar la ficha ante cambios de producto."};
 });
 const v=p.ventana, f=v.fraccionVidrio;
 const ventana={id:id("ventana-aluminio"),nombre:"Aluminio sin RPT y vidrio claro de 4 mm · V0.9a",tipo:"ventana",
   u:v.uVidrio*f+v.uMarco*(1-f),factorSolar:v.gVidrio,alcanceSolar:"vidrio",fraccionVidrio:f,sombra:1,
   marco:"Aluminio sin ruptura de puente térmico",vidrio:"simple",
   estado:"provisional",fuente:"IRAM 11601 A.5, Pilkington Optifloat y marco equivalente. Ver matriz."};
 function insertar(b){
  const copia=structuredClone(b);
  copia.aberturas??=structuredClone(FichasAberturas);
  for(const [k,filas] of Object.entries({materiales,sistemas,aberturas:[ventana]})){
   for(const dato of filas)if(!copia[k].some(x=>x.id===dato.id))copia[k].push(structuredClone(dato));
  }
  return Motor.validarBiblioteca(copia);
 }
 function activar(b,activo){
  const copia=activo?insertar(b):structuredClone(b);
  if(activo&&!copia.convencional09){
   copia.convencional09=structuredClone(copia.convencional??ConvencionalParaguay);
   const ficha=copia.aberturas.find(x=>x.id===ventana.id);
   Object.assign(copia.convencional09,{fuente:p.version,
     muro:{sistema:id("muro-hueco"),absortancia:p.acabados.muro,hExterior:20,emisividad:.9},
     cubierta:{sistema:id("teja"),absortancia:p.acabados.teja,hExterior:20,emisividad:.9},
     ventana:{u:ficha.u,factorSolar:ficha.factorSolar,sombra:1,fraccionVidrio:ficha.fraccionVidrio}});
  }
  copia.usarConvencional09=Boolean(activo);
  return copia;
 }
 function comercial(b,d){
  const opt=(x,min,max,k)=>{if(x==null)return null;if(!Number.isFinite(x)||x<min||x>max)throw Error("Revisar "+k+".");return x;};
  if(!d.nombre?.trim())throw Error("Ingresar el nombre comercial.");
  const nombre=d.nombre.trim();
  if(!["cubierta","muro"].includes(d.tipo))throw Error("Seleccionar muro o cubierta.");
  if(!["eps","xps","pur","pir","lanam","lanav"].includes(d.familia))throw Error("Seleccionar la familia de aislante.");
  const [rsi,rse]=p.peliculas[d.tipo];
  const [,k0,rho,cp]=p.capas[d.familia];
  const acero=p.capas.chapa;
  const rPieles=d.panel?2*acero[0]/acero[1]:0;
  const espesor=opt(d.mm,.01,5000,"el espesor")/1000;
  if(!espesor)throw Error("Ingresar el espesor del núcleo.");
  const u=opt(d.u,1e-6,100,"la transmitancia U");
  const k=opt(d.lambda,1e-6,100,"la conductividad");
  const rSolido=u==null?null:1/u-(d.peliculas?rsi+rse:0);
  if(rSolido!=null&&rSolido<=rPieles)throw Error("La U declarada no deja una resistencia positiva para el núcleo.");
  const lambda=rSolido==null?(k??k0):espesor/(rSolido-rPieles);
  if(k!=null&&u!=null&&Math.abs(k/lambda-1)>.05)throw Error("U y λ difieren más de 5 % con las películas y caras indicadas. Revisar la ficha o ingresar el valor de alcance conocido.");
  const reflectancia=opt(d.reflectancia,0,1,"la reflectancia solar");
  const sri=opt(d.sri,-100,200,"el SRI");
  const densidad=opt(d.densidad,.01,3000,"la densidad del núcleo")??rho;
  const copia=insertar(b), clave=id("producto-"+crypto.randomUUID());
  const origen=d.fuente?.trim()||"Ficha ingresada por el usuario";
  const referencia=u==null?(k==null?"λ de la familia":"λ declarada"):(d.peliculas?"U declarada con películas":"U declarada sin películas");
  const fuente=origen+" · "+referencia;
  copia.materiales.push({id:clave,nombre:nombre+" · núcleo",espesor,lambda,densidad,calor:cp,r:null,fuente,estado:"provisional"});
  const centro={material:clave,espesor,r:null};
  const sistema={id:clave,tipo:d.tipo,nombre,modo:"capas",u:null,rsi,rse,
    capas:d.panel?[capa("chapa"),centro,capa("chapa")]:[centro],
    fuente,estado:"provisional",fichaComercial:{familia:d.familia,u,lambdaDeclarada:k,peliculas:Boolean(d.peliculas),
      reflectancia,sri,absortancia:reflectancia==null?null:1-reflectancia,panel:Boolean(d.panel)}};
  copia.sistemas.push(sistema);
  return {biblioteca:Motor.validarBiblioteca(copia),sistema};
 }
 return {insertar,activar,comercial,ventana};
})();
