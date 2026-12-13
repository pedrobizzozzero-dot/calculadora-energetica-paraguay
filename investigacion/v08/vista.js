// Dentro de la interfaz de la copia portátil. Los datos permanecen en el navegador.
let cache08=null,historial08=false;
function calculo08(){
 verificar();
 if(cache08?.original!==resultado)cache08={original:resultado,actual:Residencial08.comparar(estado)};
 return cache08.actual;
}
function catalogo08(){
 estado.biblioteca=Biblioteca08.agregar(b());
 actualizarVista();
 anunciar("Nueve sistemas de ensayo disponibles. Las selecciones del proyecto se conservan.");
}
function tabla08(r){
 return tabla(["Período","Base · kWh","Propuesta · kWh","Diferencia · kWh","Diferencia · %"],
  [...mesCompleto,"Año"].map((t,i)=>{
   const a=i===12?r.base.anual:r.base.meses[i],z=i===12?r.propuesta.anual:r.propuesta.meses[i];
   return [t,n(a.total,true),n(z.total,true),n(a.total-z.total,true),a.total?n(100*(1-z.total/a.total),true):"—"];
  }));
}
function ficha08(){
 const r=calculo08(),a=r.nuevo.base.anual,z=r.nuevo.propuesta.anual;
 const cond=r.comun&&r.hayServicio;
 const alerta=!cond||r.insuficiente||!r.potencia;
 const nota08=r.avisos.filter(v=>/Climatización parcial|horarios|potencia|Falta servicio|desvíos/.test(v));
 const titulo=encabezado(esc(p().nombre),esc(p().ubicacion)+" · "+n(p().construida,true)+" m² construidos · "+modoNombre(),"V0.8 experimental · C2 · Consumo operativo");
 const detalle=[["Convencional",r.nuevo.base],["Propuesta",r.nuevo.propuesta]].flatMap(([nombre,v])=>
   v.zona.map(x=>[nombre,esc(x.nombre),...[x.frio,x.calor,x.clima,x.programadas,x.fuera,x.fueraInicio,x.Kh,x.intercambio].map(k=>n(k,true))]));
 const servicio=tarjeta("Condiciones de servicio",`<p class="bajada">Se considera fuera de consigna cada cuarto de hora con desvío mayor a 0,1 K. El arranque incluye las dos primeras horas de cada turno.</p>`+
   tabla(["Escenario","Horas-zona","Fuera · h","Arranque · h","Resto · h","Desvío · K·h","Fuera · %"],[a,z].map((x,i)=>[i?"Propuesta":"Convencional",n(x.programadas,true),n(x.fuera,true),n(x.fueraInicio,true),n(x.fuera-x.fueraInicio,true),n(x.Kh,true),x.programadas?n(100*x.fuera/x.programadas,true):"—"]))+
   `<details><summary>Entrega térmica y consumo por zona</summary>${tabla(["Escenario","Zona","Frío · kWh","Calor · kWh","Clima eléctrico · kWh","Programa · h","Fuera · h","Inicio · h","Desvío · K·h","Intercambio · kWh"],detalle)}</details>`+
   (cond?`<p>Comparación auxiliar con igual cobertura, horarios y consignas. Se retiran los límites de potencia de los equipos programados. No se agrega servicio a ambientes sin equipo.</p>${boton("ideal08","Comparar sin límite de potencia")}<div id="ideal08" aria-live="polite"></div>`:nota("Se omite el contraste sin límite hasta disponer de servicio programado equivalente.")));
 const previo=resultado;
 try{
   resultado=r.total;
   return titulo+`<div class="kpis">
    ${kpi("Convencional",n(a.total,true),"kWh/año · energía final")}
    ${kpi("Propuesta",n(z.total,true),"kWh/año · energía final")}
    ${kpi(alerta?"Diferencia operativa":"Ahorro operativo",r.nuevo.pct==null?"—":n(r.nuevo.pct,true)+" %",n(r.nuevo.ahorro,true)+" kWh/año","destacado")}
    ${kpi("Intensidad propuesta",n(r.total.propuesta.anual.intensidad,true),"kWh/(m²·año)")}
    </div>`+
    (alerta?nota("<b>Servicio por revisar.</b> La diferencia de consumo no acredita una mejora de eficiencia."):"")+
    (nota08.length?nota(esc(nota08.join(" "))):"")+
    `<div class="linea-botones">${boton("csv08","Descargar resultados C2 · CSV","primario")}${boton("historico08","Ver referencia V0.5")}</div>
    <p class="bajada">Balance sensible con parámetros convencionales provisionales. Sin consumo latente ni energía virtual. No apto para certificación ni dimensionamiento.</p>
    <div class="dos">${mensual()}${porUsos()}</div>`+
    tarjeta("Energía final por período",tabla08(r.nuevo))+
    servicio+economia()+
    tarjeta("Alcance y supuestos",`<p>En cubiertas livianas, cambios pequeños pueden invertir su signo. Verificar los cambios de superficie vidriada y la potencia disponible. Frente a dudas, consultar el informe V0.8.</p><ul>${[...r.avisos,...r.total.alertas].map(x=>"<li>"+esc(x)+"</li>").join("")}</ul>`)+
    desglose("Comparar parámetros y estrategias",estrategiasResumen());
 }finally{resultado=previo;}
}
function resultados(){
 if(historial08)return nota("<b>Motor histórico V0.5</b> · Todas las cifras y medidas de esta vista corresponden a la referencia.")+boton("volver08","Volver a C2","primario")+resultados05();
 try{return ficha08();}
 catch(ex){return encabezado("Evaluación C2 pendiente","V0.8 experimental")+nota(esc(ex.message))+boton("historico08","Consultar referencia V0.5");}
}
function ideal08(el){
 const r=calculo08();
 if(!r.comun||!r.hayServicio)return;
 const z=cache08.ideal??=Residencial08.comparar(estado,"C2",true).nuevo;
 document.getElementById("ideal08").innerHTML=`<h3>Servicio común sin límite · C2</h3><p>Escenario hipotético para estudiar la potencia. No representa consumo facturable ni certificación.</p>${tabla08(z)}`;
}
function csv08(){
 const r=calculo08(),a=r.nuevo;
 const rows=[["version","motor","alcance","escenario","mes","final_kWh","frio_termico_kWh","calor_termico_kWh",...Motor.usos.map(k=>k+"_kWh"),"programadas_h","fuera_h","inicio_fuera_h","desvio_Kh","base_menos_propuesta_kWh","diferencia_pct","revisar_servicio"]];
 for(const k of ["base","propuesta"])for(let i=0;i<=12;i++){
   const x=i?a[k].meses[i-1]:a[k].anual,y=i?r.total[k].meses[i-1]:r.total[k].anual;
   const b=i?a.base.meses[i-1].total:a.base.anual.total,z=i?a.propuesta.meses[i-1].total:a.propuesta.anual.total;
   rows.push(["0.8 experimental","C2","operativo sensible",k,i,x.total,x.frio,x.calor,...Motor.usos.map(u=>y.consumo[u]),x.programadas,x.fuera,x.fueraInicio,x.Kh,b-z,b?100*(1-z/b):null,!r.comun||!r.potencia||r.insuficiente||!r.hayServicio]);
 }
 guardarArchivo(nombreArchivo()+"-V08-C2-operativo.csv",Proyectos.csv(rows),"text/csv;charset=utf-8");
}
