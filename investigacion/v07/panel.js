// Inserción exclusiva en la copia portátil de investigación.
function panelTermico(){
 return tarjeta("Comparación térmica · V0.7",`
  <div class="exp07">
   <p>El cálculo habitual y sus exportaciones corresponden a V0.5. Aquí se ensaya otra formulación sobre una copia. Los resultados son experimentales y no acreditan certificación.</p>
   <div class="elegir07"><label>Proyecto de ensayo<select id="origen07"><option value="actual">Proyecto abierto</option><option value="80">Vivienda didáctica de 80 m²</option><option value="unica">Luque · zona única</option><option value="zonas">Luque · por ambientes</option></select></label>
   <label>Modelo frente a V0.5<select id="modelo07"><option value="C2">C2 · Balance superficial</option><option value="C1">C1 · Reparto solar</option><option value="C0">C0 · Referencia V0.6</option></select></label>
   ${boton("comparar07","Comparar motores","primario")}</div>
   <div id="balance07" aria-live="polite"></div>
  </div>`);
}
function comparar07(el){
 const caja=document.getElementById("balance07"),origen=document.getElementById("origen07"),mod=document.getElementById("modelo07");
 const m=mod.value;
 if(origen.value==="actual")verificar();
 const d=({actual:()=>structuredClone(estado),"80":()=>Fachadas.ejemplo(),unica:()=>Proyectos.nuevo(),zonas:()=>LuqueAmbientes()})[origen.value]();
 const titulo=origen.selectedOptions[0].textContent;
 caja.textContent="Calculando 8760 horas de ambos escenarios…";
 el.disabled=origen.disabled=mod.disabled=true;
 setTimeout(()=>{
  try {
   const r=Experimental07.comparar(d,m),a=r.viejo,b=r.nuevo;
   const fila=(t,x,y)=>[t,n(x,true),n(y,true),x==null||y==null?"—":n(y-x,true)];
   const columnas=["Indicador","V0.5",m,"Diferencia"];
   const seccion=(k,t)=>{
     const x=a[k].anual,y=b[k].anual;
     return "<h3>"+t+"</h3>"+tabla(columnas,[fila("Frío sensible (kWh)",x.frio,y.frio),fila("Calor sensible (kWh)",x.calor,y.calor),fila("Electricidad de climatización (kWh)",x.clima,y.clima),fila("Energía final (kWh)",x.total,y.total),fila("Horas-zona fuera de consigna",x.fuera,y.fuera)])+
      "<details><summary>Consumo mensual · kWh</summary>"+tabla(["Mes","V0.5",m,"Diferencia"],meses.map((t,i)=>fila(t,a[k].meses[i].total,b[k].meses[i].total)))+"</details>";
   };
   caja.innerHTML=`<h3>${esc(titulo)} · ${esc(d.proyecto.nombre)}</h3><div class="dato07"><div>Ahorro V0.5<strong>${n(a.pct,true)} %</strong></div><div>Ahorro ${m}<strong>${n(b.pct,true)} %</strong></div><div>Diferencia<strong>${n(b.pct-a.pct,true)} pp</strong></div></div>`+
    tabla(columnas,[fila("Ahorro anual (kWh)",a.ahorro,b.ahorro)])+seccion("base","Caso base")+seccion("propuesta","Caso propuesto")+
    "<p>Las diferencias restan V0.5 al modelo seleccionado. El porcentaje se expresa en puntos porcentuales (pp). Revisá el servicio antes de interpretar el ahorro. La potencia limitada y el aislamiento de techos livianos siguen en estudio.</p>"+
    "<details><summary>Hipótesis y límites</summary><ul>"+r.avisos.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul><p>Se mantiene la hora del archivo climático. C usa radiación infrarroja y convección exterior de 20 W/(m²·K) en seco. Mobiliario equivalente de madera de 20 mm. Se excluyen las cargas latentes.</p></details>"+
    "<p class='bajada'>Comparación finalizada en "+n(r.ms/1000,true)+" s. El proyecto abierto se conserva.</p>";
   const btn=document.createElement("button");btn.type="button";btn.textContent="Descargar comparación CSV";
   btn.onclick=()=>{
    const rows=[["escenario","mes","variable","V05",m,"diferencia"]];
    for(const k of ["base","propuesta"])for(let i=0;i<=12;i++)for(const q of (i?["frio","calor","clima","total"]:["frio","calor","clima","total","fuera"])){
      const x=(i?a[k].meses[i-1]:a[k].anual)[q],y=(i?b[k].meses[i-1]:b[k].anual)[q];
      rows.push([k,i,q,x,y,x==null?null:y-x]);
    }
    for(const k of ["ahorro","pct"])rows.push(["comparacion",0,k,a[k],b[k],a[k]==null?null:b[k]-a[k]]);
    const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([rows.map(x=>x.join(",")).join("\n")],{type:"text/csv"}));link.download="comparacion-"+origen.value+"-"+m+".csv";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
   };
   caja.append(btn);
   origen.onchange=mod.onchange=()=>{caja.textContent="Volvé a comparar para consultar la nueva selección.";};
  } catch(ex){caja.textContent="No fue posible completar el ensayo. "+ex.message;}
  finally{el.disabled=origen.disabled=mod.disabled=false;}
 },80);
}
