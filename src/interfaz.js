"use strict";
(() => {
  const meses = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const mesCompleto = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  const usos = { refrigeracion: "Refrigeración", calefaccion: "Calefacción", iluminacion: "Iluminación",
    equipos: "Equipos", acs: "Agua caliente", ventiladores: "Ventiladores" };
  const paginas = {proyecto:["1","Datos generales"],sistemas:["2","Sistemas constructivos"],envolvente:["3","Ambientes y envolvente"],
    activos:["4","Sistemas activos"],resultados:["5","Resultados"],biblioteca:["▤","Biblioteca técnica"],clima:["◎","Estaciones y clima"],
    ayuda:["?","Manual y ayuda"],validacion:["⌂","Casos de estudio"],avanzada:["⚙","Configuración"]};
  const formato0 = new Intl.NumberFormat("es-PY", { maximumFractionDigits: 0, useGrouping: "always" });
  const formato2 = new Intl.NumberFormat("es-PY", { maximumFractionDigits: 2, useGrouping: "always" });
  const n = (x, exacto = false) => Number.isFinite(x) ? (exacto ? formato2 : formato0).format(x) : "—";
  const esc = x => String(x ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;" }[c]));
  const boton = (accion, texto, clase = "", atributos = "") =>
    `<button type="button" class="${clase}" data-accion="${accion}" ${atributos}>${texto}</button>`;
  const opciones = xs => xs.map(x => Array.isArray(x) ? x : [x, x]);
  const tarjeta = (titulo, cuerpo, descripcion = "") => `<section class="tarjeta"><h2>${titulo}</h2>
    ${descripcion ? `<p class="bajada">${descripcion}</p>` : ""}${cuerpo}</section>`;
  const tabla = (columnas, filas) => `<div class="tabla"><table><thead><tr>${columnas.map(x => `<th scope="col">${x}</th>`).join("")}
    </tr></thead><tbody>${filas.map(f => `<tr>${f.map(x => `<td>${x ?? "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  let estado = Fachadas.ejemplo();
  let pagina = "proyecto";
  let escenario = "propuesta";
  let mesActivo = 0;
  let resultado, errorCalculo, comparados, referenciaCalculada, referenciaMultizona;
  let modoArchivo = "proyecto";
  let temporizador;
  let avisoInicio = "";
  const panel = document.querySelector("#panel");
  const nav = document.querySelector("#navegacion");
  const dialogo = document.querySelector("#dialogo");
  const archivo = document.querySelector("#archivo");
  try {
    const { proyectos, predeterminados } = Proyectos.leer(localStorage);
    if (proyectos[0] || predeterminados) estado = Proyectos.abrir(proyectos[0] ?? predeterminados).estado;
  } catch (e) {
    avisoInicio = "No se pudo recuperar el guardado del navegador. El caso incluido sigue disponible.";
  }

  const p = () => estado.proyecto;
  const b = () => estado.biblioteca;
  const e = () => estado[escenario];
  const get = ruta => ruta.split(".").reduce((o, k) => o[k], estado);
  function set(ruta, valor) {
    const llaves = ruta.split(".");
    const clave = llaves.pop();
    get(llaves.join("."))[clave] = valor;
  }
  function anunciar(mensaje, error = false) {
    const el = document.querySelector("#anuncio");
    el.className = error ? "error" : "";
    el.hidden = false;
    el.textContent = mensaje;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => { el.hidden = true; }, error ? 8500 : 3500);
  }
  function calcular() {
    try {
      comparados = Evaluacion.escenarios(estado);
      const { base, propuesta } = comparados;
      if (baseAuto()) {
        if(base.patron) Object.assign(base.patron,{muro:b().convencional.muro.sistema,cubierta:b().convencional.cubierta});
        for(const x of base.climas??[]) if(x.nombre==="Split inverter") x.nombre="Split convencional";
        estado.base = base;
        if (!multi() && (!propuesta.muros.some(x=>x.area > 0) || !propuesta.cubiertas.some(x=>x.area > 0))) {
          throw new Error("Completar los datos del proyecto y agregar superficies de muros y cubierta para calcular.");
        }
      }
      resultado = Evaluacion.calcular(estado,comparados);
      errorCalculo = null;
    } catch (e) {
      errorCalculo = e instanceof TypeError ? "Completar los datos de los ambientes y sus sistemas asociados." : e.message;
      resultado = null;
    }
  }
  function control(ruta, etiqueta, opcionesCampo) {
    const valor = get(ruta);
    const atributos = `data-ruta="${esc(ruta)}" aria-label="${esc(etiqueta)}"`;
    if (opcionesCampo) return `<select ${atributos}>${opciones(opcionesCampo)
      .map(([x, label]) => `<option value="${esc(x)}"${String(x) === String(valor) ? " selected" : ""}>${esc(ruta.endsWith(".perfil")?etiquetaPerfil(label):label)}</option>`).join("")}</select>`;
    const numerico = typeof valor === "number" || valor === null;
    return `<input ${atributos} type="${numerico ? "number" : "text"}" ${numerico ? 'step="any" inputmode="decimal"' : ""}
      value="${esc(valor)}">`;
  }
  const campo = (ruta, titulo, ayuda = "", choices) => `<label class="campo"><span>${titulo}</span>${control(ruta, titulo, choices)}
    ${ayuda ? `<small>${ayuda}</small>` : ""}</label>`;
  const campos = (prefijo, defs) => `<div class="campos">${defs.map(([k, l, h, o]) => campo(prefijo + "." + k, l, h, o)).join("")}</div>`;
  const eRuta = key => escenario + "." + key;
  const plantas = () => b().sistemas.map(s => [s.id,s.nombre]);
  const etiquetaPerfil=k=>({despiertos:"Ocupación en vigilia",dormidos:"Ocupación durante el sueño",climatizacion:"Climatización de zona única",luzInterior:"Iluminación interior",luzExterior:"Iluminación exterior",cocina:"Cocción",television:"Televisión",continuo:"Servicio continuo",ventilacionMecanica:"Ventilación mecánica",noche:"Nocturno"})[k]??k;
  const perfiles = () => Object.keys(p().perfiles);
  const metadatos = ["publicado","calculado","supuesto fundamentado","ilustrativo","pendiente de verificación"];
  const tiposAbertura = ["ventana","puerta"];
  const nota = texto => `<p class="aviso">${texto}</p>`;
  function encabezado(titulo, bajada, contexto = "") {
    return `<div class="cabecera"><div>${contexto ? `<div class="contexto">${contexto}</div>` : ""}
      <h1>${titulo}</h1><p>${bajada}</p></div></div>`;
  }
  function kpi(titulo, valor, unidad, clase = "") {
    return `<article class="kpi ${clase}"><span class="etiqueta">${titulo}</span><strong>${valor}</strong><small>${unidad}</small></article>`;
  }
  function indicadores(compactos = false) {
    if (!resultado) return nota(esc(errorCalculo));
    const r = resultado;
    return `<div class="kpis${compactos ? " compactas" : ""}">
      ${kpi("Caso convencional", n(r.base.anual.total,true), "kWh/año · energía final")}
      ${kpi("Caso propuesto", n(r.propuesta.anual.total,true), "kWh/año · energía final")}
      ${kpi("Reducción estimada", r.ahorroPct === null ? "—" : n(r.ahorroPct, true) + " %", n(r.reduccion,true) + " kWh/año de diferencia", "destacado")}
      ${compactos ? "" : kpi("Climatizada",n(comparados.proyecto.climatizada,true),"m² atendidos")}
      ${compactos ? "" : kpi("Intensidad propuesta", n(r.propuesta.anual.intensidad, true), "kWh/(m²·año) · área construida")}
    </div>`;
  }
  function mensual() {
    const { base, propuesta } = resultado;
    const max = Math.max(1, ...base.meses.map(x => x.total), ...propuesta.meses.map(x => x.total));
    const paso = max > 100 ? 50 : max > 10 ? 10 : 1;
    const techo = Math.ceil(max / paso / 4) * paso * 4;
    return `<section class="tarjeta"><div class="encabezado-grafico"><div><h2>Consumo mensual</h2><p class="bajada">Energía final · kWh</p></div>
      <div class="leyenda"><span><i class="muestra base"></i>Base</span><span><i class="muestra propuesta"></i>Propuesta</span></div></div>
      <div class="grafico" role="group" aria-label="Comparación mensual de consumo">
        <div class="rejilla" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
        <div class="eje" aria-hidden="true">${[1, .75, .5, .25, 0].map(f => `<span>${n(techo*f)}</span>`).join("")}</div>
        ${meses.map((m, i) => {
          const a = base.meses[i].total, z = propuesta.meses[i].total;
          const etiqueta = `${mesCompleto[i]}: base ${n(a, true)} kWh, propuesta ${n(z, true)} kWh`;
          return `<div class="grupo${i === mesActivo ? " seleccion" : ""}" title="${etiqueta}"><div aria-hidden="true">
            <span class="barra-base" style="height:${100*a/techo}%"></span><span class="barra-propuesta" style="height:${100*z/techo}%"></span></div>
            ${boton("mes", m, "", `data-mes="${i}" aria-label="${etiqueta}" aria-pressed="${i === mesActivo}"`)}
            </div>`;
        }).join("")}
      </div><p class="detalle-grafico" id="detalle-mes" aria-live="polite"></p></section>`;
  }
  function detalleMes() {
    const el = document.querySelector("#detalle-mes");
    if (!el || !resultado) return;
    const a = resultado.base.meses[mesActivo].total;
    const z = resultado.propuesta.meses[mesActivo].total;
    el.textContent = `${mesCompleto[mesActivo]} · Base ${n(a, true)} kWh · Propuesta ${n(z, true)} kWh`;
    panel.querySelectorAll("[data-mes]").forEach(el => {
      const actual = Number(el.dataset.mes) === mesActivo;
      el.setAttribute("aria-pressed", actual);
      el.closest(".grupo").classList.toggle("seleccion", actual);
    });
  }
  function porUsos() {
    const { propuesta } = resultado;
    const total = propuesta.anual.total;
    return tarjeta("Distribución del consumo", `<p class="bajada">Caso propuesto · kWh/año</p><div class="usos">${Motor.usos.map(k => {
      const v = propuesta.anual.consumo[k];
      return `<div class="fila-uso"><span>${usos[k]}</span>
        <div class="pista" aria-hidden="true"><div style="width:${total ? 100*v/total : 0}%"></div></div><strong>${n(v)}</strong></div>`;
    }).join("")}</div><h3>Comparación anual por uso</h3>${tabla(["Uso","Base","Propuesta"], Motor.usos.map(k =>
      [usos[k], n(resultado.base.anual.consumo[k],true), n(propuesta.anual.consumo[k],true)]))}`);
  }
  function economia() {
    const ec = resultado.economia;
    return tarjeta("Evaluación económica", ec.bruto === null ? `<p class="bajada">Ingresar una tarifa para calcular el ahorro eléctrico en guaraníes.</p>` :
      tabla(["Indicador","Resultado"], [["Ahorro eléctrico anual", n(ec.bruto) + " Gs"],
        ["Ahorro anual neto", n(ec.neto) + " Gs"], ["Recuperación simple", ec.retorno === null ? "—" : n(ec.retorno, true) + " años"]]) +
        `<details><summary>Ahorro mensual</summary>${tabla(["Mes","Gs"], ec.mensual.map((v,i) => [mesCompleto[i], n(v)]))}</details>`,
      "Tarifa plana sobre electricidad adquirida. Los demás energéticos quedan fuera.");
  }
  function memoria() {
    const es = resultado[escenario];
    const nombres = ["Frío útil", "Calor útil", "Solar vidrio", "Solar opaco", "Internas", "Transmisión",
      "Ventilación e infiltración", "Suelo", "Exterior °C", "Interior °C", "ACS útil"];
    return tarjeta("Memoria de cálculo", `${tabs()}
      ${tabla(["Parámetro", "Valor"], [["H envolvente", n(es.h.envolvente,true)+" W/K"],...(es.zonas ?
        [["Error máximo de cierre por paso",es.residuoMaxW.toExponential(2)+" W"]] :
        [["H exterior por aire",n(es.h.aire,true)+" W/K"],["H mecánica plena",n(es.h.mecanica,true)+" W/K"]]),["H terreno efectivo", n(es.h.suelo,true)+" W/K"],
        ["Capacidad térmica agregada", n(es.capacidadJk)+" J/K"],["Fracción climatizada",n(100*es.fraccionClimatizada,true)+" %"],
        ["Demanda útil anual de frío",n(es.anual.frio,true)+" kWh"],["Demanda útil anual de calor",n(es.anual.calor,true)+" kWh"],
        ...Motor.flex.map(k => ["Energía final · "+k, n(es.anual.fuentes[k],true)+" kWh"])] )}
      <details><summary>Balance por mes</summary>${tabla(["Mes","Horas","Final",...nombres], es.meses.map(m =>
        [mesCompleto[m.mes-1],m.horas,n(m.total,true),...Object.values(m.memoria).map(x => n(x,true))]))}
        <p class="bajada">Unidades en kWh salvo horas y temperaturas. Los flujos pueden ser positivos o negativos.</p></details>
      ${boton("memoria", "Descargar memoria CSV")}`);
  }
  function resultados() {
    const cab = encabezado(esc(p().nombre), `${esc(p().ubicacion)} · ${esc(p().zona)} · ${n(p().construida,true)} m² construidos`,
      multi()?"Balance por ambientes · experimental":"Balance simplificado · una zona");
    return cab + `<p class="contexto">${modoNombre()}${baseAuto()?" · Valores convencionales provisionales":""}</p>` + indicadores() + (resultado ?
      nota(esc(resultado.alertas.join(" ")))+panelAnual()+`<div class="dos">${mensual()}${porUsos()}</div>

      <section class="tarjeta resumen-referencia"><div><h2>Vivienda urbana de Luque</h2>
      <p class="bajada">Manual paraguayo · Tabla 4.3 y figura 4.6</p></div>${boton("validacion","Ver comparación de Luque →","secundario")}</section>
      ${desglose("Demanda, entrega, consumo y horas por zona",resultadosZonas())}${desglose("Comparar parámetros y estrategias",estrategiasResumen())}${economia()}${detalles("Consultar memoria de cálculo detallada",memoria(),"memoria-datos")}` : "");
  }
  function tabs() {
    return `<div class="tabs" role="group" aria-label="Escenario">${[["base","Caso convencional"],["propuesta","Caso propuesto"]].map(([x,l]) =>
      boton("escenario", l, "", `data-escenario="${x}" aria-pressed="${escenario === x}"`)).join("")}</div>`;
  }
  const detalles = (titulo, contenido, clase = "") => `<details class="${clase}"><summary>${titulo}</summary>${contenido}</details>`;
  const desglose = (titulo, contenido) => detalles(titulo, contenido, "avanzado");
  const plantillaBoton = (tipo, etiqueta) => boton("elegir-plantilla", etiqueta, "secundario", `data-tipo="${tipo}"`);
  const bibliotecaActiva = tipo => tipo === "equipos" ? b().equipos : (b().plantillas?.[tipo] ?? PlantillasActivas[tipo]);
  const seleccionTecnica = () => p().tipoComparacion === "personalizado" || (escenario === "propuesta" && p().tipoComparacion !== "estrategia");
  const baseAuto = () => p().tipoComparacion === "fijo" && p().baseAutomatica;
  const modoNombre = () => p().tipoComparacion === "fijo" && !p().baseAutomatica ?
    "Base del proyecto guardado" : Evaluacion.modos.find(([modo]) => modo === p().tipoComparacion)?.[1];
  const multi = () => p().modoTermico==="ambientes";
  const tiposACS=[["ducha","Ducha eléctrica"],["termo","Termotanque eléctrico"],["gas","Calentador a gas"],
    ["solar","Solar térmico con respaldo"],["bomba","Bomba de calor"],["otro","Otro sistema"]];
  const estaciones=[[ClimaIncluido,"Asunción–Pettirossi"],[ClimaEncarnacion,"Encarnación–Ayub"],[ClimaMariscal,"Mariscal Estigarribia–Argana"]];
  function selectorEstacion() {
    const c=estado.clima;
    const oficial=estaciones.some(([x])=>x.id===c.id&&x.sha256EPW===c.sha256EPW);
    return `<label class="campo estacion">Estación meteorológica<select data-estacion>
      ${estaciones.map(([x,l])=>`<option value="${x.id}" ${oficial&&x.id===c.id?"selected":""}>${l} · ${esc(x.periodo)}</option>`).join("")}
      ${oficial?"":`<option value="importada" selected>${esc(c.nombre)} · importada</option>`}</select></label>`;
  }
  function nombresAmbientes(general=false) {
    return [["",general?"Uso general de la vivienda":"Elegir ambiente"],...p().ambientes.map(a=>[a.id,a.nombre])];
  }
  function asignarAmbiente(ruta,general=false) {
    return campo(ruta+".ambiente","Ambiente","",nombresAmbientes(general));
  }
  function editarResumen(ruta,i) {
    return boton("ver-fila","Editar","",`data-lista="${ruta}" data-indice="${i}"`);
  }
  function registroAmbientes() {
    const ruta="proyecto.ambientes";
    return tarjeta("Registro de ambientes",tabla(["Ambiente","Tipo","Área útil (m²)","Volumen (m³)","Zona térmica","Climatización","Detalle"],
      p().ambientes.map((a,i)=>[control(ruta+"."+i+".nombre","Nombre del ambiente"),control(ruta+"."+i+".tipo","Tipo de ambiente",Zonas.tipos),control(ruta+"."+i+".area","Superficie de "+a.nombre),
        `<span data-vol-amb="${i}">${n(Zonas.volumen(a,p()),true)}</span>`,esc(a.grupo||a.nombre),
        esc(condiciones.find(([k])=>k===Zonas.condicion(p(),e(),a))?.[1]),
        editarResumen(ruta,i)])) +
      editorElementos("ambientes","ambiente",(a,r,i)=>
        campos(r,[["nombre","Nombre"],["tipo","Tipo","",Zonas.tipos],["area","Área útil (m²)"],["altura","Altura (m)","Si se omite, se aplica la altura general."],
          ["planta","Nivel (1 = planta baja)"],["ocupantes","Ocupantes","Sin valor específico, los ocupantes restantes se distribuyen según el área."],
          ["perfil","Perfil de ocupación","",[[ "residencial","Residencial · vigilia y sueño"],...perfiles().map(x=>[x,etiquetaPerfil(x)])]],
          ["grupo","Grupo térmico","Usar el mismo nombre para agrupar ambientes que comparten operación."],
          ["piso","Piso sobre terreno (m²)","Si se omite, se usa el área útil en planta baja."]])
        + boton("duplicar-ambiente","Duplicar datos del ambiente","secundario",`data-indice="${i}"`), "",ruta),
      "Editar nombre, tipo y superficie en la tabla. Desplegar el ambiente para definir altura, nivel, ocupación y grupo térmico.");
  }
  function particiones() {
    return tarjeta("Particiones interiores",
      editorElementos("particiones","partición",(x,r)=>campos(r,[["nombre","Nombre"],["origen","Ambiente de origen","",nombresAmbientes()],
        ["destino","Ambiente contiguo","",nombresAmbientes()],["area","Superficie de contacto (m²)"],
        ["sistema","Sistema constructivo","",[["","U ingresada"],...sistemasPara("particion",x.sistema)]],
        ["u","U directa (W/(m²·K))"],["aireLs","Intercambio interior de aire (L/s)","Caudal bidireccional equivalente. Cero lo omite."]])
        + `<div class="linea-botones">${editarSistema(r+".sistema","particion")}</div>`),
      "Registrar cada pared compartida una vez. Transfiere calor entre zonas sin exposición exterior. Si los ambientes pertenecen al mismo grupo ya comparten temperatura.");
  }
  function murosResumen() {
    const geo=geometriaActual();
    return tabla(["Muro exterior","Orientación","Bruta (m²)","Huecos (m²)","Neta (m²)","Transmitancia U (W/(m²·K))",""],e().muros.map((x,i)=>{
      const ruta=eRuta("muros")+"."+i;
      return [esc(x.nombre),esc(orientarMuro(x)),control(ruta+".area","Superficie bruta de "+x.nombre),
        `<span data-huecos="${i}">${n(geo[i]?.aberturas,true)}</span>`,`<span data-neto="${i}">${n(geo[i]?.neto,true)}</span>`,uSistema(x.sistema),editarResumen(eRuta("muros"),i)];
    }));
  }
  function resumenAire(ruta) {
    const x=get(ruta);
    const a=p().ambientes.find(a=>a.id===x.ambiente);
    const vol=a?Zonas.volumen(a,p()): multi()?Zonas.areas(p(),e()).volumen:Motor.volumenProyecto(p());
    if (!(vol>0)) return "Completar el volumen interior para convertir caudales.";
    try {
      const legado=x.ambiente?Zonas.aire(e().aire,Zonas.areas(p(),e()).volumen,e()):e();
      const r=Zonas.aire(x,vol,legado);
      const exterior=r.higiene+r.mecanica;
      const aviso=x.minimo!=null && exterior*vol/3.6<x.minimo ? " El suministro nominal está por debajo del mínimo ingresado." : "";
      return `Aire exterior ${n(exterior,true)} ren/h (${n(exterior*vol/3.6,true)} L/s) · Infiltración ${n(r.infiltracion,true)} ren/h.${aviso}`;
    } catch (e) {return e.message;}
  }
  function caudales(ruta) {
    const x=get(ruta);
    const defs=[["tipo","Aporte de aire exterior","",[["directa","Caudal directo conocido"],["mecanica","Mecánico programado"],["legado","Tasas de renovación por hora"]]]];
    if (x.tipo!=="legado") defs.push(["caudal","Caudal exterior"],["unidad","Unidad exterior","",Zonas.unidadesAire],
      ["infiltracion","Infiltración no controlada"],["unidadInf","Unidad de infiltración","",Zonas.unidadesAire]);
    defs.push(["minimo","Mínimo de diseño (L/s)","Referencia del proyecto. Solo comparativo."]);
    return campos(ruta,defs)+`<p class="bajada" data-resumen-aire="${ruta}">${esc(resumenAire(ruta))}</p>`;
  }
  function ventilacionGeneral() {
    return tarjeta("Ventilación exterior e infiltración", caudales(eRuta("aire")) +
      (e().aire.tipo==="legado" ? desglose("Tasas de renovación del proyecto",campos(escenario,[
        ["higiene","Ventilación higiénica (ren/h)"],["mecanica","Aporte mecánico adicional (ren/h)","Usar solo para un ingreso distinto."],
        ["infiltracion","Infiltración (ren/h)"]]))+boton("aire-ejemplo","Aplicar ejemplo provisional de Luque") : "")+
      (multi()||e().aire.tipo!=="directa"?campos(escenario,[["ventiladorW","Potencia de ventilación mecánica (W)",
        "Se aplica al aporte mecánico con su perfil de Datos generales."]]):""),
      "El balance usa el aire exterior suministrado y la infiltración. El mínimo es una referencia de diseño. La apertura de ventanas como enfriamiento pasivo queda pendiente.");
  }
  function ventilacionAmbientes() {
    return tarjeta("Caudales por ambiente", editorElementos("aireAmbientes","ficha de caudal",(x,r)=>asignarAmbiente(r)+caudales(r)),
      "Cada ficha sustituye la tasa general para ese ambiente. Los ventiladores interiores se cargan en Otros consumos.");
  }
  const condiciones=[["sin","Sin climatización"],["individual","Equipo individual"],
    ["varios","Varios equipos"],["compartido","Sistema compartido"]];
  function climatizacionAmbientes() {
    const lista=e().climas.filter(Zonas.instalado);
    const {climatizada,util}=Zonas.areas(p(),e());
    const total=lista.reduce((a,x)=>a+x.cantidad,0);
    const capacidad=lista.reduce((a,x)=>a+x.cantidad*Zonas.capacidadW(x.capacidad,x.unidad),0)/1000;
    const resumen=`<p data-area-hvac>Superficie climatizada ${n(climatizada,true)} de ${n(util,true)} m² (${n(util>0?100*climatizada/util:0,true)} %)</p>
      <p class="bajada">${n(total)} equipos · ${n(capacidad,true)} kW térmicos instalados</p>`;
    const recintos=p().ambientes.map(a=>{
      const grupo=Zonas.claveZona(a);
      const miembros=p().ambientes.filter(o=>Zonas.claveZona(o)===grupo);
      const estado=Zonas.condicion(p(),e(),a);
      const vinculados=Zonas.equiposAmbiente(p(),e(),a);
      const propios=vinculados.filter(x=>Zonas.ambienteEquipo(p(),x)?.id===a.id);
      const botones=`data-ambiente="${esc(a.id)}"`;
      const compartido=miembros.length>1 ? `<p class="bajada">Zona ${esc(a.grupo)} · ${esc(miembros.map(x=>x.nombre).join(", "))}. Equipos instalados en la zona: ${n(vinculados.filter(Zonas.instalado).reduce((t,x)=>t+x.cantidad,0))}.</p>` : "";
      return `<section class="elemento" data-clima-ambiente="${esc(a.id)}"><h3>${esc(a.nombre)} · ${n(a.area,true)} m²</h3>
        <label class="campo"><span>Condición de climatización</span><select data-condicion-ambiente="${esc(a.id)}">
        ${condiciones.map(([k,l])=>`<option value="${k}" ${estado===k?"selected":""}>${l}</option>`).join("")}</select></label>
        ${compartido}${propios.map(x=>editorEquipo(x,e().climas.indexOf(x))).join("")}
        <div class="linea-botones">${boton("agregar-equipo-ambiente","Agregar equipo","secundario",botones)}
        ${boton("elegir-plantilla","Elegir equipo de la biblioteca","secundario",`${botones} data-tipo="frio"`)}
        ${miembros.length>1?boton("separar-ambiente","Separar del grupo","",botones):""}</div></section>`;
    }).join("");
    return tarjeta("Climatización por ambientes",resumen+recintos+(recintos?"":nota("Registrar los ambientes del proyecto.")));
  }
  function editorEquipo(x,i) {
    const ruta=eRuta("climas")+"."+i;
    const dias=Zonas.diasEquipo(x);
    const formulario=campos(ruta,[["nombre","Nombre del equipo"],["marca","Marca (opcional)"],["modelo","Modelo (opcional)"],
      ["tecnologia","Tecnología","",["Convencional","Inverter","Otra"]],["cantidad","Cantidad"],
      ["capacidad","Capacidad térmica unitaria"],["unidad","Unidad de capacidad","",["BTU/h","kW"]],
      ["potenciaNominal","Potencia eléctrica nominal unitaria (kW)","Dato de placa."],
      ["unidadFrio","Unidad de eficiencia","",Zonas.unidadesFrio],["eficienciaFrio","Eficiencia de refrigeración"],
      ["modo","Servicio","",[["frio","Solo frío"],["ambos","Frío y calor"]]],
      ["inicio","Hora de inicio (0–23)"],["horas","Horas por turno"],["frioC","Consigna de frío (°C)"],
      ...(x.modo==="ambos"?[["copCalor","COP de calefacción"],["calorC","Consigna de calor (°C)"]]:[])]);
    return `<details class="elemento" data-fila="${ruta}"><summary>${esc(x.nombre)} · ${x.habilitado===false?"Desactivado":esc(descriptor("climas",x))}</summary>
      ${formulario}<label class="campo"><span>Capacidades habituales</span><select data-capacidad-equipo="${ruta}">
      <option value="">Elegir capacidad habitual</option>${Zonas.capacidadesHabituales.map(w=>`<option value="${w}">${n(w)} BTU/h</option>`).join("")}</select></label>
      <fieldset><legend>Días de inicio del turno</legend>${Zonas.dias.map((d,i)=>`<label><input type="checkbox" data-dia-equipo="${ruta}" value="${i}" ${dias.includes(i)?"checked":""}> ${esc(d)}</label> `).join("")}</fieldset>
      <div class="linea-botones">${boton("alternar-equipo",x.habilitado===false?"Activar equipo":"Desactivar equipo","",`data-indice="${i}"`)}
      ${boton("copiar-equipo-zona","Copiar equipo a otro ambiente","",`data-indice="${i}"`)}
      ${boton("quitar","Quitar equipo","quitar",`data-lista="${eRuta("climas")}" data-indice="${i}"`)}</div></details>`;
  }
  function aguaCalienteVista() {
    const acs=e().acs;
    const ruta=eRuta("acs");
    const defs=[["tipoACS","Sistema","",tiposACS],["usuarios","Usuarios","Si se omite, se utiliza el número de ocupantes del proyecto."],
      ["litrosPersonaDia","Litros por persona y día"],["eficiencia",acs.tipoACS==="bomba"?"COP":"Eficiencia del equipo o respaldo (1 = 100 %)"]];
    if (["solar","otro"].includes(acs.tipoACS)) defs.push(["energia","Fuente de respaldo","",Motor.flex]);
    if (acs.tipoACS==="solar") defs.push(["solar","Fracción solar útil (0–1)","0,50 cubre la mitad de la demanda útil con calor solar."],
      ["origenSolar","Origen de la fracción","",["Supuesto","Declarado","Calculado"]]);
    return tarjeta("Agua caliente sanitaria",campos(ruta,defs)
      + desglose("Temperatura del agua",campos(ruta,[["entradaC","Entrada (°C)"],["usoC","Uso (°C)"]]))
      +`<div class="linea-botones">${plantillaBoton("acs","Elegir ficha de biblioteca")}</div>`,
      "La fracción útil es un dato de solar térmica que se ingresa a partir de un supuesto, declaración o cálculo externo.");
  }
  function resultadosZonas() {
    if (!resultado?.propuesta.zonas) return "";
    const prepararFila=(etiqueta,nombre,z)=>[etiqueta,nombre,n(z.area,true),n(z.capacidadW/1000,true),n(z.frioIdeal,true),
      n(z.calorIdeal,true),n(z.frio,true),n(z.calor,true),n(z.electricidad,true),n(z.picoDemandaW/1000,true),
      n(z.horasProgramadas,true),n(z.horasFuncionamiento,true),n(z.horasInsatisfechas,true),n(z.noSatisfecha,true)];
    const filas=[["Convencional",resultado.base],["Propuesta",resultado.propuesta]].flatMap(([etiqueta,s])=>{
      const totales=Object.fromEntries(["area","capacidadW","frioIdeal","calorIdeal","frio","calor","electricidad",
        "horasProgramadas","horasFuncionamiento","horasInsatisfechas","noSatisfecha"].map(k=>[k,s.zonas.reduce((t,z)=>t+z[k],0)]));
      totales.picoDemandaW=Math.max(0,...s.zonas.map(z=>z.picoDemandaW));
      return [...s.zonas.map(z=>prepararFila(etiqueta,esc(z.ambientes.join(", ")),z)),prepararFila(etiqueta,"Total",totales)];
    });
    return tarjeta("Desempeño térmico por ambiente", tabla(["Escenario","Ambiente o grupo","Área (m²)","Instalado (kW)",
      "Demanda de frío (kWh)","Demanda de calor (kWh)","Refrigeración entregada (kWh)","Calefacción entregada (kWh)","Electricidad de climatización (kWh)",
      "Pico de demanda (kW)","Horas programadas","Horas en marcha","Horas fuera de consigna","Demanda no satisfecha (kWh térmicos)"],filas)
      +boton("exportar-zonas","Exportar resultados por zona CSV"),
      "La demanda ideal se simula en paralelo. La demanda no satisfecha se estima sumando las diferencias positivas entre demanda ideal y entrega por servicio en cada intervalo de 15 minutos. La entrega posterior no compensa el déficit anterior. Se contabiliza un desvío superior a 0,1 °C al final de cada intervalo activo. Las horas totales son horas-zona. El pico es el máximo individual.");
  }
  function edicion(cuerpo) {
    if (p().tipoComparacion === "estrategia") return nota("Configurar el único cambio en Datos generales → Parámetro de la estrategia.")
      + boton("pagina","Ir a la estrategia","primario",'data-pagina="proyecto"');
    const bloqueado = !seleccionTecnica();
    return tabs() + (bloqueado ? nota("Seleccionar la propuesta para editarla. Es posible ajustar la base en Datos generales → Configuración avanzada.") : "")
      + `<fieldset ${bloqueado ? "disabled" : ""}>${cuerpo}</fieldset>`;
  }
  function perfilHorario(clave) {
    return `<tr><th scope="row">${esc(etiquetaPerfil(clave))}</th>${p().perfiles[clave].map((_,i) =>
      `<td>${control("proyecto.perfiles."+clave+"."+i, etiquetaPerfil(clave)+" · "+i+":00")}</td>`).join("")}</tr>`;
  }
  function estrategia() {
    const ensayo = p().ensayo;
    if (p().tipoComparacion !== "estrategia" || !ensayo) return "";
    const [,grupo,campoObjetivo] = Evaluacion.ensayos[ensayo.clave];
    const objetivo = Evaluacion.objetivo(estado.base, ensayo);
    const elementos = campoObjetivo && Array.isArray(estado.base[grupo]) ? estado.base[grupo] : null;
    return tarjeta("Parámetro de la estrategia", `<div class="campos">
      ${campo("proyecto.ensayo.clave","Estrategia","",Object.entries(Evaluacion.ensayos).filter(([k])=>multi()?k!=="frio":k!=="frioZona").map(([k,v])=>[k,v[0]]))}
      ${elementos ? campo("proyecto.ensayo.indice","Elemento","",elementos.map((x,i)=>[i,x.nombre])) : ""}
      ${campo("proyecto.ensayo.valor", "Nuevo valor", objetivo ? "Valor base " + n(objetivo.elemento[objetivo.campo],true) : "Agregar un elemento a la base personalizada.")}
      </div>`, "La aplicación parte de una copia de la base y cambia únicamente este parámetro. Para cambiar la referencia pasar a Dos escenarios personalizados.");
  }
  function proyecto() {
    const datos = campos("proyecto", [
      ["nombre","Nombre del proyecto"],["ubicacion","Ubicación","Ejemplo: Luque, Central."],
      ["tipologia","Tipología"],
      ["construida","Superficie construida (m²)","Área total según planos. Se usa para calcular intensidad energética."],
      ...(multi()?[]:[["util","Superficie útil interior (m²)","Área interior sin muros."],
        ["climatizada","Superficie climatizada (m²)","Área útil atendida por equipos."]]),
      ["personas","Cantidad de ocupantes"],["altura","Altura interior (m)"],["niveles","Cantidad de niveles"],
    ]);
    const fijaHistorica=p().tipoComparacion==="fijo" && !baseAuto();
    const modos=fijaHistorica ? [["fijo","Base del caso cargado"],["automatico","Base convencional automática"],...Evaluacion.modos.slice(1)] : Evaluacion.modos;
    const ocupacion = `<div class="tabla"><table><thead><tr><th>Perfil</th>${Array.from({length:24}, (_,i) =>
      `<th scope="col">${String(i).padStart(2,"0")}:00</th>`).join("")}</tr></thead><tbody>${Object.keys(p().perfiles).map(perfilHorario).join("")}</tbody></table></div>`;
    return encabezado("Datos generales", esc(p().nombre) + " · Evaluación energética residencial") +
      `<div class="linea-botones">${boton("nuevo","Nuevo proyecto","primario")} ${boton("ejemplo","Cargar vivienda de ejemplo")} ${boton("validacion","Ver caso de Luque")}</div>` +
      tarjeta("Identificación y superficies", datos + `<p class="bajada" data-volumen></p>`) +
      tarjeta("Estación meteorológica",selectorEstacion()+ `<p class="bajada" data-ubicacion-aviso></p>
        <div class="linea-botones">${boton("confirmar-estacion","Confirmar estación para esta ubicación")}
        ${boton("pagina","Consultar clima","", 'data-pagina="clima"')}</div>`) +
      tarjeta("Modelo térmico",campo("proyecto.modoTermico","Modalidad","",[
        ["ambientes","Por ambientes"],["global","Simplificada · una zona"]])
        + (multi()?campo("proyecto.modoParticiones","Particiones interiores","Se aplica a la base y la propuesta. Es posible cambiar sin borrar contactos.",[
          ["estandar","Estándar · zonas independientes"],["avanzada","Avanzada · intercambio entre zonas"]]):"")
        + `<p class="bajada">${multi()?(p().modoParticiones==="estandar"
          ?"Experimental. Cada zona conserva su masa efectiva, envolvente y equipos. Si hay puertas abiertas o climatización parcial, contrastar con la modalidad avanzada."
          :"En Ambientes y envolvente se pueden vincular zonas mediante paredes y caudales de aire. Cada grupo sigue compartiendo una temperatura.")
        :"Representa la vivienda como una zona. Para climatización parcial prorratea por superficie y usa capacidad ideal."}</p>`) +
      tarjeta("Definición del caso convencional", campo("proyecto.tipoComparacion","Modalidad de comparación","",modos)
        + `<p class="bajada">${baseAuto() ? "La base sigue las áreas, orientaciones, ocupación y horarios de la propuesta. Usa supuestos convencionales provisionales de construcción, iluminación y eficiencia de equipos."
          : p().tipoComparacion === "estrategia" ? "Cuantificar el efecto de un parámetro con los demás valores fijos."
          : p().tipoComparacion === "personalizado" ? "Editar Base y Propuesta en Envolvente y Sistemas activos. Los datos generales y perfiles disponibles son compartidos."
          : "El proyecto cargado conserva la base de origen."}</p>`
        + (p().tipoComparacion==="estrategia" && !p().ensayo ? boton("configurar-estrategia","Configurar estrategia individual") : "")) +
      estrategia() +
      tarjeta("Ocupación y operación", `<p>Perfiles editables de presencia y sueño. En el modelo por ambientes cada equipo usa sus propios turnos.</p>
        ${boton("restaurar-perfiles","Cargar perfiles residenciales de Luque")}
        ${desglose("Configuración avanzada", campos("proyecto", [["zona","Zona bioclimática"],...(multi()?[]:[["volumen","Volumen interior (m³)","Vacío para calcular superficie útil × altura."]]),
          ["rotacion","Rotación adicional (°)","Sentido horario. Se suma a la orientación ingresada."],...(multi()?[]:[["piso","Piso sobre terreno (m²)","Vacío usa la superficie útil en una planta. Con más niveles ingresar la planta en contacto."]]),
          ["consignaFrio","Refrigeración (°C)"],["consignaCalor","Calefacción (°C)"],["sensibleDespierto","Ganancia despierto (W/persona)"],["sensibleDormido","Ganancia dormido (W/persona)"]])
        + detalles("Perfiles de 24 horas", `<p class="bajada">Fracciones de 0 a 1. Usar 0 o 1 para climatización.</p>${ocupacion}${boton("agregar-perfil","+ Agregar perfil")}`)
        + boton("personalizar-base","Editar base como escenario personalizado"))}`) +
      tarjeta("Tarifa y costos", campos("proyecto",[["tarifa","Tarifa eléctrica (Gs/kWh)"],["inversion","Inversión adicional (Gs)"],
        ["mantenimiento","Mantenimiento incremental (Gs/año)"]])) +
      boton("pagina","Continuar a sistemas →","primario",'data-pagina="sistemas"');
  }
  const azimuts = [[0,"Norte"],[45,"Noreste"],[90,"Este"],[135,"Sureste"],[180,"Sur"],[225,"Suroeste"],[270,"Oeste"],[315,"Noroeste"]];
  const rumbo = valor => {
    if (!Number.isFinite(valor)) return "—";
    const a = (valor%360+360)%360;
    return azimuts.find(([grados])=>a===grados)?.[1] ?? n(a,true)+"°";
  };
  function orientacion(ruta) {
    const valor = get(ruta);
    const custom = get(ruta.slice(0,ruta.lastIndexOf("."))).azimutPersonalizado || !azimuts.some(([v])=>v===valor);
    return `<label class="campo">Orientación cardinal<select data-orientacion="${ruta}">
      ${azimuts.map(([x,t])=>`<option value="${x}" ${!custom && x===valor?"selected":""}>${t}</option>`).join("")}
      <option value="personalizado" ${custom?"selected":""}>Azimut personalizado</option></select></label>
      ${custom ? campo(ruta,"Azimut (°)","0° norte, 90° este.") : ""}`;
  }
  const sistema = id => b().sistemas.find(x=>x.id===id);
  const tipoSistema = s => s.tipo || ({ "muro-base":"muro","muro-eps":"muro","techo-base":"cubierta","techo-eps":"cubierta" })[s.id] || "";
  function geometriaActual() {
    try { return Motor.areasNetas(e().muros,e().aberturas); } catch { return []; }
  }
  function uSistema(id) {
    try { return n(Motor.transmitancia(sistema(id), b().materiales), true); } catch { return "—"; }
  }
  const sistemasPara = (tipo,actual) => plantas().filter(([id])=>id===actual || !tipoSistema(sistema(id)) || tipoSistema(sistema(id)) === tipo);
  function aislamiento(id) {
    const s = sistema(id);
    if (!s || s.modo !== "capas") return "U declarada · verificar el aislamiento en la ficha.";
    return s.capas.map(c => {
      const mat = b().materiales.find(m=>m.id===c.material);
      const esp = c.espesor ?? mat?.espesor;
      return mat ? esc(mat.nombre) + (esp == null ? "" : " " + n(1000*esp,true) + " mm") : "R declarada";
    }).join(" + ") || "Sin capas";
  }
  const editarSistema = (ruta,tipo) => boton("sistema-elemento","Editar sistema","secundario",`data-lista="${ruta}" data-tipo="${tipo}"`)
    + boton("crear-sistema-elemento","Crear sistema","secundario",`data-lista="${ruta}" data-tipo="${tipo}"`);
  const orientarMuro = muro => rumbo(muro.azimut + p().rotacion);
  function editorElementos(clave, singular, pintar, accionesExtra = "", ruta = eRuta(clave)) {
    return `<div class="elementos">${get(ruta).map((x,i) =>
      detalles(esc(x.nombre || singular) + ` <span class="descriptor" data-descriptor="${ruta}.${i}">${esc(descriptor(clave,x))}</span>`,
        pintar(x,ruta+"."+i,i) + `<div class="linea-botones">${boton("quitar","Quitar "+singular,"quitar",`data-lista="${ruta}" data-indice="${i}"`)}</div>`, "elemento").replace('<details class="elemento">', `<details class="elemento" data-fila="${ruta}.${i}">`)).join("")}</div>
      <div class="linea-botones">${boton("agregar","+ Agregar "+singular,"secundario",`data-lista="${ruta}"`)}${accionesExtra}</div>`;
  }
  function descriptor(clave,x) {
    if (clave==="muros") return orientarMuro(x)+" · "+n(x.area,true)+" m² brutos";
    if (clave==="cubiertas") return (x.tipoCubierta || "Cubierta")+" · "+n(x.area,true)+" m²";
    if (clave==="ambientes") return x.tipo+" · "+n(x.area,true)+" m²";
    if (clave==="particiones") return n(x.area,true)+" m² de contacto";
    if (clave==="aireAmbientes") return p().ambientes.find(a=>a.id===x.ambiente)?.nombre ?? "Sin ambiente";
    if (clave==="climas") return n(x.capacidad,true)+" "+x.unidad+" · "+n(x.horas)+" h/día";
    if (clave==="aberturas") {
      const muro=e().muros.find(m=>m.id===x.muro);
      return x.tipo+" · "+(muro ? orientarMuro(muro) : "Sin muro")+" · "+n(x.area,true)+" m²";
    }
    return (x.anual != null ? n(x.anual,true)+" kWh/año" : n(x.potencia,true)+" W")+" · "+n(x.cantidad,true)+" un.";
  }
  function opaco(x,ruta,i,cubierta) {
    const tipo = cubierta ? "cubierta" : "muro";
    const aberturas = e().aberturas.map((a,j)=>[a,j]).filter(([a])=>a.muro===x.id);
    return campos(ruta,[["nombre","Nombre del elemento"],[ "area",cubierta ? "Superficie real (m²)" : "Superficie bruta (m²)"],
      ...(cubierta ? [["tipoCubierta","Tipo de cubierta","",["Plana","A un agua","A dos aguas","A cuatro aguas","Mixta","Inclinada","Otra"]],["pendiente","Pendiente (°)","Desde la horizontal."]] : []),
      ["sistema","Sistema constructivo","",sistemasPara(tipo,x.sistema)],["absortancia","Absortancia solar (0–1)","Menor en colores más claros."]])
      + (multi()?asignarAmbiente(ruta):"")
      + `<div class="campos">${!cubierta||x.pendiente!==0?orientacion(ruta+".azimut"):""}</div>
        <p class="bajada"><strong>U ${uSistema(x.sistema)} W/(m²·K)</strong> · Reflectancia <span data-reflectancia="${ruta}.absortancia">${n(1-x.absortancia,true)}</span> · ${aislamiento(x.sistema)}${cubierta ? "" : ` · Área neta <span data-neto="${i}">${n(geometriaActual()[i]?.neto,true)}</span> m²`}</p>
        <div class="linea-botones">${editarSistema(ruta+".sistema",tipo)}</div>`
      + (!cubierta ? `<p class="bajada">Aberturas asociadas ${aberturas.length ? aberturas.map(([a,j])=>
        boton("ver-abertura",esc(a.nombre),"",`data-indice="${j}"`)).join(" ") : "ninguna"} ${boton("agregar-abertura-muro","+ Asociar abertura","",`data-indice="${i}"`)}</p>` : "")
      + (cubierta ? detalles("Proyección y entretecho", campo(ruta+".proyeccion","Proyección horizontal (m²)")+
        boton("calcular-faldon","Calcular superficie real","secundario",`data-lista="${ruta}"`)+
        campos(ruta,[["cielorraso","Cielorraso (informativo)","Incluir sus capas en el sistema constructivo.",["No","Sí"]],
          ["entretecho","Condición del conjunto","",[["","Sin entretecho"],["ventilado","Entretecho ventilado"],["cerrado","Entretecho no ventilado"]]]])+
        (x.entretecho?campo(ruta+".factorEntretecho","Factor solar efectivo (0–1)","Ingresar un factor justificado y una U equivalente. El entretecho no se simula como zona."): "")) : "")
      + desglose("Coeficientes avanzados", campos(ruta,[["hExterior","Transferencia exterior (W/(m²·K))","Interviene en la ganancia solar opaca."],
        ["emisividad","Emisividad (0–1)","Informativa en esta versión."]]));
  }
  function abertura(x,ruta) {
    const muros=e().muros.map(m=>[m.id,m.nombre+" · "+orientarMuro(m)]);
    const opcionesVidrio=[["simple","Vidrio simple convencional"],["personalizado","Personalizado"]];
    return campos(ruta,[["nombre","Ubicación o nombre"],["muro","Muro y orientación","",muros],["tipo","Tipo de abertura","",tiposAbertura],
      ["area","Superficie total (m²)"],...(x.tipo==="puerta"?[["clasePuerta","Acristalamiento de puerta","",[["opaca","Opaca"],["parcial","Parcialmente vidriada"],["total","Completamente vidriada"]]]]:[]),["vidrio","Tipo de vidrio","",opcionesVidrio],
      ["marco","Marco (descriptivo)"],["sistemaAbertura","Sistema de biblioteca (opcional)","",[["","U ingresada"],...sistemasPara("abertura",x.sistemaAbertura)]],
      ["u","Transmitancia (W/(m²·K))","U ingresada si el sistema está vacío."],
      ["factorSolar","Factor solar (0–1)"],["alcanceSolar","Factor solar declarado para","",[["vidrio","Solo el vidrio"],["conjunto","Toda la abertura"]]],["proteccion","Protección solar","",["Sin protección","Alero","Persiana","Otra"]],
      ["sombra","Factor de sombreado (0–1)","1 deja pasar toda la radiación solar modelada. La protección elegida describe el elemento."]])
      + (multi()? `<p class="bajada">Ambiente del muro exterior asociado · ${esc(p().ambientes.find(a=>a.id===e().muros.find(m=>m.id===x.muro)?.ambiente)?.nombre ?? "Por asignar")}</p>` : "")
      + boton("elegir-abertura","Elegir ficha de abertura","secundario",`data-lista="${ruta}"`)
      + (x.sistemaAbertura ? `<p class="bajada">Transmitancia térmica (U) de biblioteca ${uSistema(x.sistemaAbertura)} W/(m²·K)</p>` : "")
      + desglose("Parámetros avanzados del vidrio", campo(ruta+".fraccionVidrio","Fracción del hueco ocupada por vidrio","El factor declarado para el conjunto se aplica al hueco total. Solo el factor del vidrio usa esta fracción."));
  }
  function envolvente() {
    return encabezado("Ambientes y envolvente","Asignar cada superficie al espacio que recibe sus cargas.") +
      (multi()?registroAmbientes()+pista("¿Qué es una zona térmica?","Una temperatura común para ambientes integrados. Escribir el mismo grupo en sus fichas. Sin grupo se calculan por separado."):"") + edicion(
      (multi()&&p().ambientes.length?matriz():"")+
      tarjeta("Muros exteriores", murosResumen()+editorElementos("muros","muro",(x,r,i)=>opaco(x,r,i,false)),
        "La superficie bruta incluye los huecos. Si una fachada toca varios ambientes, cargar sus partes sin repetir el total.") +
      tarjeta("Cubiertas",editorElementos("cubiertas","cubierta",(x,r,i)=>opaco(x,r,i,true)),
        "Cargar un faldón por superficie y ambiente. Una losa plana usa 0°. Distribuir su área entre ambientes.") +
      `<div id="aberturas">${tarjeta("Ventanas y puertas exteriores",editorElementos("aberturas","abertura",abertura))}</div>` +
      (multi() && p().modoParticiones==="avanzada"?particiones():"") +
      tarjeta("Pisos y masa térmica",campos(escenario,[["sistemaPiso","Sistema de piso (opcional)","",[["","U efectiva ingresada"],...sistemasPara("piso",e().sistemaPiso)]],
        ["uPiso","U efectiva al terreno (W/(m²·K))","Aproximación editable."]]) +
        desglose("Masa térmica, puentes y entorno", campos(escenario,[["capacidad","Capacidad efectiva (kJ/(m²·K))","Incluye aire, mobiliario y masa interior efectiva por m² de piso. Evitar sumarla dos veces."],
          ["puentesWK","Puentes térmicos (W/K)","Cero los omite del balance."]])+campo("proyecto.albedo","Albedo del entorno","Fracción solar reflejada por el entorno.")))) +
      boton("pagina","Continuar a sistemas activos →","primario",'data-pagina="activos"');
  }
  function horarioSimple(ruta,x) {
    const perfil = p().perfiles[x.perfil] ?? [];
    const inicio = Math.max(0,perfil.findIndex((y,i)=>y>0 && !perfil[(i+23)%24]));
    return `<div class="campos"><label class="campo">Horas de uso al día
      <input type="number" min="0" max="24" step="0.25" value="${perfil.reduce((a,v)=>a+v,0)}" data-horario="${ruta}" data-inicio="${inicio}">
      <small>Al editar, se crea un horario continuo desde las ${inicio}:00. El perfil detallado se elige abajo.</small></label></div>`;
  }
  function equiposCampos(x,ruta,luces) {
    const comunes = [["nombre","Nombre"],["cantidad","Cantidad"],["potencia","Potencia eléctrica de entrada (W)"]];
    if (!luces) comunes.push(["anual","Consumo declarado por unidad (kWh/año)"],["fuenteEnergia","Fuente de energía","",Motor.flex]);
    return campos(ruta,comunes) + (multi()?asignarAmbiente(ruta,true):"") + horarioSimple(ruta,x) + desglose("Perfil y ganancias térmicas",campos(ruta,[
      ["perfil","Perfil de uso","",perfiles()],["calor","Fracción sensible (0–1)"],...(luces ?
        [["control","Fracción tras control (0–1)"]] : [["eficiencia","Eficiencia informativa"]])]));
  }
  function climatizacion() {
    const tradicional=()=>tarjeta("Climatización de zona única", plantillaBoton("frio","Elegir equipo") +
      (e().nombreClima ? `<p class="bajada">${esc(e().nombreClima)}</p>` : "")+campos(escenario,[
      ["modoFrio","Unidad de eficiencia de frío","",Motor.tiposEficiencia],["eficienciaFrio","Eficiencia de frío"],
      ["modoCalor","Unidad de eficiencia de calor","",Motor.tiposEficiencia],["eficienciaCalor","Eficiencia de calor"]])
      + horarioSimple(escenario,{perfil:"climatizacion"})
      + desglose("Capacidad y potencia de placa", campos(escenario,[["capacidadEquipo","Capacidad térmica (kW)","Informativa en zona única."],
        ["potenciaEquipo","Potencia nominal (kW)","Informativa en zona única."]])+
        "<p>El horario de climatización se comparte entre escenarios. Editalo en Datos generales.</p>"),
      "La electricidad depende de la carga sensible y la eficiencia. La modalidad simplificada usa capacidad ideal.");
    return encabezado("Sistemas activos","Asignar equipos y horarios antes de revisar los consumos generales.") +
      edicion((multi()?resumenEquipos()+desglose("Editar climatización por ambiente",climatizacionAmbientes()):tradicional())+
      desglose("Ventilación e infiltración",ventilacionGeneral()+(multi()?ventilacionAmbientes():""))+
      tarjeta("Iluminación",editorElementos("luces","luminaria",(x,r)=>equiposCampos(x,r,true),plantillaBoton("luces","Elegir luminaria")),
        "Mantener un servicio de iluminación equivalente para comparar consumos.") +
      tarjeta("Electrodomésticos",editorElementos("equipos","equipo",(x,r)=>equiposCampos(x,r,false),plantillaBoton("equipos","Elegir electrodoméstico")),
        "La etiqueta anual prevalece sobre potencia por horas. Las ganancias generales se distribuyen por área útil en el modelo por ambientes.") +
      tarjeta("Ventiladores de circulación",editorElementos("ventiladores","ventilador",(x,r)=>
        campos(r,[["nombre","Nombre"],["cantidad","Cantidad"],["potencia","Potencia eléctrica (W)"],["perfil","Perfil","",perfiles()]])
        + (multi()?asignarAmbiente(r,true):"")+horarioSimple(r,x),plantillaBoton("ventiladores","Elegir ventilador")),
        "Consumen electricidad y disipan calor interior. El caudal exterior se carga en Sistemas activos.") +
      aguaCalienteVista()) + boton("pagina","Ver resultados →","primario",'data-pagina="resultados"');
  }
  const fuentesCampos = [["fuente","Fuente y observaciones"],["estado","Estado de revisión","",metadatos],["fecha","Fecha (AAAA-MM-DD)"]];
  const equipoLabels = { frio:"Climatización", luces:"Iluminación", equipos:"Electrodomésticos",
    ventiladores:"Ventiladores de circulación", acs:"Agua caliente sanitaria" };
  function biblioteca() {
    const material = b().materiales.map((x,i)=>{
      const ruta="biblioteca.materiales."+i;
      return detalles(esc(x.nombre), campos(ruta,[["nombre","Nombre"],["lambda","Conductividad λ (W/m·K)"],
        ["espesor","Espesor (m)"],["r","R declarada (m²·K/W)"],["densidad","Densidad (kg/m³)"],["calor","Calor específico (J/kg·K)"]])
        + desglose("Fuente y revisión",campos(ruta,fuentesCampos))
        + boton("quitar","Quitar material","quitar",`data-lista="biblioteca.materiales" data-indice="${i}"`), "elemento");
    }).join("");
    const sistemas = tabla(["Sistema","Tipo","Transmitancia U (W/(m²·K))",""],b().sistemas.map((s,i)=>[
      esc(s.nombre),esc(({muro:"Muro",cubierta:"Cubierta",piso:"Piso",abertura:"Ventana o puerta",particion:"Partición interior"})[tipoSistema(s)] ?? "General"),uSistema(s.id),
      boton("sistema-biblioteca","Editar","",`data-indice="${i}" aria-label="Editar ${esc(s.nombre)}"`)]));
    const fichas = Object.keys(equipoLabels).map(tipo => {
      const filas=bibliotecaActiva(tipo).map((x,i)=>[esc(x.nombre), tipo==="frio" ? esc(x.modoFrio)+" "+n(x.eficienciaFrio,true) :
        tipo==="acs" ? n(100*x.solar,true)+" % solar" : x.anual != null ? n(x.anual,true)+" kWh/año" : n(x.potencia,true)+" W",
        boton("editar-plantilla","Editar ficha","",`data-tipo="${tipo}" data-indice="${i}"`)]);
      return detalles(equipoLabels[tipo],tabla(["Equipo","Dato energético",""],filas)+boton("editar-plantilla","+ Crear ficha","secundario",`data-tipo="${tipo}"`),"elemento");
    }).join("");
    return encabezado("Biblioteca técnica","Materiales, sistemas constructivos y equipos que se pueden seleccionar en la evaluación.") +
      tarjeta("Materiales",material+boton("agregar","+ Agregar material","secundario",'data-lista="biblioteca.materiales"')) +
      tarjeta("Sistemas constructivos",sistemas+boton("sistema-biblioteca","+ Crear sistema","secundario"),
        "Definir un sistema mediante capas o ingresar una transmitancia medida o calculada.") +
      tarjeta("Aberturas", tabla(["Ficha","Transmitancia U (W/(m²·K))","Factor solar",""],b().aberturas.map((x,i)=>[esc(x.nombre),n(x.u,true),n(x.factorSolar,true),
        boton("editar-abertura","Editar ficha","",`data-indice="${i}"`)]))+boton("editar-abertura","+ Crear ficha","secundario")) +
      tarjeta("Equipos",fichas) + referenciaEditable();
  }
  function referenciaEditable() {
    const ruta="biblioteca.convencional";
    const opaco=(k,t)=>detalles(t,campos(ruta+"."+k,[["sistema","Sistema","",sistemasPara(k,get(ruta+"."+k+".sistema"))],
      ["absortancia","Absortancia"],["hExterior","Coef. exterior (W/(m²·K))"],["emisividad","Emisividad informativa"]]));
    const abertura=k=>detalles(k==="ventana"?"Ventana convencional":"Puerta convencional",campos(ruta+"."+k,[["u","Transmitancia U (W/(m²·K))"],
      ["factorSolar","Factor del vidrio"],["sombra","Multiplicador de sombra"]]));
    return tarjeta("Parámetros convencionales provisionales",campo(ruta+".fuente","Procedencia")
      +opaco("muro","Muro convencional")+opaco("cubierta","Cubierta convencional")+abertura("ventana")+abertura("puerta")
      +detalles("Eficiencias y parámetros térmicos",campos(ruta+".termicos",[
        ["modoFrio","Unidad de frío","",Motor.tiposEficiencia],["eficienciaFrio","Eficiencia de frío"],
        ["modoCalor","Unidad de calor","",Motor.tiposEficiencia],["eficienciaCalor","Eficiencia de calor"],
        ["capacidad","Masa efectiva (kJ/(m²·K))"],["uPiso","U de suelo (W/(m²·K))"],["puentesWK","Puentes (W/K)"]])
        +campos(ruta+".luz",[["potencia","Potencia luminaria (W)"],["control","Fracción tras control"]])
        +campos(ruta+".acs",[["eficiencia","Eficiencia de agua caliente"],["solar","Fracción solar de agua caliente"],["energia","Fuente de agua caliente","",Motor.flex]]))
      +detalles("Caudales del ejemplo de Luque",campos(ruta+".aire",[["higiene","Aire directo (ren/h)"],["infiltracion","Infiltración (ren/h)"],
        ["mecanica","Aire mecánico adicional (ren/h)"]])
        + "<p>Se aplican al elegir el ejemplo de Luque en Ventilación. La base automática conserva los caudales de la propuesta.</p>")
      +detalles("Perfiles convencionales reutilizables",`<p>${Object.keys(b().convencional.perfiles??CasoLuque.proyecto.perfiles).length} perfiles de 24 horas. La base y la propuesta comparten el registro de ocupación.</p>
        <div class="linea-botones">${boton("guardar-perfiles-referencia","Tomar perfiles del proyecto")}
        ${boton("aplicar-perfiles-referencia","Aplicar perfiles de referencia")}</div>`),
      "Estos datos se usan para generar la base automática del proyecto actual. Los perfiles reutilizables se editan en Datos generales.");

  }

  let climaCalculado, resumenClima;
  function estadisticas(c) {
    if (c===climaCalculado) return resumenClima;
    const caras=[...[0,90,180,270].map(a=>Solar.normal(a,90)),Solar.normal(0,20),Solar.normal(180,20)];
    let horas=0;
    resumenClima=c.meses.map(datos=>{
      const sumas=Array(9).fill(0);
      const vertical=Array(caras.length).fill(0);
      for (const fila of datos) {
        fila.forEach((v,i)=>{sumas[i]+=v;});
        const sol=Solar.posicion(Math.floor(horas/24)+1,horas%24+.5,c);
        caras.forEach((cara,i)=>{vertical[i]+=Solar.incidente(sol,cara,fila[4],fila[5],fila[6],.2);});
        horas++;
      }
      return [sumas[0]/datos.length,sumas[2]/datos.length,sumas[4]/1000,...vertical.map(x=>x/1000),sumas[8]/datos.length];
    });
    climaCalculado=c;
    return resumenClima;
  }
  function graficoClima(titulo,unidad,datos) {
    const minimo=Math.min(0,...datos);
    const maximo=Math.max(minimo+1,...datos);
    return tarjeta(titulo,`<p class="bajada">${unidad}</p><div class="clima-barras" role="group" aria-label="${titulo}">
      ${datos.map((v,i)=>`<div title="${mesCompleto[i]} · ${n(v,true)} ${unidad}" aria-label="${mesCompleto[i]} · ${n(v,true)} ${unidad}">
        <div aria-hidden="true"><span style="height:${100*(v-minimo)/(maximo-minimo)}%"></span></div><small>${meses[i]}</small></div>`).join("")}</div>`);
  }
  function clima() {
    const c=estado.clima;
    const datos=estadisticas(c);
    return encabezado("Datos climáticos","Revisar la estación y la serie que utiliza este proyecto.") +
      tarjeta("Estación meteorológica",selectorEstacion()+`
        <p class="bajada">${esc(c.periodo)} · ${n(c.latitud,true)}°, ${n(c.longitud,true)}° · UTC${n(c.utc)} · ${n(c.elevacionM)} m</p>
        <p>Verificar que la serie represente el sitio. Las series integradas usan registros horarios TMYx 2007–2021.</p>`) +
      tarjeta("Qué representa la serie", `<p><strong>EPW</strong> es un formato de clima horario para simulación. Un <strong>año meteorológico típico</strong> reúne meses representativos de varios años.
      <strong>TMYx</strong> identifica la serie típica elaborada por Climate.OneBuilding a partir de observaciones y radiación de reanálisis.</p>
      <p>El cálculo utiliza temperatura exterior, radiación global horizontal, directa normal y difusa horizontal, además de temperatura del suelo. La humedad, rocío, presión y viento se conservan como información climática. El balance es de calor sensible.</p>`) +
      `<div class="clima-grid">${graficoClima("Temperatura exterior media","°C",datos.map(f=>f[0]))}
      ${graficoClima("Humedad relativa media","%",datos.map(f=>f[1]))}
      ${graficoClima("Radiación global horizontal","kWh/m² por mes",datos.map(f=>f[2]))}
      ${graficoClima("Velocidad media del viento","m/s",datos.map(f=>f[9]))}</div>` +
      tarjeta("Radiación por orientación",tabla(["Mes","Horizontal","Fachada N","Fachada E","Fachada S","Fachada O","Cubierta N 20°","Cubierta S 20°"],datos.map((fila,i)=>
        [mesCompleto[i],...fila.slice(2,9).map(x=>n(x,true))])),
        "Energía solar mensual en kWh/m². Fachadas verticales y ejemplos de dos faldones inclinados 20°, despejados, con albedo 0,20. La radiación horizontal viene de la serie climática.") +
      tarjeta("Valores mensuales", detalles("Temperatura, humedad y viento",tabla(["Mes","Temperatura (°C)","Humedad (%)","Viento (m/s)"],
        datos.map((fila,i)=>[mesCompleto[i],n(fila[0],true),n(fila[1],true),n(fila[9],true)])))) +
      tarjeta("Intercambio y datos de origen",desglose("Importar, exportar y ajustar temperaturas de terreno",
        `<p>${esc(c.fuente)} · ${esc(c.observaciones)}</p><p>Importar JSON horario de 8760 registros. Seleccionar un archivo climático en el formato de la aplicación.</p>
        <div class="linea-botones">${boton("importar-clima","Importar clima JSON")}${boton("exportar-clima","Exportar clima JSON")}${boton("original-clima","Restaurar Pettirossi")}</div>
        ${tabla(["Mes","Temperatura del terreno (°C)"],c.terreno05mC.map((_,i)=>[mesCompleto[i],control("clima.terreno05mC."+i,"Terreno "+mesCompleto[i])]))}`));
  }
  function avanzada() {
    return encabezado("Configuración avanzada","Respaldo, ajustes de referencia y alcance técnico.") +
      tarjeta("Proyecto y biblioteca",`<div class="linea-botones">
      ${boton("guardar-predeterminados","Usar como predeterminado")}${boton("restaurar-predeterminados","Restaurar predeterminados")}
      ${boton("exportar-proyecto","Respaldar proyecto JSON")}${boton("exportar-biblioteca","Exportar biblioteca")}
      ${boton("importar-biblioteca","Importar biblioteca")}</div>`) +
      tarjeta("Cuándo revisar un supuesto",`<p>Los 100 kJ/(m²·K) de masa efectiva y 0,65 W/(m²·K) hacia el suelo provienen del prototipo de Luque. Ajustalos cuando tengas una estimación documentada. El albedo 0,20 y el coeficiente externo constante son aproximaciones. La emisividad se registra como metadato; el balance solar omite el intercambio infrarrojo.</p>
      <p>Si la cubierta tiene un entretecho, ingresar valores equivalentes del conjunto verificados por proyecto. El modelo por ambientes no calcula confort ni calidad de aire.</p>`);
  }
  let documento="guia-aplicacion";
  function ayuda() {
    return encabezado("Documentación técnica","Edición 0.5 · Evaluación residencial experimental")+
      `<div class="linea-botones">${Object.entries(ManualUsuario.titulos).map(([key,label])=>boton("publicacion",label,documento===key?"primario":"",`data-doc="${key}"`)).join("")}</div>
       <div class="linea-botones">${boton("manual-descargar","Descargar documento HTML")}${boton("imprimir","Imprimir o guardar PDF")}</div>
       <style>${ManualUsuario.estilo}</style><article class="manual">${ManualUsuario.docs[documento]}</article>`;
  }
  function validacion() {
    const ref = ReferenciaManual;
    const ra = ref.total.base;
    const rz = ref.total.propuesta;
    const original = Proyectos.nuevo();
    referenciaCalculada ??= Motor.comparar(original.proyecto,original.base,original.propuesta,original.biblioteca,original.clima);
    const r = referenciaCalculada;
    referenciaMultizona ??= Evaluacion.calcular(LuqueAmbientes());
    const dif = (calculado, publicado) => n(calculado-publicado,true);
    const f = (label, ref, dato, extra = "") => [label,n(ref,true),n(dato,true),Number.isFinite(dato) ? dif(dato,ref) + extra : "—"];
    return encabezado("Casos de estudio","Vivienda urbana histórica · Luque, Paraguay") +
      tarjeta("Vivienda urbana de Luque",`<p>Vivienda unifamiliar de 50,42 m², reconstruida a partir del Manual de Construcción Sostenible para la Vivienda Social en Paraguay.
        La propuesta combina aislamiento de muro y cubierta, cambios de equipos y aporte solar para agua caliente.</p>
        <div class="linea-botones">${boton("caso","Abrir copia editable","primario")}
        ${boton("caso-ambientes","Abrir reconstrucción experimental por ambientes")}</div>`) +
      tarjeta("Totales anuales del manual",
        tabla(["Indicador","Manual","Calculado","Diferencia"], [
          f("Caso convencional (kWh/año)",ra,r?.base.anual.total),f("Caso propuesto (kWh/año)",rz,r?.propuesta.anual.total),
          f("Reducción (kWh/año)",ra-rz,r?.reduccion),f("Reducción (%)",100*(ra-rz)/ra,r?.ahorroPct," pp"),
          f("Intensidad base (kWh/(m²·año))",ra/ref.area,r?.base.anual.intensidad),
          f("Intensidad propuesta (kWh/(m²·año))",rz/ref.area,r?.propuesta.anual.intensidad),
          ...(r ? [["Desviación relativa base","—","—",n(100*(r.base.anual.total/ra-1),true)+" %"],
            ["Desviación relativa propuesta","—","—",n(100*(r.propuesta.anual.total/rz-1),true)+" %"]] : []),
        ]) + `<p class="bajada">Regresión V0.2–V0.3 simplificada · 3.908,61 y 3.016,71 kWh/año · 22,82 %.</p><p class="bajada">Manual de Construcción Sostenible para la Vivienda Social en Paraguay, tabla 4.3 (pág. 183) y tabla 4.8 (pág. 199).</p>`,
        "La meta orientativa de ±15 % en ambos consumos se evalúa como diferencia absoluta relativa al manual.") +
      tarjeta("Desagregación publicada", tabla(["Uso","Manual base","Cálculo base","Δ base","Manual propuesta","Cálculo propuesta","Δ propuesta"],
        Object.entries(ref.figura46).map(([k, m]) => {
          const calc = s => k === "climatizacion" ? s.anual.consumo.refrigeracion+s.anual.consumo.calefaccion : s.anual.consumo[k];
          const delta=(actual,referencia)=>n(actual-referencia,true)+" kWh ("+n(100*(actual/referencia-1),true)+" %)";
          return [usos[k] ?? "Climatización",n(m.base,true),n(calc(r.base),true),delta(calc(r.base),m.base),
            n(m.propuesta,true),n(calc(r.propuesta),true),delta(calc(r.propuesta),m.propuesta)];
        })) + nota("Figura 4.6, págs. 194–195. Los usos publicados suman 4.745,26 y 3.280,60 kWh/año. Los totales de tabla 4.3 se conservan como referencia principal.")) +
      tarjeta("Procedencia del caso incluido", tabla(["Grupo","Parámetros","Estado","Fuente o criterio"], CasoLuque.ficha.map(f => f.map(esc)))) +
      tarjeta("Reconstrucción experimental por ambientes",tabla(["Indicador","V0.2 / V0.3 global","V0.3 por ambientes"],[
        ["Base (kWh/año)",n(r.base.anual.total,true),n(referenciaMultizona.base.anual.total,true)],
        ["Propuesta (kWh/año)",n(r.propuesta.anual.total,true),n(referenciaMultizona.propuesta.anual.total,true)],
        ["Reducción (%)",n(r.ahorroPct,true),n(referenciaMultizona.ahorroPct,true)],
      ]),"La reconstrucción redistribuye la envolvente y usa hipótesis adicionales de área de suelo, horarios y equipos. Hay horas activas fuera de consigna.") +
      estrategiasResumen(original.base,original.propuesta,original.biblioteca,original.proyecto);
  }
  let diagonales=false,longitudes=false,tipoMatriz="muro";
  const etapas=["proyecto","sistemas","envolvente","activos","resultados"];
  function avance(){
    const z=estado.propuesta;
    return [!!(p().nombre&&p().ubicacion&&p().construida>0&&p().personas!=null&&estado.clima),
      !!(sistema(z.patron.muro)&&sistema(z.patron.cubierta)),
      !!((!multi()||p().ambientes.length)&&z.muros.length&&z.cubiertas.length&&(!multi()||z.muros.every(x=>x.ambiente))),
      !!(z.luces.length&&z.acs&&(!multi()||p().ambientes.length)),!!resultado];
  }
  function navegacion(){
    const estados=avance();
    const grupo=keys=>keys.map(k=>{
      const i=etapas.indexOf(k);
      return boton("pagina",`<span class="icono">${paginas[k][0]}</span>${paginas[k][1]}${i<0?"":`<small title="${estados[i]?"Datos cargados":"Pendiente"}">${estados[i]?"✓":"○"}</small>`}`,"",`data-pagina="${k}"${pagina===k?' aria-current="page"':""}`);
    }).join("");
    nav.innerHTML=`<div class="nav-titulo">Evaluación</div>${grupo(etapas)}<span class="leyenda-nav">✓ Cargado　○ Pendiente</span><div class="nav-titulo">Recursos</div>${grupo(Object.keys(paginas).filter(k=>!etapas.includes(k)))}`;
  }
  const pista=(tema,texto)=>`<details class="pista"><summary>ⓘ ${tema}</summary><p>${texto}</p>${boton("capitulo","Ver guía ilustrada →","","data-cap="+(tema.includes("zona")?5:tema.includes("transmitancia")?6:tema.includes("WWR")?8:10))}</details>`;
  function metricas(){
    if(!multi())return indicadores(true);
    const s=pagina==="proyecto"?estado.propuesta:e(), a=Zonas.areas(p(),s), f=Fachadas.resumen(s), equipos=s.climas.filter(Zonas.instalado);
    const completos=p().ambientes.length&&p().ambientes.every(x=>x.area>0);
    const items=pagina==="activos"?[
      ["Equipos",equipos.reduce((v,x)=>v+x.cantidad,0),"instalados"],
      ["Capacidad",equipos.reduce((v,x)=>v+x.cantidad*Zonas.capacidadW(x.capacidad,x.unidad)/1000,0),"kW térmicos"],
      ["Climatizada",completos?a.climatizada:null,"m² útiles"],
      ["Coeficiente de rendimiento (COP) mínimo",equipos.length?Math.min(...equipos.map(x=>{try{return Zonas.copFrio(x)}catch{return NaN}})):null,"frío"]]:
      [["Área útil",completos?a.util:null,"m² interiores"],["Ambientes",p().ambientes.length,"registrados"],
       ["Climatizada",completos?a.climatizada:null,"m² atendidos"],["Volumen",completos&&a.volumen>0?a.volumen:null,"m³ interiores"],
       ["Relación ventana-muro (WWR)",f.neto>=0?f.wwr:null,"% de ventanas"]];
    return `<div class="cifras">${items.map(([k,v,u])=>kpi(k,Number.isFinite(v)?n(v,true):"—",u)).join("")}</div>`+
      (!resultado?nota(esc(errorCalculo)):"");
  }
  function sistemas(){
    const s=e(), ruta=escenario+".patron.";
    const filas=["muro","cubierta","ventana","puerta","piso"].map((t,i)=>{
      const hueco=i===2||i===3, piso=i===4, id=piso?s.sistemaPiso:s.patron[t];
      const opciones=hueco?b().aberturas.filter(f=>f.tipo===t).map((x,j)=>[j,x.nombre]):
        [...(piso?[["","U efectiva ingresada"]]:[]),...sistemasPara(t,id)];
      const u=hueco?n(Fachadas.ficha(s,b(),t).u,true):piso&&!id?n(s.uPiso,true):uSistema(id);
      return [["M","C","V","P","S"][i]+"01",["Muros","Cubiertas","Ventanas","Puertas","Piso"][i],control(piso?escenario+".sistemaPiso":ruta+t,t,opciones),u,
        hueco?boton("pagina","Fichas","","data-pagina=biblioteca"):editarSistema(piso?escenario+".sistemaPiso":ruta+t,t)];
    });
    return encabezado("Sistemas constructivos","Definir los valores comunes antes de medir las fachadas.")+edicion(
      tarjeta("Sistemas predeterminados",tabla(["Identificador","Elemento","Sistema o ficha","Transmitancia U (W/(m²·K))","Biblioteca"],filas)+
      campo(escenario+".uPiso","U del piso sin ficha (W/(m²·K))")+
      pista("¿Qué indica la transmitancia U?","El flujo térmico por m² y grado de diferencia. A menor U, mayor resistencia térmica.")+
      boton("pagina","Biblioteca y sistemas personalizados","","data-pagina=biblioteca"),
      "Muros, cubiertas y aberturas se aplican a elementos nuevos. Los existentes conservan sus excepciones. El piso es común a toda la vivienda.")+
      tarjeta("Sistemas disponibles",tabla(["Código","Nombre","Transmitancia U (W/(m²·K))","Referencia"],b().sistemas.map(x=>[esc(x.id),esc(x.nombre),uSistema(x.id),esc(x.fuente)]))))+
      boton("pagina","Continuar a ambientes →","primario","data-pagina=envolvente");
  }
  function matriz(){
    const s=e(),tipo=tipoMatriz, largo=longitudes&&tipo==="muro";
    const angulos=azimuts.filter(([g])=>diagonales||g%90===0);
    const filas=p().ambientes.map((a,i)=>[esc(a.nombre),...angulos.map(([az,r])=>{
      const xs=Fachadas.tramos(s,a.id,az,tipo), suma=xs.reduce((t,x)=>t+x.area,0);
      const dividido=xs.length>1 || (!xs.length&&Fachadas.tramos(s,a.id,az,"muro").length>1);
      const coleccion=tipo==="muro"?"muros":"aberturas";
      return `<div class="celda"><input type="number" min="0" step="any" placeholder="0" aria-label="${esc(a.nombre+" "+r+" "+tipo)}" data-celda="${i}-${az}" ${dividido?"readonly":""} value="${xs.length?Number((suma/(largo?a.altura||p().altura:1)).toFixed(5)):""}">${xs.length?boton("detalle-celda","↗","",`title="Ver tramos" data-clave="${coleccion}" data-indices="${xs.map(x=>s[coleccion].indexOf(x)).join(",")}"`):""}</div>`;
    })]);
    const resumen=(nombre,ms)=>{
      const f=Fachadas.resumen(s,ms);
      return [esc(nombre),...[f.bruto,f.ventanas,f.puertas,f.neto,f.wwr].map(v=>v==null?"—":n(v,true))];
    };
    const giros=[...new Set(s.muros.map(m=>((m.azimut+p().rotacion)%360+360)%360))].sort((a,b)=>a-b);
    const orientados=g=>s.muros.filter(m=>((m.azimut+p().rotacion)%360+360)%360===g);
    const sectores=giros.map(g=>[rumbo(g),Fachadas.resumen(s,orientados(g))]);
    const max=Math.max(1,...sectores.map(x=>x[1].bruto));
    return tarjeta("Fachadas por ambiente",`<div class="linea-botones">${["muro","ventana","puerta"].map((t,i)=>boton("matriz-tipo",["Muros","Ventanas","Puertas"][i],t===tipo?"primario":"",`data-tipo="${t}"`)).join("")}
      ${tipo==="muro"?boton("medida",largo?"Usar áreas":"Usar longitudes"):""}${boton("diagonal",diagonales?"4 orientaciones":"8 orientaciones")}</div>
      <p>${largo?"Longitud en m × altura del ambiente":"Superficie en m²"} · Ejes del plano · Giro del proyecto ${n(p().rotacion,true)}°</p>`+
      tabla(["Ambiente",...angulos.map(x=>x[1])],filas)+
      pista("Orientación, superficie y WWR","Usar la normal exterior del muro. El norte vale 0° y el este 90°. Medir el muro bruto con huecos. WWR = ventanas completas con marco / fachada bruta. Las puertas se descuentan del opaco.")+
      `<p class="bajada">Usar ↗ para las excepciones. Para dividir una cara, agregar otro tramo abajo con la misma orientación. Las celdas con varios tramos muestran la suma y se editan en el detalle. Los azimuts libres se editan en Muros exteriores.</p>`)+
      tarjeta("Balance de superficies",`<div class="dos"><div>${barras(sectores.map(([r,v])=>[r,v.bruto,v.ventanas]),max,"m²")}</div><p>Fachada bruta en verde oscuro y ventanas en lima. Orientaciones reales después del giro.</p></div>`+
      tabla(["Ambiente u orientación","Bruta m²","Ventanas m²","Puertas m²","Neta m²","WWR %"],[
        ...p().ambientes.map(a=>resumen(a.nombre,s.muros.filter(m=>m.ambiente===a.id))),
        ...giros.map(g=>resumen(rumbo(g),orientados(g))),resumen("Vivienda",s.muros)]))+
      (p().niveles===1?tarjeta("Una planta",boton("losa","Crear cubiertas planas faltantes")+" "+boton("terreno","Todo el piso sobre terreno"),
      "Aplicar solo si el área real coincide con la útil. Se conservan las cubiertas ya registradas. La opción de terreno reemplaza las áreas individuales. Verificar aleros y espesores."):"");
  }
  function barras(filas,max,unidad){
    return filas.map(([nombre,v,w])=>`<div class="renglon"><strong>${esc(nombre)}</strong><span>${n(v,true)}${w!=null?" / "+n(w,true):""} ${unidad}</span>
      <div><i style="width:${100*v/max}%"></i>${w!=null?`<i style="width:${100*w/max}%"></i>`:""}</div></div>`).join("");
  }
  function resumenEquipos(){
    const filas=p().ambientes.flatMap(a=>{
      const lista=Zonas.equiposAmbiente(p(),e(),a).filter(Zonas.instalado);
      return (lista.length?lista:[null]).map(x=>[esc(a.nombre),n(a.area,true),x?esc(x.nombre):"Sin equipo",x?esc(x.cantidad+" × "+x.capacidad+" "+x.unidad):"—",x?(()=>{try{return n(Zonas.copFrio(x),true)}catch{return "—"}})():"—",x?`${n(x.inicio)} h · ${n(x.horas,true)} h/día`:"—",x?n(x.frioC,true):"—"]);
    });
    return tarjeta("Equipos por ambiente",tabla(["Ambiente","m²","Equipo","Capacidad térmica","COP","Inicio · duración","Frío °C"],filas)+
      pista("Capacidad y potencia eléctrica","La capacidad es calor transferido por unidad de tiempo. Con COP 3, entregar 3 kW de frío requiere 1 kW eléctrico en régimen. El horario habilita el equipo. Las horas de marcha dependen de la carga."),"Un equipo compartido aparece en cada ambiente de su zona y se computa una sola vez.");
  }
  function panelAnual(){
    const {base,propuesta}=resultado;
    const servicio=propuesta.zonas?desglose("Comparabilidad del servicio de climatización",
      tabla(["Indicador","Convencional","Propuesta"],[
        ["Superficie climatizada (m²)",z=>z.horasProgramadas?z.area:0],
        ["Disponibilidad (horas-zona)",z=>z.horasProgramadas],["Funcionamiento (horas-zona)",z=>z.horasFuncionamiento],
        ["Demanda ideal (kWh térmicos)",z=>z.frioIdeal+z.calorIdeal],["Entrega (kWh térmicos)",z=>z.frio+z.calor],
        ["Demanda no satisfecha (kWh térmicos)",z=>z.noSatisfecha],["Fuera de consigna (horas-zona)",z=>z.horasInsatisfechas],
        ["Electricidad para climatización (kWh)",z=>z.electricidad]
      ].map(([k,f])=>[k,...[base,propuesta].map(s=>n(s.zonas.reduce((a,z)=>a+f(z),0),true))]))+
      "<p>El cálculo ideal conserva su propia evolución térmica. La demanda no satisfecha es un indicador de comparación por intervalo. No equivale a restar los totales anuales. Las horas simultáneas se suman por zona.</p>"):"";
    const zonas=propuesta.zonas?.map(z=>[z.ambientes.join(" + "),z.frioIdeal+z.calorIdeal])??[];
    return servicio+`<div class="dos">${tarjeta("Energía final anual",barras([["Convencional",base.anual.total],["Propuesta",propuesta.anual.total]],Math.max(1,base.anual.total,propuesta.anual.total),"kWh"))}
      ${zonas.length?tarjeta("Demanda útil por zona",barras(zonas,Math.max(1,...zonas.map(x=>x[1])),"kWh"),"Frío y calor ideales · propuesta"):""}</div>`+
      (baseAuto()?desglose("Evaluar estrategias por separado",boton("ensayar","Simular cada medida frente a la base")+`<div id="medidas"></div>`):"");
  }
  function ensayar(){
    const {base,propuesta,proyecto}=comparados;
    const filas=[["Muros","muros"],["Cubiertas","cubiertas"],["Aberturas","aberturas"],["Iluminación","luces"],["Agua caliente","acs"],...(multi()?[["Climatización","climas"]]:[])].map(([nombre,k])=>{
      const r=Evaluacion.calcular(estado,{proyecto,base,propuesta:{...base,[k]:propuesta[k]}});
      return [nombre,r.reduccion];
    });
    document.querySelector("#medidas").innerHTML="<p>Reducción anual estimada por medida. Los efectos interactúan y no se suman. Revisar el servicio térmico.</p>"+barras(filas.map(([t,v])=>[t+(v<0?" · aumento":" · ahorro"),Math.abs(v)]),Math.max(1,...filas.map(x=>Math.abs(x[1]))),"kWh");
  }

  const vistas = { proyecto, sistemas, envolvente, activos:climatizacion, resultados, validacion, biblioteca, clima, ayuda, avanzada };

  function render(foco = false) {
    navegacion();
    document.querySelector("#miga").textContent = paginas[pagina][1];
    panel.innerHTML = vistas[pagina]() + (["proyecto","envolvente","sistemas","activos"].includes(pagina) ?
      `<div id="indicadores-arriba">${metricas()}</div>` : "");
    const arriba = document.querySelector("#indicadores-arriba");
    if (arriba) panel.querySelector(".cabecera").after(arriba);
    detalleMes();
    mostrarVolumen();
    if (foco) {
      document.querySelector("main").focus();
      window.scrollTo(0, 0);
    }
  }
  function recalcular(completo = true) {
    calcular();
    if (completo) render();
    else {
      navegacion();
      const indicadoresArriba = document.querySelector("#indicadores-arriba");
      if (indicadoresArriba) indicadoresArriba.innerHTML = metricas();
      mostrarVolumen();
      const geometria=geometriaActual();
      panel.querySelectorAll("[data-huecos]").forEach(el=>{el.textContent=n(geometria[Number(el.dataset.huecos)]?.aberturas,true);});
      panel.querySelectorAll("[data-neto]").forEach(el => {
        el.textContent=n(geometria[Number(el.dataset.neto)]?.neto,true);
      });
      panel.querySelectorAll("[data-descriptor]").forEach(el=>{
        el.textContent=descriptor(el.dataset.descriptor.split(".")[1],get(el.dataset.descriptor));
      });
      panel.querySelectorAll("[data-reflectancia]").forEach(el => {
        const valor=get(el.dataset.reflectancia);
        el.textContent=Number.isFinite(valor) ? n(1-valor,true) : "—";
      });
    }
  }
  function abrirPagina(clave) {
    pagina = clave;
    document.querySelector("#lateral").classList.remove("abierto");
    document.querySelector("#menu").setAttribute("aria-expanded","false");
    render(true);
  }
  function guardarArchivo(nombre, contenido, mime = "application/json;charset=utf-8") {
    const blob = new Blob([contenido], {type:mime});
    const url = URL.createObjectURL(blob);
    const el = document.createElement("a");
    el.href = url;
    el.download = nombre;
    el.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const nombreArchivo = () => p().nombre.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
    .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "proyecto";
  const guardarJSON = (nombre, contenido) => guardarArchivo(nombre, JSON.stringify(contenido,null,2));
  function modal(titulo,cuerpo) {
    dialogo.innerHTML = `<div class="dialogo-cabecera"><h2>${titulo}</h2>${boton("cerrar","Cerrar")}</div>${cuerpo}`;
    if (!dialogo.open) dialogo.showModal();
  }
  function importacion(tipo) {
    modoArchivo = tipo;
    archivo.value = "";
    archivo.click();
  }
  function verificar() {
    if (!resultado) throw new Error(errorCalculo);
  }
  function nuevaFila(ruta) {
    if (ruta.includes(".capas")) return {material:b().materiales[0]?.id ?? "",espesor:0.05,r:b().materiales.length ? null : 0};
    const lista = get(ruta);
    const ambiente=p().ambientes.length===1?p().ambientes[0].id:"";
    const conSistemas = {azimut:0,area:0,hExterior:20,emisividad:0.9,ambiente};
    switch (ruta.split(".").at(-1)) {
      case "muros": return { ...conSistemas,absortancia:CasoLuque.base.muros[0].absortancia,sistema:sistemasPara("muro")[0]?.[0] ?? "",id:"m-"+Date.now(),nombre:"Muro "+(lista.length+1) };
      case "cubiertas": return { ...conSistemas,absortancia:CasoLuque.base.cubiertas[0].absortancia,sistema:sistemasPara("cubierta")[0]?.[0] ?? "",nombre:"Cubierta "+(lista.length+1),pendiente:0,tipoCubierta:"Plana",cielorraso:"No",entretecho:"",factorEntretecho:null,proyeccion:null };
      case "aberturas":
        if (!e().muros.length) throw new Error("Agregar primero un muro exterior.");
        return {nombre:"Abertura "+(lista.length+1),muro:e().muros[0].id,tipo:"ventana",area:0,
          u:5.7,fraccionVidrio:0.8,factorSolar:0.8,sombra:1,vidrio:"simple",sistemaAbertura:"",proteccion:"Sin protección",alcanceSolar:"vidrio",clasePuerta:"opaca"};
      case "ambientes": return Zonas.nuevaHabitacion(idNuevo("amb"),"Ambiente "+(lista.length+1));
      case "particiones": return {nombre:"Partición "+(lista.length+1),origen:"",destino:"",area:0,sistema:"",u:2,aireLs:0};
      case "aireAmbientes": return {...Zonas.nuevoAire(),ambiente};
      case "ventiladores": return {nombre:"Ventilador",cantidad:1,potencia:0,perfil:"ventilacionMecanica",ambiente:""};
      case "luces": return {nombre:"Luminaria",cantidad:1,potencia:0,perfil:"luzInterior",control:1,calor:1};
      case "equipos":
        return ruta.startsWith("biblioteca") ? {nombre:"Equipo",cantidad:1,potencia:0,perfil:"continuo",anual:null,
          eficiencia:null,fuenteEnergia:"electricidad",calor:1,estado:"pendiente de verificación",fuente:"Fuente por indicar"}
          : {nombre:"Equipo personalizado",cantidad:1,potencia:0,perfil:"continuo",anual:null,
            eficiencia:null,fuenteEnergia:"electricidad",calor:1};
      case "materiales": return {id:"mat-"+Date.now(),nombre:"Material",lambda:null,densidad:null,calor:null,
        espesor:null,r:null,estado:"pendiente de verificación",fuente:"Fuente por indicar",fecha:b().consulta ?? ""};
      case "sistemas": return {id:"sis-"+Date.now(),nombre:"Sistema",modo:"directa",u:1,rsi:0.13,rse:0.04,
        capas:[],estado:"ilustrativo",fuente:"Valor inicial editable"};
      default: throw new Error("Tipo de fila desconocido.");
    }
  }
  const idNuevo = prefijo=>prefijo+"-"+(globalThis.crypto?.randomUUID?.() ?? Date.now()+"-"+Math.random().toString(36).slice(2));
  function borrar(ruta, i) {
    const fila = get(ruta)[i];
    if (ruta.endsWith(".muros") && e().aberturas.some(a => a.muro === fila.id)) {
      throw new Error("Reasignar o quitar las aberturas de ese muro antes de eliminarlo.");
    }
    if (ruta === "biblioteca.sistemas" && [estado.base,estado.propuesta]
      .some(s => s.sistemaPiso===fila.id || s.patron?.muro===fila.id || s.patron?.cubierta===fila.id || s.aberturas.some(x=>x.sistemaAbertura===fila.id)
        || [...s.muros,...s.cubiertas,...s.particiones].some(x => x.sistema === fila.id))) {
      throw new Error("El sistema está en uso. Reasignar las superficies antes de eliminarlo.");
    }
    if (ruta==="proyecto.ambientes" && [estado.base,estado.propuesta].some(s=>
      [...s.muros,...s.cubiertas,...s.luces,...s.equipos,...s.ventiladores,...s.aireAmbientes].some(x=>x.ambiente===fila.id) ||
      s.particiones.some(x=>x.origen===fila.id||x.destino===fila.id) ||
      s.climas.some(x=>Zonas.ambienteEquipo(p(),x)?.id===fila.id))) {
      throw new Error("Reasignar las superficies, cargas y equipos antes de quitar el ambiente.");
    }
    if (ruta === "biblioteca.materiales" && b().sistemas.some(s => s.capas.some(c => c.material === fila.id))) {
      throw new Error("El material está en uso. Reasignar las capas antes de eliminarlo.");
    }
    get(ruta).splice(i,1);
  }
  function mostrarVolumen() {
    const el=panel.querySelector("[data-volumen]");
    const amb=multi()?Zonas.areas(p(),estado.propuesta):null;
    if (el) {
      const piso=amb?.piso ?? p().piso ?? (p().niveles===1?p().util:null);
      const V=amb?.volumen ?? (p().util>0 ? Motor.volumenProyecto(p()) : null);
      const diferencia=amb && p().util && Math.abs(amb.util-p().util)>Math.max(1,0.05*p().util);
      if(amb&&(!p().ambientes.length||p().ambientes.some(x=>!(x.area>0)))) el.textContent="Cargar los ambientes y sus áreas en la etapa 3 para obtener las superficies y el volumen.";
      else el.textContent=(amb?`Útil registrada ${n(amb.util,true)} m² · Climatizada ${n(amb.climatizada,true)} m² · `:"")
        +"Volumen interior "+n(V,true)+" m³ · Piso sobre terreno "+n(piso,true)+" m²"
        +(diferencia?" · Revisar la diferencia frente al área útil general guardada.":"")
        +(amb&&amb.util>p().construida&&p().construida>0?" · El área útil registrada supera la construida.":"");
    }
    const a=panel.querySelector("[data-ubicacion-aviso]");
    if (a) a.textContent=p().climaUbicacion===p().ubicacion && p().ubicacion ?
      "Estación confirmada para "+p().ubicacion+"." : "Verificar la representatividad. Cambiar la ubicación conserva la estación.";
    panel.querySelectorAll("[data-vol-amb]").forEach(node=>{
      node.textContent=n(Zonas.volumen(p().ambientes[Number(node.dataset.volAmb)],p()),true);
    });
    panel.querySelectorAll("[data-resumen-aire]").forEach(node=>{node.textContent=resumenAire(node.dataset.resumenAire);});
  }
  function actualizarVista() {
    const scroll=[...panel.querySelectorAll(".tabla")].map(x=>x.scrollLeft);
    const abiertos=[...panel.querySelectorAll("details")].map(e=>e.open);
    recalcular();
    panel.querySelectorAll("details").forEach((e,i)=>{e.open=Boolean(abiertos[i]);});
    panel.querySelectorAll(".tabla").forEach((x,i)=>{x.scrollLeft=scroll[i]??0;});
  }
  function preparar(d) {
    if(d.proyecto.nombre==="Casa Patio · 80 m²") d.proyecto.nombre="Vivienda didáctica de 80 m²";
    d.proyecto.tipologia ??= "Vivienda unifamiliar";
    d.proyecto.modoTermico ??= "global";
    d.proyecto.ambientes ??= [];
    d.proyecto.modoParticiones ??= Zonas.modalidad(d);
    d.biblioteca.convencional ??= structuredClone(ConvencionalParaguay);
    d.biblioteca.aberturas ??= structuredClone(FichasAberturas);
    for (const x of [d.base,d.propuesta]) {
      x.patron ??= {muro:x.muros[0]?.sistema??"muro-base",cubierta:x.cubiertas[0]?.sistema??"techo-base",ventana:0,puerta:0};
      x.sistemaPiso ??= "";
      x.aire ??= {...Zonas.nuevoAire(),tipo:"legado"};
      for (const k of ["aireAmbientes","particiones","climas","ventiladores"]) x[k] ??= [];
      for (const equipo of x.climas) {
        equipo.ambiente ??= Zonas.ambienteEquipo(d.proyecto,equipo)?.id ?? "";
        equipo.marca ??= "";
        equipo.modelo ??= "";
        equipo.potenciaNominal ??= null;
        equipo.unidadFrio ??= "COP";
        if (equipo.eficienciaFrio===undefined) equipo.eficienciaFrio=equipo.copFrio;
      }
      prepararACS(x.acs);
      for (const m of x.muros) m.ambiente ??= "";
      for (const c of x.cubiertas) {
        c.ambiente ??="";
        c.entretecho ??="";
        c.cielorraso ??="No";
        c.factorEntretecho ??=null;
        c.proyeccion ??=null;
      }
      for (const l of [...x.luces,...x.equipos,...x.ventiladores]) l.ambiente ??= "";
      x.capacidadEquipo ??= null;
      x.potenciaEquipo ??= null;
      x.cubiertas.forEach(c=>{c.tipoCubierta ??= c.pendiente ? "Inclinada" : "Plana";});
      x.aberturas.forEach(a=>{
        a.marco ??= "";
        a.sistemaAbertura ??= "";
        a.alcanceSolar ??= "vidrio";
        a.clasePuerta ??= clasePuerta(a);
        a.vidrio ??= a.tipo==="ventana" && a.u===5.7 && a.factorSolar===0.8 ? "simple" : "personalizado";
        a.proteccion ??= a.sombra===1 ? "Sin protección" : "Otra";
      });
    }
    for (const x of d.biblioteca.materiales) x.fecha ??= d.biblioteca.consulta ?? "";
    return d;
  }
  function cambiarModo(modo) {
    if (p().tipoComparacion!==modo && baseAuto() && comparados?.base) estado.base=structuredClone(comparados.base);
    p().tipoComparacion=modo;
    p().baseAutomatica=modo==="fijo";
    if (modo==="estrategia") p().ensayo ??= {clave:multi()?"frioZona":"frio",indice:0,valor:null};
    escenario="propuesta";
    recalcular();
  }
  function mostrarSistema() {
    const s=estado.borrador;
    modal(sistemaEdicion.indice==null ? "Crear sistema constructivo" : "Editar sistema constructivo",campos("borrador",[
      ["nombre","Nombre"],["tipo","Aplicación","",[["","General"],["muro","Muro"],["cubierta","Cubierta"],["piso","Piso"],["particion","Partición interior"],["abertura","Ventana o puerta"]]],
      ["modo","Definición","",[["directa","U directa"],["capas","Capas y resistencias"]]],...(s.modo==="directa" ? [["u","Transmitancia U (W/(m²·K))"]] : [])])
      + (s.modo==="capas" ? tabla(["Material","Espesor (m)","R directa (m²·K/W)",""],s.capas.map((_,i)=>{
        const ruta="borrador.capas."+i;
        return [control(ruta+".material","Material", [["","R declarada"], ...b().materiales.map(m=>[m.id,m.nombre])]),
          control(ruta+".espesor","Espesor"),control(ruta+".r","Resistencia declarada"),
          boton("capa-quitar","Quitar","quitar",`data-indice="${i}"`)];
      })) + boton("capa-agregar","+ Agregar capa") + desglose("Resistencias superficiales",campos("borrador",[
        ["rsi","R interior (m²·K/W)"],["rse","R exterior (m²·K/W)"]])) : "")
      + desglose("Fuente y revisión",campos("borrador",fuentesCampos))
      + `<div class="linea-botones">${boton("guardar-sistema","Guardar sistema","primario")}
        ${sistemaEdicion.indice==null ? "" : boton("eliminar-sistema","Quitar sistema","quitar")}</div>`);
  }
  let sistemaEdicion, plantillaEdicion;
  function abrirSistema(indice,ruta,tipo="") {
    sistemaEdicion={indice,ruta};
    estado.borrador=indice==null ? {...nuevaFila("biblioteca.sistemas"),tipo,fecha:b().consulta ?? ""}
      : {...structuredClone(b().sistemas[indice]),tipo:tipoSistema(b().sistemas[indice]),fecha:b().sistemas[indice].fecha ?? b().consulta ?? ""};
    mostrarSistema();
  }
  function fichaPlantilla(tipo,indice) {
    plantillaEdicion={tipo,indice};
    const inicial=bibliotecaActiva(tipo)[indice] ?? bibliotecaActiva(tipo)[0] ?? (tipo==="equipos" ? nuevaFila("biblioteca.equipos") : PlantillasActivas[tipo][0]);
    estado.borrador={...structuredClone(inicial),fecha:inicial.fecha ?? b().consulta ?? ""};
    if (indice==null) estado.borrador.nombre="Equipo personalizado";
    let defs;
    if (tipo==="frio") defs=[["modoFrio","Unidad de frío","",Motor.tiposEficiencia],["eficienciaFrio","Eficiencia de frío"],["modoCalor","Unidad de calor","",Motor.tiposEficiencia],
      ["eficienciaCalor","Eficiencia de calor"],["capacidadEquipo","Capacidad térmica nominal (kW)"],["potenciaEquipo","Potencia eléctrica nominal (kW)"]];
    else if (tipo==="acs") {
      prepararACS(estado.borrador);
      defs=[["tipoACS","Sistema","",tiposACS],["eficiencia","Eficiencia"],["solar","Fracción solar (si aplica)"],["energia","Fuente de energía","",Motor.flex]];
    } else if (tipo==="ventiladores") defs=[["potencia","Potencia eléctrica (W)"],["cantidad","Cantidad"],["perfil","Perfil","",perfiles()]];
    else defs=[["cantidad","Cantidad"],["potencia","Potencia (W)"],["perfil","Perfil","",perfiles()],["calor","Fracción sensible"],
      ...(tipo==="equipos" ? [["anual","Etiqueta anual (kWh/año)"],["fuenteEnergia","Fuente","",Motor.flex]] : [["control","Control (0–1)"]])];
    modal("Ficha · "+equipoLabels[tipo],campos("borrador",[["nombre","Nombre"],...defs])
      +desglose("Fuente y revisión",campos("borrador",fuentesCampos))+
      `<div class="linea-botones">${boton("guardar-plantilla","Guardar ficha","primario")}
      ${indice==null?"":boton("eliminar-plantilla","Quitar ficha","quitar")}</div>`);
  }
  function guardarPlantillas(quitar=false) {
    const {tipo,indice}=plantillaEdicion;
    const filas=structuredClone(bibliotecaActiva(tipo));
    const x=estado.borrador;
    if (!quitar && !x.nombre.trim()) throw new Error("Ingresar el nombre del equipo.");
    if (quitar) filas.splice(indice,1);
    else if (indice==null) filas.push(x);
    else filas[indice]=x;
    if (tipo==="equipos") {
      Motor.validarBiblioteca({...b(),equipos:filas});
      b().equipos=filas;
    } else {
      if (!quitar) {
        const prueba=structuredClone(estado.propuesta);
        if (tipo==="frio") Object.assign(prueba,x);
        else if (tipo==="acs") Object.assign(prueba.acs,x,{solar:x.solar??0});
        else if (tipo==="ventiladores") prueba.ventiladores=[x];
        else prueba.luces=[x];
        Motor.validarEscenario(prueba,p(),b());
      }
      b().plantillas ??= {};
      b().plantillas[tipo]=filas;
    }
    dialogo.close(); actualizarVista();
  }
  let siguientePerfil = 0;
  function editarHorario(el) {
    const horas=el.valueAsNumber;
    if (!(horas>=0 && horas<=24)) throw new Error("Ingresar entre 0 y 24 horas diarias.");
    const ruta=el.dataset.horario;
    const esClima=!ruta.includes(".");
    if (esClima && !Number.isInteger(horas)) throw new Error("Climatización usa horas enteras.");
    const x=esClima ? null : get(ruta);
    let nombre=esClima ? "climatizacion" : x.perfil;
    if (!esClima) {
      do { nombre="uso_"+(++siguientePerfil); } while (Object.hasOwn(p().perfiles,nombre));
      x.perfil=nombre;
    }
    const inicio=Number(el.dataset.inicio);
    p().perfiles[nombre]=Array.from({length:24},(_,h)=>Math.max(0,Math.min(1,horas-((h-inicio+24)%24))));
    actualizarVista();
  }
  function estrategiasResumen(base=comparados?.base,z=comparados?.propuesta,bib=b(),datos=p()) {
    if (!base || !z) return "";
    const areas=(s,k)=>s[k].reduce((a,x)=>a+x.area,0);
    const muestra=(s,k)=>s[k].map(x=>{
      const sis=bib.sistemas.find(c=>c.id===x.sistema);
      let u;
      try {u=Motor.transmitancia(sis,bib.materiales);} catch {u=null;}
      return esc(sis?.nombre ?? "Sistema pendiente")+" · U "+n(u,true)+" · α "+n(x.absortancia,true);
    }).filter((x,i,list)=>list.indexOf(x)===i).join("<br>") || "—";
    const aberturas=s=>s.aberturas.map(x=>`U ${n(x.u,true)} · g ${n(x.factorSolar,true)} · sombra ${n(x.sombra,true)}`)
      .filter((x,i,list)=>list.indexOf(x)===i).join("<br>") || "—";
    const servicios=`${n(datos.personas,true)} ocupantes · ${n(datos.climatizada,true)} m² climatizados · ${n(datos.consignaFrio,true)}/${n(datos.consignaCalor,true)} °C`;
    const filas=[
      ["Ocupación y consignas generales",servicios,servicios],
      ...(datos.modoTermico==="ambientes"?[
        ["Particiones interiores",...[base,z].map(s=>datos.modoParticiones==="estandar"?"Estándar · sin intercambio":"Avanzada · "+(s.particiones?.length??0)+" contactos")],
        ["Área climatizada (m²)",n(Zonas.areas(datos,base).climatizada,true),n(Zonas.areas(datos,z).climatizada,true)],
        ["Equipos y horarios por ambiente",...[base,z].map(s=>s.climas.filter(Zonas.instalado).map(x=>
          esc(Zonas.ambienteEquipo(datos,x)?.nombre)+" · "+esc(x.nombre)+" · "+n(x.cantidad,true)+" × "+n(x.capacidad,true)+" "+esc(x.unidad)+
          " · COP equiv. "+n(Zonas.copFrio(x),true)+" · "+n(x.horas)+" h desde "+n(x.inicio)+":00 · "+n(x.frioC,true)+" °C · "+
          Zonas.diasEquipo(x).map(i=>Zonas.dias[i]).join(" ")).join("<br>") || "—")]
      ]:[]),
      ["Geometría · muro / cubierta / huecos (m²)", ...[base,z].map(s=>["muros","cubiertas","aberturas"].map(k=>n(areas(s,k),true)).join(" / "))],
      ["Muros",muestra(base,"muros"),muestra(z,"muros")],["Cubiertas",muestra(base,"cubiertas"),muestra(z,"cubiertas")],
      ["Aberturas",aberturas(base),aberturas(z)],
      ["Infiltración / higiene / mecánica (ren/h)",...[base,z].map(s=>[s.infiltracion,s.higiene,s.mecanica].map(x=>n(x,true)).join(" / "))],
      ...(datos.modoTermico==="ambientes"?[]:[["Refrigeración / calefacción",...[base,z].map(s=>esc(s.modoFrio)+" "+n(s.eficienciaFrio,true)+" / "+esc(s.modoCalor)+" "+n(s.eficienciaCalor,true))]]),
      ["Iluminación instalada (W)",...[base,z].map(s=>n(s.luces.reduce((a,l)=>a+l.potencia*l.cantidad,0),true))],
      ["Electrodomésticos",...[base,z].map(s=>s.equipos.map(x=>esc(x.nombre)+" ×"+n(x.cantidad,true)+(x.anual!=null ? " · "+n(x.anual,true)+" kWh/año" : " · "+n(x.potencia,true)+" W")).join("<br>") || "—")],
      ["Agua caliente",...[base,z].map(s=>n(s.acs.litrosPersonaDia,true)+" L/persona·día · "+n(s.acs.usoC,true)+" °C · "+n(100*s.acs.solar,true)+" % solar · "+esc(s.acs.energia))],
    ];
    return tarjeta("Estrategias y parámetros compartidos",tabla(["Parámetro","Caso convencional","Caso propuesto","Relación"],
      filas.map(([k,a,z])=>[k,a,z,a===z?"Coincide":"Cambia"])),
      "El clima y el registro de ocupación se comparten. Revisar las diferencias de envolvente, equipos, horario y consigna antes de comparar.");
  }

  function prepararACS(x) {
    x.tipoACS ??= x.solar>0?"solar":x.energia==="glp"?"gas":x.eficiencia>1?"bomba":"ducha";
    x.origenSolar ??= "Supuesto";
    x.usuarios ??=null;
  }
  const clasePuerta = x=>x.fraccionVidrio===1?"total":x.fraccionVidrio>0?"parcial":"opaca";
  function cambiarACS(ruta,valor) {
    const x=get(ruta);
    const anterior=x.tipoACS;
    x.tipoACS=valor;
    if (valor==="solar") {
      if (anterior!=="solar") x.solar=null;
    } else x.solar=0;
    if (valor==="gas") x.energia="glp";
    else if (["ducha","termo","bomba"].includes(valor)) x.energia="electricidad";
  }
  function verFila(ruta,i) {
    const x=panel.querySelector(`[data-fila="${ruta}.${i}"]`);
    if (x) {for(let t=x.parentElement;t;t=t.parentElement) if(t.tagName==="DETAILS") t.open=true; x.open=true;x.scrollIntoView({block:"nearest"});}
  }
  function cambiarModelo(valor) {
    const elegidas=Zonas.areas(p(),estado.propuesta);
    if (valor==="global") {
      if (p().util==null && elegidas.util>0) p().util=elegidas.util;
      if (p().climatizada==null && elegidas.util>0) p().climatizada=elegidas.climatizada;
    }
    p().modoTermico=valor;
    if (p().ensayo && ["frio","frioZona"].includes(p().ensayo.clave)) {
      p().ensayo={clave:multi()?"frioZona":"frio",indice:0,valor:null};
    }
    actualizarVista();
  }
  let fichaAberturaIndice, equipoParaCopiar;
  function editarFichaAbertura(indice) {
    fichaAberturaIndice=indice;
    estado.borrador=structuredClone(b().aberturas[indice] ?? FichasAberturas[0]);
    estado.borrador.fecha ??=b().consulta??"";
    if (indice==null) estado.borrador.nombre="Nueva abertura";
    modal("Ficha de abertura",campos("borrador",[["nombre","Nombre"],["tipo","Tipo","",tiposAbertura],
      ["u","Transmitancia (W/(m²·K))"],["factorSolar","Factor solar"],["alcanceSolar","Alcance","",[["vidrio","Solo vidrio"],["conjunto","Abertura completa"]]],
      ["fraccionVidrio","Fracción vidriada"]])+desglose("Procedencia",campos("borrador",fuentesCampos))+
      `<div class="linea-botones">${boton("guardar-ficha-abertura","Guardar ficha","primario")}
        ${indice==null?"":boton("quitar-ficha-abertura","Quitar ficha","quitar")}</div>`);
  }
  function seleccionarEstacion(id) {
    const datos=estaciones.find(([x])=>x.id===id)?.[0];
    if (!datos) return;
    estado.clima=structuredClone(datos);
    p().climaUbicacion=p().ubicacion;
    actualizarVista();
  }
  function ambienteClima(id) {
    const ambiente=p().ambientes.find(x=>x.id===id);
    if (!ambiente) throw new Error("Seleccionar un ambiente registrado.");
    return ambiente;
  }
  function agregarEquipo(ambiente,ficha={}) {
    const equipo=Zonas.nuevoClima(idNuevo("split"),Zonas.claveZona(ambiente),p());
    e().climas.push({...equipo,ambiente:ambiente.id,marca:ficha.marca??"",modelo:ficha.modelo??"",
      nombre:ficha.nombre??equipo.nombre,tecnologia:ficha.tecnologia??(ficha.nombre&&!ficha.nombre.toLowerCase().includes("inverter")?"Convencional":"Inverter"),
      potenciaNominal:ficha.potenciaEquipo??null,capacidad:ficha.capacidadEquipo??null,unidad:ficha.capacidadEquipo==null?"BTU/h":"kW",
      unidadFrio:ficha.modoFrio??"COP",eficienciaFrio:ficha.eficienciaFrio??equipo.copFrio,
      copCalor:ficha.eficienciaCalor==null?equipo.copCalor:Motor.rendimiento(ficha.modoCalor,ficha.eficienciaCalor)});
  }
  function cambiarCondicion(id,condicion) {
    const ambiente=ambienteClima(id);
    if (condicion==="compartido") {
      const destinos=p().ambientes.filter(x=>Zonas.claveZona(x)!==Zonas.claveZona(ambiente));
      if (!destinos.length) throw new Error("Registrar otro ambiente para compartir la climatización.");
      modal("Compartir climatización",`<div class="linea-botones">${destinos.map(x=>boton("compartir-clima",esc(x.nombre),"",
        `data-ambiente="${esc(id)}" data-destino="${esc(x.id)}"`)).join("")}</div>`);
      return;
    }
    ambiente.grupo="";
    const propios=Zonas.equiposAmbiente(p(),e(),ambiente);
    if (condicion==="sin") propios.forEach(x=>{x.habilitado=false;});
    else if (condicion==="individual") {
      if (!propios.length) agregarEquipo(ambiente);
      const preferido=propios.find(Zonas.instalado)??propios[0];
      if (preferido) {
        propios.forEach(x=>{x.habilitado=x===preferido;});
        preferido.cantidad=1;
      }
    } else {
      let cantidad=propios.filter(Zonas.instalado).reduce((t,x)=>t+x.cantidad,0);
      for (const x of propios.filter(x=>!Zonas.instalado(x))) {
        if (cantidad>=2) break;
        x.habilitado=true;
        cantidad+=x.cantidad;
      }
      for (let i=cantidad;i<2;i++) agregarEquipo(ambiente);
    }
    actualizarVista();
  }
  const acciones = {
    publicacion:el=>{documento=el.dataset.doc;abrirPagina("ayuda");},
    capitulo:el=>{documento="guia-aplicacion";abrirPagina("ayuda");document.getElementById("guia"+el.dataset.cap)?.scrollIntoView();},
    ejemplo:()=>{estado=preparar(Fachadas.ejemplo());escenario="propuesta";calcular();abrirPagina("proyecto");},
    ensayar,
    "matriz-tipo":el=>{tipoMatriz=el.dataset.tipo; actualizarVista();},
    medida:()=>{longitudes=!longitudes;actualizarVista();},
    diagonal:()=>{diagonales=!diagonales;actualizarVista();},
    "detalle-celda":el=>{for(const i of el.dataset.indices.split(",")) verFila(eRuta(el.dataset.clave),Number(i));},
    losa:()=>{
      if(p().ambientes.some(a=>!(a.area>0))) throw Error("Completar las superficies útiles.");
      for(const a of p().ambientes) if(!e().cubiertas.some(c=>c.ambiente===a.id)) e().cubiertas.push(Fachadas.techo(a,e()));
      actualizarVista();
    },
    terreno:()=>{for(const a of p().ambientes) a.piso=null;actualizarVista();},
    "ver-fila": el=>verFila(el.dataset.lista,Number(el.dataset.indice)),
    "confirmar-estacion": () => {p().climaUbicacion=p().ubicacion; mostrarVolumen();},
    "duplicar-ambiente": el => {
      const x=structuredClone(p().ambientes[Number(el.dataset.indice)]);
      p().ambientes.push({...x,id:idNuevo("amb"),nombre:x.nombre+" (copia)",grupo:"",ocupantes:0});
      actualizarVista(); verFila("proyecto.ambientes",p().ambientes.length-1);
    },
    "calcular-faldon": el=>{
      const x=get(el.dataset.lista);
      if (!(x.proyeccion>=0&&x.proyeccion!==null&&x.pendiente>=0&&x.pendiente<90)) throw new Error("Ingresar proyección y una pendiente menor que 90°.");
      x.area=x.proyeccion/Math.cos(Unidades.grados(x.pendiente));
      actualizarVista();
    },
    "guardar-perfiles-referencia": ()=>{
      b().convencional.perfiles=structuredClone(p().perfiles);
      anunciar("Perfiles guardados en la biblioteca del proyecto."); actualizarVista();
    },
    "aplicar-perfiles-referencia": ()=>{
      Object.assign(p().perfiles,structuredClone(b().convencional.perfiles??CasoLuque.proyecto.perfiles));
      anunciar("Perfiles de referencia aplicados."); actualizarVista();
    },
    "aire-ejemplo": () => { Object.assign(e(),b().convencional.aire); actualizarVista(); },
    "agregar-equipo-ambiente": el=>{
      agregarEquipo(ambienteClima(el.dataset.ambiente));
      actualizarVista(); verFila(eRuta("climas"),e().climas.length-1);
    },
    "alternar-equipo": el=>{
      const x=e().climas[Number(el.dataset.indice)];
      x.habilitado=!Zonas.instalado(x);
      actualizarVista();
    },
    "separar-ambiente": el=>{ambienteClima(el.dataset.ambiente).grupo="";actualizarVista();},
    "compartir-clima": el=>{
      const a=ambienteClima(el.dataset.ambiente), d=ambienteClima(el.dataset.destino);
      const grupo=d.grupo?.trim()||"Compartido con "+d.nombre+" ("+d.id.slice(-6)+")";
      a.grupo=d.grupo=grupo;
      dialogo.close(); actualizarVista();
    },
    "copiar-equipo-zona": el => {
      equipoParaCopiar=Number(el.dataset.indice);
      const original=e().climas[equipoParaCopiar];
      const disponibles=p().ambientes.filter(x=>Zonas.claveZona(x)!==Zonas.zonaEquipo(p(),original));
      if (!disponibles.length) throw new Error("Registrar un ambiente de otra zona para copiar este equipo.");
      modal("Copiar equipo y horario",`<div class="linea-botones">${disponibles.map(a=>boton("copiar-zona-destino",esc(a.nombre),"",`data-ambiente="${esc(a.id)}"`)).join("")}</div>`);
    },
    "copiar-zona-destino": el=>{
      const x=structuredClone(e().climas[equipoParaCopiar]);
      const destino=ambienteClima(el.dataset.ambiente);
      e().climas.push({...x,id:idNuevo("split"),ambiente:destino.id,zona:Zonas.claveZona(destino)});
      dialogo.close(); actualizarVista(); verFila(eRuta("climas"),e().climas.length-1);
    },
    "elegir-abertura": el=>{
      const ruta=el.dataset.lista;
      modal("Elegir ficha de abertura",`<div class="linea-botones">${b().aberturas.map((x,i)=>
        boton("aplicar-abertura",esc(x.nombre),"",`data-lista="${ruta}" data-indice="${i}"`)).join("")}
        ${boton("editar-abertura","Crear ficha","secundario")}</div>`);
    },
    "aplicar-abertura": el=>{
      const a=get(el.dataset.lista);
      const {u,tipo,factorSolar,alcanceSolar,fraccionVidrio}=b().aberturas[Number(el.dataset.indice)];
      Object.assign(a,{u,tipo,factorSolar,alcanceSolar,fraccionVidrio,sistemaAbertura:"",vidrio:"personalizado"});
      a.clasePuerta=clasePuerta(a);
      dialogo.close(); actualizarVista();
    },
    "editar-abertura": el=>editarFichaAbertura(el.dataset.indice==null?null:Number(el.dataset.indice)),
    "guardar-ficha-abertura": ()=>{
      const x=estado.borrador;
      if (!x.nombre.trim()||![x.u,x.factorSolar,x.fraccionVidrio].every(Number.isFinite)||x.u<0
          ||[x.factorSolar,x.fraccionVidrio].some(v=>v<0||v>1)) throw new Error("Completar los datos de la abertura.");
      if (fichaAberturaIndice==null) b().aberturas.push(x);
      else b().aberturas[fichaAberturaIndice]=x;
      dialogo.close(); actualizarVista();
    },
    "quitar-ficha-abertura": ()=>{b().aberturas.splice(fichaAberturaIndice,1);dialogo.close();actualizarVista();},
    "exportar-zonas": ()=>{
      verificar();
      const columnas=["escenario","zona","ambientes","area_m2","equipos","capacidad_W","refrigeracion_entregada_kWh","calefaccion_entregada_kWh",
        "electricidad_climatizacion_kWh","pico_frio_W","pico_calor_W","horas_no_satisfechas","desviacion_max_C","intercambio_kWh",
        "demanda_frio_kWh","demanda_calor_kWh","pico_demanda_W","horas_programadas","horas_en_marcha","demanda_no_satisfecha_kWh"];
      const filas=["base","propuesta"].flatMap(k=>resultado[k].zonas.map(z=>[k,z.nombre,z.ambientes.join(", "),z.area,z.equipos,z.capacidadW,
        z.frio,z.calor,z.electricidad,z.picoFrioW,z.picoCalorW,z.horasInsatisfechas,z.desviacionMaxC,z.intercambio,
        z.frioIdeal,z.calorIdeal,z.picoDemandaW,z.horasProgramadas,z.horasFuncionamiento,z.noSatisfecha]));
      guardarArchivo(nombreArchivo()+"-zonas.csv",Proyectos.csv([columnas,...filas]),"text/csv;charset=utf-8");
    },
    pagina: el => abrirPagina(el.dataset.pagina),
    validacion: () => abrirPagina("validacion"),
    mes: el => { mesActivo = Number(el.dataset.mes); detalleMes(); },
    escenario: el => { escenario = el.dataset.escenario; render(); if (pagina==="resultados") panel.querySelector(".memoria-datos").open=true; },
    guardar: () => { verificar(); Proyectos.guardar(localStorage,estado); anunciar("Proyecto guardado en este navegador."); },
    abrir: () => {
      let lista = [];
      try { lista = Proyectos.leer(localStorage).proyectos; } catch { anunciar("Guardado local inaccesible. Es posible importar un JSON.",true); }
      modal("Abrir proyecto", `<div class="linea-botones">${boton("nuevo","Nuevo proyecto")}
        ${boton("caso","Abrir vivienda histórica de Luque")}${boton("duplicar","Duplicar proyecto actual")}
        ${boton("importar-proyecto","Importar JSON","primario")}${boton("configuracion","Configuración general")}</div>
        ${lista.length ? tabla(["Proyectos guardados",""],lista.map((a,i)=>[esc(a.proyecto.nombre),
          boton("abrir-guardado","Abrir","",`data-indice="${i}"`)])) : "<p class='bajada'>Todavía no hay proyectos guardados en este navegador.</p>"}`);
    },
    cerrar: () => dialogo.close(),
    exportar: () => modal("Exportar",`<div class="linea-botones">${boton("exportar-proyecto","Proyecto JSON","primario")}
      ${boton("memoria","Resultados y memoria CSV")}${boton("exportar-biblioteca","Biblioteca JSON")}</div>`),
    "exportar-proyecto": () => { verificar(); guardarJSON(nombreArchivo()+".json",Proyectos.empaquetar(estado)); },
    "exportar-biblioteca": () => { Motor.validarBiblioteca(b()); guardarJSON("biblioteca-energia-py.json",b()); },
    "exportar-clima": () => guardarJSON("clima-"+estado.clima.id+".json",estado.clima),
    "importar-biblioteca": () => importacion("biblioteca"),
    "importar-proyecto": () => importacion("proyecto"),
    "importar-clima": () => importacion("clima"),
    memoria: () => { verificar(); guardarArchivo(nombreArchivo()+"-memoria.csv",Proyectos.memoriaCSV(resultado),"text/csv;charset=utf-8"); },
    nuevo: () => {
      let d;
      try { d=Proyectos.leer(localStorage).predeterminados; } catch { d=null; }
      estado=preparar(Evaluacion.nuevoProyecto(d ? Proyectos.abrir(d).estado : undefined));
      escenario="propuesta"; dialogo.close(); calcular(); abrirPagina("proyecto");
    },
    caso: () => {
      estado=preparar(Proyectos.duplicar(Proyectos.nuevo())); escenario="propuesta";
      dialogo.close(); calcular(); abrirPagina("proyecto");
    },
    "caso-ambientes": () => {
      estado=preparar(LuqueAmbientes()); escenario="propuesta";
      dialogo.close(); calcular(); abrirPagina("resultados");
    },
    duplicar: () => { estado=Proyectos.duplicar(estado); dialogo.close(); recalcular(); anunciar("Copia creada. Guardala para conservarla."); },
    "abrir-guardado": el => {
      escenario="propuesta";
      const d = Proyectos.abrir(Proyectos.leer(localStorage).proyectos[Number(el.dataset.indice)]);
      estado = preparar(d.estado);
      dialogo.close(); recalcular(); abrirPagina("resultados");
      if (d.motorOrigen !== (multi()?Multizona.version:Motor.version)) anunciar("Proyecto guardado con otra versión del motor. Revisar el cálculo actual.", true);
    },
    "agregar-perfil": () => modal("Agregar perfil", `<label class="campo">Nombre del perfil
      <input id="nuevo-perfil" type="text" maxlength="40" placeholder="Ejemplo: cocina_nueva"></label>
      <div class="linea-botones">${boton("crear-perfil","Crear perfil","primario")}</div>`),
    "crear-perfil": () => {
      const nombre = dialogo.querySelector("#nuevo-perfil").value.trim();
      if (!Motor.nombrePerfilValido(nombre) || Object.hasOwn(p().perfiles,nombre)) {
        anunciar("Usar un identificador único que empiece con letra y contenga letras, números, guiones o subguiones.",true);
        return;
      }
      p().perfiles[nombre] = Array(24).fill(0);
      dialogo.close(); recalcular();
      const seccion=[...panel.querySelectorAll("details")].find(el => el.querySelector('[data-accion="agregar-perfil"]') && el.querySelector("summary")?.textContent==="Perfiles de 24 horas");
      if (seccion) { seccion.open=true; seccion.parentElement.closest("details").open=true; }
      anunciar("Perfil agregado. Ingresar sus fracciones horarias.");
    },
    "configurar-estrategia": () => cambiarModo("estrategia"),
    "personalizar-base": () => { cambiarModo("personalizado"); escenario="base"; abrirPagina("envolvente"); },
    "restaurar-perfiles": () => {
      Object.assign(p().perfiles, structuredClone(CasoLuque.proyecto.perfiles)); actualizarVista();
      anunciar("Perfiles residenciales de Luque cargados.");
    },
    configuracion: () => modal("Configuración general",`<div class="linea-botones">
      ${boton("guardar-predeterminados","Usar proyecto como predeterminado")}${boton("restaurar-predeterminados","Restaurar predeterminados")}
      ${boton("exportar-proyecto","Respaldar proyecto JSON")}${boton("exportar-biblioteca","Respaldar biblioteca JSON")}
      ${boton("importar-biblioteca","Importar biblioteca JSON")}</div><p>Los guardados existentes conservan sus datos.</p>`),
    "guardar-predeterminados": () => { verificar(); Proyectos.guardarPredeterminados(localStorage,estado); anunciar("Predeterminados guardados."); },
    "restaurar-predeterminados": () => { Proyectos.guardarPredeterminados(localStorage,null); anunciar("Predeterminados originales restaurados."); },
    "original-clima": () => seleccionarEstacion(ClimaIncluido.id),
    "elegir-plantilla": el => {
      const {tipo,ambiente}=el.dataset;
      const destino=tipo==="frio"&&multi()?ambienteClima(ambiente):null;
      const filas=bibliotecaActiva(tipo);
      modal(destino?"Elegir equipo para "+destino.nombre:"Elegir · "+equipoLabels[tipo],`<div class="linea-botones">${filas.map((x,i)=>
        boton("aplicar-plantilla",esc(x.nombre),"",`data-tipo="${tipo}" data-indice="${i}" data-ambiente="${esc(ambiente??"")}"`)).join("")}
        ${boton("editar-plantilla","Crear ficha personalizada","secundario",`data-tipo="${tipo}"`)}</div>`);
    },
    "aplicar-plantilla": el => {
      const {tipo,indice}=el.dataset;
      const x=structuredClone(bibliotecaActiva(tipo)[Number(indice)]);
      if (tipo==="frio" && multi()) {
        agregarEquipo(ambienteClima(el.dataset.ambiente),x);
      } else if (tipo==="frio") {
        const {nombre,fuente,estado,fecha,...datos}=x;
        Object.assign(e(),datos,{nombreClima:nombre});
      } else if (tipo==="acs") {
        const {usuarios,litrosPersonaDia,entradaC,usoC}=e().acs;
        Object.assign(e().acs,x,{usuarios,litrosPersonaDia,entradaC,usoC});
        if (!x.tipoACS) e().acs.tipoACS=undefined;
        prepararACS(e().acs);
      } else e()[tipo].push({...x,ambiente:""});
      dialogo.close(); actualizarVista(); if (tipo==="frio"&&multi()) verFila(eRuta("climas"),e().climas.length-1);
      anunciar("Equipo aplicado al caso "+(escenario==="base"?"base.":"propuesto."));
    },
    "editar-plantilla": el => fichaPlantilla(el.dataset.tipo,el.dataset.indice===undefined ? null : Number(el.dataset.indice)),
    "guardar-plantilla": () => guardarPlantillas(),
    "eliminar-plantilla": () => guardarPlantillas(true),
    "sistema-biblioteca": el => abrirSistema(el.dataset.indice===undefined ? null : Number(el.dataset.indice)),
    "sistema-elemento": el => {
      const indice=b().sistemas.findIndex(s=>s.id===get(el.dataset.lista));
      abrirSistema(indice<0 ? null : indice,el.dataset.lista,el.dataset.tipo);
    },
    "crear-sistema-elemento": el => abrirSistema(null,el.dataset.lista,el.dataset.tipo),
    "capa-agregar": () => { estado.borrador.capas.push(nuevaFila("borrador.capas")); mostrarSistema(); },
    "capa-quitar": el => { estado.borrador.capas.splice(Number(el.dataset.indice),1); mostrarSistema(); },
    "guardar-sistema": () => {
      const {indice,ruta}=sistemaEdicion;
      const s=estado.borrador;
      const sistemas=b().sistemas.slice();
      if (indice==null) sistemas.push(s);
      else sistemas[indice]=s;
      Motor.validarBiblioteca({...b(),sistemas});
      b().sistemas=sistemas;
      if (ruta) set(ruta,s.id);
      dialogo.close(); actualizarVista();
    },
    "eliminar-sistema": () => {
      borrar("biblioteca.sistemas",sistemaEdicion.indice);
      dialogo.close(); actualizarVista();
    },
    "manual-descargar": () => {
      if (!globalThis.ImagenesGuia) {
        const link=document.createElement("a");
        link.href=documento+".html";link.download=documento+".html";link.click();
      } else guardarArchivo(documento+".html",ManualUsuario.html(documento).replace("<body>",()=>"<body>"+document.querySelector("#licencia").outerHTML),"text/html;charset=utf-8");
    },
    imprimir: () => {
      if (pagina!=="ayuda") return window.print();
      const guia=window.open();
      if (!guia) throw Error("Habilitar la ventana de impresión o descargar el manual HTML.");
      guia.document.write(ManualUsuario.html(documento));
      guia.document.close();
      guia.onload=()=>guia.print();
    },
    "ver-abertura": el => {
      const elemento=panel.querySelectorAll("#aberturas .elemento")[Number(el.dataset.indice)];
      elemento.open=true; elemento.scrollIntoView({block:"center"});
    },
    "agregar-abertura-muro": el => {
      const fila=nuevaFila(eRuta("aberturas"));
      fila.muro=e().muros[Number(el.dataset.indice)].id;
      e().aberturas.push(fila); actualizarVista();
      acciones["ver-abertura"]({dataset:{indice:e().aberturas.length-1}});
    },
    agregar: el => {
      const ruta=el.dataset.lista;
      const fila=nuevaFila(ruta);
      if(ruta.endsWith(".muros")) fila.sistema=e().patron.muro;
      if(ruta.endsWith(".cubiertas")) fila.sistema=e().patron.cubierta;
      if(ruta.endsWith(".aberturas")) Object.assign(fila,Fachadas.ficha(e(),b(),"ventana"));
      get(ruta).push(fila);
      actualizarVista();
      verFila(ruta,get(ruta).length-1);
      const tarjeta=panel.querySelector(`[data-accion="agregar"][data-lista="${ruta}"]`)?.closest(".tarjeta");
      const nuevo=[...(tarjeta?.querySelectorAll(".elemento") ?? [])].at(-1);
      if (nuevo) nuevo.open=true;
    },
    quitar: el => { borrar(el.dataset.lista,Number(el.dataset.indice)); actualizarVista(); },
  };
  document.addEventListener("click", ev => {
    const el = ev.target.closest("[data-accion]");
    if (!el || el.disabled) return;
    try { acciones[el.dataset.accion]?.(el); }
    catch (e) { anunciar(e instanceof SyntaxError || e instanceof TypeError ? "Verificar los datos del proyecto y el formato del archivo seleccionado." : e.message,true); }
  });
  document.querySelector("#menu").addEventListener("click", e => {
    const abierto = document.querySelector("#lateral").classList.toggle("abierto");
    e.currentTarget.setAttribute("aria-expanded",abierto);
  });
  function cambio(ev) {
    const el=ev.target;
    try {
      if(el.dataset.celda){
        const [i,az]=el.dataset.celda.split("-").map(Number), a=p().ambientes[i];
        const f=tipoMatriz==="muro"&&longitudes?a.altura||p().altura:1;
        try { Fachadas.asignar(e(),b(),a,az,tipoMatriz,el.validity.badInput?NaN:el.value===""?0:el.valueAsNumber*f,idNuevo("m")); }
        finally { actualizarVista(); }

        return;
      }
      if (el.matches("[data-condicion-ambiente]")) {
        const condicion=el.value;
        el.value=Zonas.condicion(p(),e(),ambienteClima(el.dataset.condicionAmbiente));
        cambiarCondicion(el.dataset.condicionAmbiente,condicion);
        return;
      }
      if (el.matches("[data-capacidad-equipo]")) {
        if (el.value) Object.assign(get(el.dataset.capacidadEquipo),{capacidad:Number(el.value),unidad:"BTU/h"});
        actualizarVista(); return;
      }
      if (el.matches("[data-dia-equipo]")) {
        const x=get(el.dataset.diaEquipo), dia=Number(el.value);
        const dias=Zonas.diasEquipo(x).filter(d=>d!==dia);
        x.dias=(el.checked?[...dias,dia]:dias).sort();
        actualizarVista(); return;
      }
      if (el.matches("[data-horario]")) { editarHorario(el); return; }
      if (el.matches("[data-estacion]")) { seleccionarEstacion(el.value); return; }
      if (el.matches("[data-orientacion]")) {
        const ruta=el.dataset.orientacion;
        set(ruta.replace(/azimut$/,"azimutPersonalizado"),el.value==="personalizado");
        if (el.value!=="personalizado") set(ruta,Number(el.value));
        actualizarVista(); return;
      }
      const ruta=el.dataset.ruta;
      if (!ruta) return;
      let valor=el.type==="number" ? (el.value===""?null:el.valueAsNumber) : el.value;
      if (el.validity.badInput) valor=NaN;
      if (ruta==="proyecto.tipoComparacion") { cambiarModo(valor==="automatico" ? "fijo" : valor); return; }
      if (ruta==="proyecto.modoTermico") { cambiarModelo(valor); return; }
      if (ruta.endsWith(".acs.tipoACS")) { cambiarACS(ruta.slice(0,-8),valor); actualizarVista(); return; }
      if (ruta==="proyecto.ensayo.indice") valor=Number(valor);
      const anterior=get(ruta);
      set(ruta,valor);
      if (ruta.includes(".patron.")||["sistemas","envolvente","activos"].includes(pagina) && /\.(area|altura|azimut|ambiente|sistemaPiso|uPiso|nombre|grupo|cantidad|capacidad|eficienciaFrio|inicio|horas|frioC)$/.test(ruta) && !ruta.startsWith("borrador.")) {actualizarVista();return;}
      if (ruta==="proyecto.modoParticiones") { actualizarVista(); return; }
      panel.querySelectorAll(`[data-ruta="${ruta}"]`).forEach(otro=>{if (otro!==el) otro.value=el.value;});
      if (ruta.includes(".climas.") && ruta.endsWith(".unidad")) {
        const x=get(ruta.slice(0,-7));
        const W=Zonas.capacidadW(x.capacidad,anterior);
        if (Number.isFinite(W)) x.capacidad=valor==="kW"?W/1000:W/Zonas.capacidadW(1,"BTU/h");
      }
      if (ruta==="proyecto.ubicacion" && anterior!==valor && p().climaUbicacion!==valor) anunciar("Ubicación cambiada. Confirmar la estación representativa.");
      if (ruta.endsWith(".clasePuerta")) {
        const x=get(ruta.slice(0,-12));
        x.fraccionVidrio={opaca:0,parcial:0.5,total:1}[valor];
        if (valor==="opaca") x.factorSolar=0;
        x.vidrio="personalizado";
      }
      if (ruta.startsWith("borrador.")) {
        if (ruta==="borrador.modo") mostrarSistema();
        return;
      }
      if (ruta==="proyecto.ensayo.clave") Object.assign(p().ensayo,{indice:0,valor:null});
      if (ruta==="proyecto.ensayo.indice") p().ensayo.valor=null;
      if (ruta.includes(".aberturas.") && ruta.endsWith(".tipo")) {
        const x=get(ruta.slice(0,-5));
        Object.assign(x,Fachadas.ficha(e(),b(),valor));
      }
      if (ruta.includes(".aberturas.") && ruta.endsWith(".vidrio") && valor==="simple") {
        Object.assign(get(ruta.slice(0,-7)),{u:5.7,factorSolar:0.8,fraccionVidrio:0.8,sistemaAbertura:""});
      }
      if (ruta.includes(".aberturas.") && /\.(u|factorSolar|fraccionVidrio)$/.test(ruta)) {
        set(ruta.replace(/[^.]+$/,"vidrio"),"personalizado");
      }
      if (/\.(ensayo\.(clave|indice)|sistema|sistemaPiso|sistemaAbertura|vidrio|perfil|tipo|muro|pendiente|entretecho|modo|zona|grupo|clasePuerta)$/.test(ruta)
        || ruta.includes(".climas.")) actualizarVista();
      else recalcular(false);
    } catch (e) { anunciar(e instanceof SyntaxError || e instanceof TypeError ? "Verificar los datos del proyecto y el formato del archivo seleccionado." : e.message,true); }
  }
  // El recálculo reemplaza el panel entero. Mantener la navegación de planilla.
  panel.addEventListener("keydown",ev=>{
    if(!ev.target.dataset.celda || !["Tab","Enter"].includes(ev.key)) return;
    const ids=[...panel.querySelectorAll("[data-celda]:not([readonly])")].map(x=>x.dataset.celda);
    const id=ids[ids.indexOf(ev.target.dataset.celda)+(ev.shiftKey?-1:1)];
    if(!id) return;
    ev.preventDefault();
    ev.target.blur();
    const celda=panel.querySelector(`[data-celda="${id}"]`);
    celda?.focus(); celda?.select();
  });
  panel.addEventListener("change",cambio);
  dialogo.addEventListener("change",cambio);
  archivo.addEventListener("change", async () => {
    const f = archivo.files[0];
    if (!f) return;
    try {
      if (f.size > 20_000_000) throw new Error("El archivo supera 20 MB.");
      const contenido = (await f.text()).replace(/^\uFEFF/,"");
      if (modoArchivo === "proyecto") {
        const d = Proyectos.abrir(contenido);
        estado = preparar(d.estado);
        escenario="propuesta";
        if (dialogo.open) dialogo.close();
        recalcular(); abrirPagina("resultados");
        anunciar(d.motorOrigen === (multi()?Multizona.version:Motor.version) ? "Proyecto importado." : "Proyecto importado. La versión del motor ha cambiado.");
      } else {
        const esClima = modoArchivo === "clima";
        const nuevo = esClima ? Proyectos.abrirClima(contenido) : Proyectos.abrirBiblioteca(contenido);
        if (!esClima) {
          const e=Evaluacion.escenarios({...estado,biblioteca:nuevo});
          Motor.validarEscenario(e.base,e.proyecto,nuevo);
          Motor.validarEscenario(e.propuesta,e.proyecto,nuevo);
        }
        estado[modoArchivo] = nuevo;
        if (esClima) p().climaUbicacion=p().ubicacion;
        preparar(estado);
        if (dialogo.open) dialogo.close();
        recalcular(); anunciar(esClima ? "Clima importado." : "Biblioteca importada.");
      }
    } catch (e) { anunciar(e instanceof SyntaxError || e instanceof TypeError ? "Verificar los datos del proyecto y el formato del archivo seleccionado." : e.message,true); }
  });

  estado=preparar(estado);
  calcular();
  render();
  if (avisoInicio) anunciar(avisoInicio,true);
})();
