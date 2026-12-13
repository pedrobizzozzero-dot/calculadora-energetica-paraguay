"use strict";
// Banco de hipótesis separado de BibliotecaOriginal y del caso convencional.
globalThis.Biblioteca08=(()=>{
 const b3="Tabla regional B.3 y selección de proyecto. Confirmar con ficha paraguaya.";
 const sup="Hipótesis equivalente para ensayo. Sustituir por resistencia y masa de la pieza local.";
 const tabla=[
  ["revoque","Revoque",.015,1,1900,1000,b3],
  ["comun","Ladrillo común",.12,.6,1500,920,b3],
  ["hueco","Cerámica hueca equivalente",.12,.42,900,920,sup],
  ["bloque","Bloque hueco de hormigón equivalente",.14,.9,1250,1000,sup],
  ["eps","EPS",.05,.036,20,1420,b3],
  ["ha","Hormigón de losa",.12,1.75,2300,1000,b3],
  ["teja","Teja cerámica",.02,.9,1500,920,b3],
  ["tejuelon","Tejuelón cerámico",.05,.9,1500,920,b3],
  ["chapa","Chapa de acero pintada",.0006,55,7800,460,b3],
  ["lana","Lana mineral",.05,.04,40,750,"Supuesto de ensayo. Verificar producto y espesor efectivo."],
  ["yeso","Placa de yeso",.012,.35,900,840,"Supuesto de ensayo. Verificar ficha de la placa."],
  ["piso","Contrapiso de hormigón",.08,1.75,2300,1000,b3]
 ];
 const materiales=tabla.map(([id,nombre,espesor,lambda,densidad,calor,fuente])=>({id:"py08-"+id,nombre:nombre+" · 08",lambda,densidad,calor,espesor,r:null,estado:"ilustrativo",fuente}));
 const sistemas=[
  ["muro","Cerámica hueca revocada","revoque hueco revoque"],
  ["muro","Ladrillo común revocado","revoque comun revoque"],
  ["muro","Bloque de hormigón revocado","revoque bloque revoque"],
  ["muro","Aislamiento exterior sobre ladrillo","revoque eps comun revoque"],
  ["cubierta","Losa de hormigón armado","ha revoque"],
  ["cubierta","Teja sobre tejuelón","teja tejuelon"],
  ["cubierta","Chapa pintada sin aislación","chapa"],
  ["cubierta","Chapa con lana y placa interior","chapa lana yeso"],
  ["piso","Piso sobre terreno con EPS bajo contrapiso","piso eps"]
 ].map(([tipo,nombre,lista],i)=>({id:"py08-s"+(i+1),tipo,nombre:nombre+" · 08",modo:"capas",u:null,
   rsi:tipo==="muro"?.13:tipo==="piso"?.17:.1,rse:tipo==="piso"?0:.04,
   capas:lista.split(" ").map(k=>({material:"py08-"+k,espesor:materiales.find(x=>x.id==="py08-"+k).espesor,r:null})),
   estado:"ilustrativo",fuente:"V0.8 · capas supuestas de exterior a interior. Revisar acabado, juntas y apoyos."}));
 sistemas[8].capas.reverse();
 function agregar(b){
   const copia=structuredClone(b);
   for(const [k,filas] of Object.entries({materiales,sistemas}))for(const x of filas){
     const previo=copia[k].find(y=>y.id===x.id);
     if(!previo)copia[k].push(structuredClone(x));
     else if(JSON.stringify(previo)!==JSON.stringify(x))throw Error("Ya existe una ficha editada con el código "+x.id+". Se conserva sin cambios.");
   }
   Motor.validarBiblioteca(copia);
   return copia;
 }
 return {materiales,sistemas,agregar};
})();
