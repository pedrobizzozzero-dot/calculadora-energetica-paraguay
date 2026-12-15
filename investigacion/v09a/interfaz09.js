function referencia09(){
 const activa=Boolean(b().usarConvencional09);
 return tarjeta("Referencia automática y biblioteca",
   `<p>Referencia activa: <strong>${activa?"Paraguay experimental PY-ENV-09a-1 · horarios civiles UTC−3":"Histórica V0.8 · horarios EPW"}</strong></p>`+
   '<div class="linea-botones">'+boton("activar09",activa?"Usar referencia histórica V0.8":"Usar referencia paraguaya V0.9a")+
   boton("catalogo09","Añadir sistemas V0.9a")+boton("producto09","Añadir producto comercial")+
   boton("pagina","Editar capas y materiales","","data-pagina=biblioteca")+'</div>'+
   '<p class="bajada">La referencia automática conserva las dimensiones, la orientación, los ambientes y los huecos de tu proyecto. Se aplica al modo de base automática.</p>');
}
function cambiarReferencia09(){
 estado.biblioteca=Biblioteca09.activar(b(),!b().usarConvencional09);
 escenario="propuesta";
 actualizarVista();
 anunciar("Referencia automática actualizada.");
}
function catalogo09(){
 estado.biblioteca=Biblioteca09.insertar(b());
 actualizarVista();
 anunciar("Sistemas V0.9a disponibles.");
}
function producto09(){
 const numero=(id,etiqueta)=>`<label>${etiqueta}<input name="${id}" type="number" step="any"></label>`;
 modal("Producto comercial",`<div id="ficha09" class="campos">
  <label>Nombre del producto<input name="nombre" required></label>
  <label>Elemento<select name="tipo"><option value="cubierta">Cubierta</option><option value="muro">Muro</option></select></label>
  <label>Familia del núcleo<select name="familia">${Object.entries({eps:"EPS",xps:"XPS",pur:"PUR",pir:"PIR",lanam:"Lana mineral",lanav:"Lana de vidrio"}).map(([v,t])=>`<option value="${v}">${t}</option>`).join("")}</select></label>
  ${numero("mm","Espesor del núcleo (mm)")}${numero("u","U de la ficha (W/(m²·K))")}${numero("lambda","λ del núcleo (W/(m·K))")}
  <label><input name="peliculas" type="checkbox" checked> La U incluye resistencias superficiales</label>
  <label><input name="panel" type="checkbox" checked> Panel con dos caras de acero</label>
  ${numero("densidad","Densidad del núcleo (kg/m³)")}${numero("reflectancia","Reflectancia solar (0 a 1)")}${numero("sri","SRI")}
  <label>Fabricante, ficha o enlace<input name="fuente"></label>
  <p>Con U o λ se calcula la resistencia. Si ambos campos quedan vacíos, se usa λ de la familia. El SRI se guarda como dato informativo.</p>
  </div><p id="error09" role="status"></p>`+boton("guardarProducto09","Crear sistema","primario"));
}
function guardarProducto09(){
 const form=document.querySelector("#ficha09");
 const valor=k=>form.querySelector(`[name="${k}"]`).value;
 const numero=k=>valor(k)===""?null:Number(valor(k));
 const chk=k=>form.querySelector(`[name="${k}"]`).checked;
 try{
   const datos=Object.fromEntries(["nombre","tipo","familia","fuente"].map(k=>[k,valor(k)]));
   for(const k of ["mm","u","lambda","densidad","reflectancia","sri"])datos[k]=numero(k);
   for(const k of ["panel","peliculas"])datos[k]=chk(k);
   const r=Biblioteca09.comercial(b(),datos);
   estado.biblioteca=r.biblioteca;
   form.closest("dialog").close();
   actualizarVista();
   const a=r.sistema.fichaComercial.absortancia;
   anunciar(a==null?"Sistema comercial disponible.":"Sistema comercial disponible. Absortancia del acabado: "+n(a,true)+".");
 }catch(e){document.querySelector("#error09").textContent=e.message;}
}
