"use strict";
(() => {
  const meses = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const mesCompleto = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  const usos = { refrigeracion: "Refrigeración", calefaccion: "Calefacción", iluminacion: "Iluminación",
    equipos: "Equipos", acs: "Agua caliente", ventiladores: "Ventiladores" };
  const paginas = { proyecto: ["▤","Datos del proyecto"], envolvente: ["◇","Envolvente y diseño pasivo"],
    activos: ["↯","Sistemas activos"], resultados: ["▥","Resultados y comparativa"], validacion: ["⌂","Casos de estudio"],
    biblioteca: ["⚙","Biblioteca técnica"], clima: ["☼","Datos climáticos"], ayuda: ["?","Manual de usuario"] };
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
  let estado = Proyectos.nuevo();
  let pagina = "proyecto";
  let escenario = "propuesta";
  let mesActivo = 0;
  let resultado, errorCalculo, comparados, referenciaCalculada;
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
      const { proyecto, base, propuesta } = comparados;
      if (baseAuto()) {
        estado.base = base;
        if (!propuesta.muros.some(x=>x.area > 0) || !propuesta.cubiertas.some(x=>x.area > 0)) {
          throw new Error("Completá los datos del proyecto y agregá superficies de muros y cubierta para calcular.");
        }
      }
      resultado = Motor.comparar(proyecto, base, propuesta, b(), estado.clima);
      errorCalculo = null;
    } catch (e) {
      errorCalculo = e.message;
      resultado = null;
    }
  }
  function control(ruta, etiqueta, opcionesCampo) {
    const valor = get(ruta);
    const atributos = `data-ruta="${esc(ruta)}" aria-label="${esc(etiqueta)}"`;
    if (opcionesCampo) return `<select ${atributos}>${opciones(opcionesCampo)
      .map(([x, label]) => `<option value="${esc(x)}"${String(x) === String(valor) ? " selected" : ""}>${esc(label)}</option>`).join("")}</select>`;
    const numerico = typeof valor === "number" || valor === null;
    return `<input ${atributos} type="${numerico ? "number" : "text"}" ${numerico ? 'step="any" inputmode="decimal"' : ""}
      value="${esc(valor)}">`;
  }
  const campo = (ruta, titulo, ayuda = "", choices) => `<label class="campo"><span>${titulo}</span>${control(ruta, titulo, choices)}
    ${ayuda ? `<small>${ayuda}</small>` : ""}</label>`;
  const campos = (prefijo, defs) => `<div class="campos">${defs.map(([k, l, h, o]) => campo(prefijo + "." + k, l, h, o)).join("")}</div>`;
  const eRuta = key => escenario + "." + key;
  const plantas = () => b().sistemas.map(s => [s.id,s.nombre]);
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
      ${kpi("Caso base", n(r.base.anual.total), "kWh/año · energía final")}
      ${kpi("Caso propuesto", n(r.propuesta.anual.total), "kWh/año · energía final")}
      ${kpi("Ahorro energético", r.ahorroPct === null ? "—" : n(r.ahorroPct, true) + " %", n(r.reduccion) + " kWh/año de diferencia", "destacado")}
      ${compactos ? "" : kpi("Intensidad propuesta", n(r.propuesta.anual.intensidad, true), "kWh/m²·año · área construida")}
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
    return tarjeta("Evaluación económica", ec.bruto === null ? `<p class="bajada">Ingresá una tarifa para calcular el ahorro eléctrico en guaraníes.</p>` :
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
      ${tabla(["Parámetro", "Valor"], [["H envolvente", n(es.h.envolvente,true)+" W/K"],["H exterior por aire", n(es.h.aire,true)+" W/K"],
        ["H mecánica plena", n(es.h.mecanica,true)+" W/K"],["H terreno efectivo", n(es.h.suelo,true)+" W/K"],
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
      "Comparación energética");
    return cab + `<p class="contexto">${modoNombre()}${baseAuto()?" · Valores convencionales provisionales":""}</p>` + indicadores() + (resultado ?
      `<div class="dos">${mensual()}${porUsos()}</div>
      ${nota("Estimación experimental. El balance calcula cargas sensibles y usa perfiles de operación supuestos.")}
      <section class="tarjeta resumen-referencia"><div><h2>Referencia del Modelo U</h2>
      <p class="bajada">Manual paraguayo · Tabla 4.3 y figura 4.6</p></div>${boton("validacion","Ver comparación de Luque →","secundario")}</section>
      ${estrategiasResumen()}${economia()}${detalles("Consultar memoria de cálculo detallada",memoria(),"memoria-datos")}` : "");
  }
  function tabs() {
    return `<div class="tabs" role="group" aria-label="Escenario">${[["base","Caso base"],["propuesta","Caso propuesto"]].map(([x,l]) =>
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
  function edicion(cuerpo) {
    if (p().tipoComparacion === "estrategia") return nota("Configurá el único cambio en Datos del proyecto → Parámetro de la estrategia.")
      + boton("pagina","Ir a la estrategia","primario",'data-pagina="proyecto"');
    const bloqueado = !seleccionTecnica();
    return tabs() + (bloqueado ? nota("Seleccioná la propuesta para editarla. Podés ajustar la base en Datos del proyecto → Configuración avanzada.") : "")
      + `<fieldset ${bloqueado ? "disabled" : ""}>${cuerpo}</fieldset>`;
  }
  function perfilHorario(clave) {
    return `<tr><th scope="row">${esc(clave)}</th>${p().perfiles[clave].map((_,i) =>
      `<td>${control("proyecto.perfiles."+clave+"."+i, clave+" · "+i+":00")}</td>`).join("")}</tr>`;
  }
  function estrategia() {
    const ensayo = p().ensayo;
    if (p().tipoComparacion !== "estrategia" || !ensayo) return "";
    const [,grupo,campoObjetivo] = Evaluacion.ensayos[ensayo.clave];
    const objetivo = Evaluacion.objetivo(estado.base, ensayo);
    const elementos = campoObjetivo && Array.isArray(estado.base[grupo]) ? estado.base[grupo] : null;
    return tarjeta("Parámetro de la estrategia", `<div class="campos">
      ${campo("proyecto.ensayo.clave","Estrategia","",Object.entries(Evaluacion.ensayos).map(([k,v])=>[k,v[0]]))}
      ${elementos ? campo("proyecto.ensayo.indice","Elemento","",elementos.map((x,i)=>[i,x.nombre])) : ""}
      ${campo("proyecto.ensayo.valor", "Nuevo valor", objetivo ? "Valor base " + n(objetivo.elemento[objetivo.campo],true) : "Agregá un elemento a la base personalizada.")}
      </div>`, "La aplicación parte de una copia de la base y cambia únicamente este parámetro. Para cambiar la referencia pasá a Dos escenarios personalizados.");
  }
  function proyecto() {
    const datos = campos("proyecto", [
      ["nombre","Nombre del proyecto"],["ubicacion","Ubicación","Ejemplo: Luque, Central."],
      ["tipologia","Tipología"],
      ["construida","Superficie construida (m²)","Área total según planos. Se usa para calcular intensidad energética."],
      ["util","Superficie útil (m²)","Área interior aprovechable; excluye el espesor de los muros."],
      ["climatizada","Superficie climatizada (m²)","Parte del área útil atendida por calefacción o refrigeración."],
      ["personas","Cantidad de ocupantes"],["altura","Altura interior (m)"],["niveles","Cantidad de niveles"],
    ]);
    const fijaHistorica=p().tipoComparacion==="fijo" && !baseAuto();
    const modos=fijaHistorica ? [["fijo","Base del caso cargado"],["automatico","Base convencional automática"],...Evaluacion.modos.slice(1)] : Evaluacion.modos;
    const ocupacion = `<div class="tabla"><table><thead><tr><th>Perfil</th>${Array.from({length:24}, (_,i) =>
      `<th scope="col">${String(i).padStart(2,"0")}:00</th>`).join("")}</tr></thead><tbody>${Object.keys(p().perfiles).map(perfilHorario).join("")}</tbody></table></div>`;
    return encabezado("Datos del proyecto", esc(p().nombre) + " · Evaluación energética residencial") +
      `<div class="linea-botones">${boton("nuevo","Nuevo proyecto","primario")} ${boton("validacion","Ver caso de Luque")}</div>` +
      tarjeta("Identificación y superficies", datos + `<p class="bajada" data-volumen></p>`) +
      tarjeta("Caso de comparación", campo("proyecto.tipoComparacion","¿Cómo querés comparar?","",modos)
        + `<p class="bajada">${baseAuto() ? "La base sigue las áreas, orientaciones, ocupación y horarios de la propuesta. Usa supuestos convencionales provisionales de construcción, iluminación y eficiencia de equipos."
          : p().tipoComparacion === "estrategia" ? "Cuantificá el efecto de un parámetro con los demás valores fijos."
          : p().tipoComparacion === "personalizado" ? "Editá Base y Propuesta en Envolvente y Sistemas activos. Los datos generales y perfiles disponibles son compartidos."
          : "El proyecto cargado conserva la base de origen."}</p>`
        + (p().tipoComparacion==="estrategia" && !p().ensayo ? boton("configurar-estrategia","Configurar estrategia individual") : "")) +
      estrategia() +
      tarjeta("Ocupación y operación", `<p>Perfil editable inspirado en Luque. Distingue presencia y sueño, habilita climatización de 18:00 a 07:00 y repite horarios cada día.</p>
        ${boton("restaurar-perfiles","Cargar perfiles residenciales de Luque")}
        ${desglose("Configuración avanzada", campos("proyecto", [["zona","Zona bioclimática"],["volumen","Volumen interior (m³)","Vacío para calcular superficie útil × altura."],
          ["rotacion","Rotación adicional (°)","Sentido horario. Se suma a la orientación ingresada."],["piso","Piso sobre terreno (m²)","Vacío para usar la superficie construida."],
          ["consignaFrio","Refrigeración (°C)"],["consignaCalor","Calefacción (°C)"],["sensibleDespierto","Ganancia despierto (W/persona)"],["sensibleDormido","Ganancia dormido (W/persona)"]])
        + detalles("Perfiles de 24 horas", `<p class="bajada">Fracciones de 0 a 1. Usá 0 o 1 para climatización.</p>${ocupacion}${boton("agregar-perfil","+ Agregar perfil")}`)
        + boton("personalizar-base","Editar base como escenario personalizado"))}`) +
      tarjeta("Tarifa y costos", campos("proyecto",[["tarifa","Tarifa eléctrica (Gs/kWh)"],["inversion","Inversión adicional (Gs)"],
        ["mantenimiento","Mantenimiento incremental (Gs/año)"]])) +
      boton("pagina","Continuar a envolvente →","primario",'data-pagina="envolvente"');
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
    if (!s || s.modo !== "capas") return "U declarada · verificá el aislamiento en la ficha.";
    return s.capas.map(c => {
      const mat = b().materiales.find(m=>m.id===c.material);
      const esp = c.espesor ?? mat?.espesor;
      return mat ? esc(mat.nombre) + (esp == null ? "" : " " + n(1000*esp,true) + " mm") : "R declarada";
    }).join(" + ") || "Sin capas";
  }
  const editarSistema = (ruta,tipo) => boton("sistema-elemento","Editar sistema","secundario",`data-lista="${ruta}" data-tipo="${tipo}"`)
    + boton("crear-sistema-elemento","Crear sistema","secundario",`data-lista="${ruta}" data-tipo="${tipo}"`);
  const orientarMuro = muro => rumbo(muro.azimut + p().rotacion);
  function editorElementos(clave, singular, pintar, accionesExtra = "") {
    const ruta = eRuta(clave);
    return `<div class="elementos">${get(ruta).map((x,i) =>
      detalles(esc(x.nombre || singular) + ` <span class="descriptor" data-descriptor="${ruta}.${i}">${esc(descriptor(clave,x))}</span>`,
        pintar(x,ruta+"."+i,i) + `<div class="linea-botones">${boton("quitar","Quitar "+singular,"quitar",`data-lista="${ruta}" data-indice="${i}"`)}</div>`, "elemento")).join("")}</div>
      <div class="linea-botones">${boton("agregar","+ Agregar "+singular,"secundario",`data-lista="${ruta}"`)}${accionesExtra}</div>`;
  }
  function descriptor(clave,x) {
    if (clave==="muros") return orientarMuro(x)+" · "+n(x.area,true)+" m² brutos";
    if (clave==="cubiertas") return (x.tipoCubierta || "Cubierta")+" · "+n(x.area,true)+" m²";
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
      ...(cubierta ? [["tipoCubierta","Tipo de cubierta","",["Inclinada","Plana","Otra"]],["pendiente","Pendiente (°)","Desde la horizontal."]] : []),
      ["sistema","Sistema constructivo","",sistemasPara(tipo,x.sistema)],["absortancia","Absortancia solar (0–1)","Menor en colores más claros."]])
      + `<div class="campos">${orientacion(ruta+".azimut")}</div>
        <p class="bajada"><strong>U ${uSistema(x.sistema)} W/m²·K</strong> · Reflectancia <span data-reflectancia="${ruta}.absortancia">${n(1-x.absortancia,true)}</span> · ${aislamiento(x.sistema)}${cubierta ? "" : ` · Área neta <span data-neto="${i}">${n(geometriaActual()[i]?.neto,true)}</span> m²`}</p>
        <div class="linea-botones">${editarSistema(ruta+".sistema",tipo)}</div>`
      + (!cubierta ? `<p class="bajada">Aberturas asociadas ${aberturas.length ? aberturas.map(([a,j])=>
        boton("ver-abertura",esc(a.nombre),"",`data-indice="${j}"`)).join(" ") : "ninguna"} ${boton("agregar-abertura-muro","+ Asociar abertura","",`data-indice="${i}"`)}</p>` : "")
      + desglose("Coeficientes avanzados", campos(ruta,[["hExterior","Transferencia exterior (W/m²·K)","Interviene en la ganancia solar opaca."],
        ["emisividad","Emisividad (0–1)","Informativa en esta versión."]]));
  }
  function abertura(x,ruta) {
    const muros=e().muros.map(m=>[m.id,m.nombre+" · "+orientarMuro(m)]);
    const opcionesVidrio=[["simple","Vidrio simple convencional"],["personalizado","Personalizado"]];
    return campos(ruta,[["nombre","Ubicación o nombre"],["muro","Muro y orientación","",muros],["tipo","Tipo de abertura","",tiposAbertura],
      ["area","Superficie total (m²)"],["vidrio","Tipo de vidrio","",opcionesVidrio],
      ["sistemaAbertura","Sistema de biblioteca (opcional)","",[["","U ingresada"],...sistemasPara("abertura",x.sistemaAbertura)]],
      ["u","Transmitancia (W/m²·K)","U ingresada si el sistema está vacío."],
      ["factorSolar","Factor solar del vidrio (0–1)"],["proteccion","Protección solar","",["Sin protección","Alero","Persiana","Otra"]],
      ["sombra","Factor de sombreado (0–1)","1 deja pasar toda la radiación solar modelada. La protección elegida describe el elemento."]])
      + (x.sistemaAbertura ? `<p class="bajada">U aplicada de biblioteca ${uSistema(x.sistemaAbertura)} W/m²·K</p>` : "")
      + desglose("Parámetros avanzados del vidrio", campo(ruta+".fraccionVidrio","Fracción del hueco ocupada por vidrio","Área de vidrio dividida por el total del hueco."));
  }
  function envolvente() {
    return encabezado("Envolvente y diseño pasivo","Cargá las superficies exteriores y elegí sus sistemas constructivos.") + edicion(
      tarjeta("Muros", editorElementos("muros","muro",(x,r,i)=>opaco(x,r,i,false)), "Incluí las aberturas en la superficie bruta. La aplicación calcula el área opaca neta.") +
      tarjeta("Cubiertas",editorElementos("cubiertas","cubierta",(x,r,i)=>opaco(x,r,i,true))) +
      `<div id="aberturas">${tarjeta("Ventanas y puertas",editorElementos("aberturas","abertura",abertura))}</div>` +
      tarjeta("Ventilación e infiltraciones", campos(escenario,[["higiene","Ventilación higiénica (ren/h)","Ingreso de aire exterior previsto para calidad del aire."],
        ["infiltracion","Infiltración (ren/h)","Entrada no controlada por juntas y filtraciones. Una ren/h equivale a renovar un volumen interior en una hora."],
        ["mecanica","Ventilación mecánica (ren/h)"],["ventiladorW","Potencia de ventiladores (W)"]]),
        "El motor calcula el intercambio sensible con el aire ingresado. El enfriamiento pasivo por abrir ventanas queda pendiente.") +
      tarjeta("Suelo y parámetros avanzados", campos(escenario,[["sistemaPiso","Sistema de piso (opcional)","",[["","U efectiva ingresada"],...sistemasPara("piso",e().sistemaPiso)]],
        ["uPiso","U efectiva al terreno (W/m²·K)","Procedimiento simplificado. La selección de biblioteca prevalece."]]) +
        desglose("Masa térmica, puentes y entorno", campos(escenario,[["capacidad","Capacidad efectiva (kJ/m²·K)"],["puentesWK","Puentes térmicos (W/K)"]])
        +campo("proyecto.albedo","Albedo del entorno (compartido)"))) ) +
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
    return campos(ruta,comunes) + horarioSimple(ruta,x) + desglose("Perfil y ganancias térmicas",campos(ruta,[
      ["perfil","Perfil de uso","",perfiles()],["calor","Fracción sensible (0–1)"],...(luces ?
        [["control","Fracción tras control (0–1)"]] : [["eficiencia","Eficiencia informativa"]])]));
  }
  function activos() {
    return encabezado("Sistemas activos","Seleccioná equipos de la biblioteca o ingresá datos de una ficha.") + edicion(
      tarjeta("Climatización", plantillaBoton("frio","Elegir equipo") + (e().nombreClima ? `<p class="bajada">${esc(e().nombreClima)}</p>` : "") + campos(escenario,[
        ["modoFrio","Unidad de eficiencia de frío","",Motor.tiposEficiencia],["eficienciaFrio","Eficiencia de frío"],
        ["modoCalor","Unidad de eficiencia de calor","",Motor.tiposEficiencia],["eficienciaCalor","Eficiencia de calor"]])
        + horarioSimple(escenario,{perfil:"climatizacion"})
        + desglose("Capacidad y potencia de placa", campos(escenario,[["capacidadEquipo","Capacidad térmica (kW)","Calor que puede mover. Informativa."],
          ["potenciaEquipo","Potencia eléctrica nominal (kW)","Electricidad instantánea. Informativa."]]) +
          `<p class="bajada">El horario de climatización se comparte entre escenarios. Editá su detalle en Datos del proyecto.</p>`),
        "La eficiencia relaciona carga térmica y electricidad. El consumo acumula energía durante el tiempo de uso y se expresa en kWh.") +
      tarjeta("Iluminación",editorElementos("luces","luminaria",(x,r)=>equiposCampos(x,r,true),plantillaBoton("luces","Elegir luminaria")),
        "Compará iluminaciones con servicio equivalente. Verificá el nivel de luz con un cálculo lumínico.") +
      tarjeta("Electrodomésticos",editorElementos("equipos","equipo",(x,r)=>equiposCampos(x,r,false),plantillaBoton("equipos","Elegir electrodoméstico")),
        "El consumo anual declarado prevalece sobre potencia por horas. El perfil determina cuándo se distribuye ese consumo.") +
      tarjeta("Agua caliente sanitaria",plantillaBoton("acs","Elegir calentador") + campos(eRuta("acs"),[
        ["litrosPersonaDia","Litros por persona y día"],["eficiencia","Eficiencia de respaldo"],["energia","Fuente de energía","",Motor.flex],
        ["solar","Fracción solar útil (0–1)"]]) + desglose("Temperaturas de agua",campos(eRuta("acs"),[
        ["entradaC","Agua de entrada (°C)"],["usoC","Agua de uso (°C)"]])))) +
      boton("pagina","Ver resultados →","primario",'data-pagina="resultados"');
  }
  const fuentesCampos = [["fuente","Fuente y observaciones"],["estado","Estado de revisión","",metadatos],["fecha","Fecha (AAAA-MM-DD)"]];
  const equipoLabels = { frio:"Climatización", luces:"Iluminación", equipos:"Electrodomésticos", acs:"Agua caliente sanitaria" };
  function biblioteca() {
    const material = b().materiales.map((x,i)=>{
      const ruta="biblioteca.materiales."+i;
      return detalles(esc(x.nombre), campos(ruta,[["nombre","Nombre"],["lambda","Conductividad λ (W/m·K)"],
        ["espesor","Espesor (m)"],["r","R declarada (m²·K/W)"],["densidad","Densidad (kg/m³)"],["calor","Calor específico (J/kg·K)"]])
        + desglose("Fuente y revisión",campos(ruta,fuentesCampos))
        + boton("quitar","Quitar material","quitar",`data-lista="biblioteca.materiales" data-indice="${i}"`), "elemento");
    }).join("");
    const sistemas = tabla(["Sistema","Tipo","U (W/m²·K)",""],b().sistemas.map((s,i)=>[
      esc(s.nombre),esc(({muro:"Muro",cubierta:"Cubierta",piso:"Piso",abertura:"Ventana o puerta"})[tipoSistema(s)] ?? "General"),uSistema(s.id),
      boton("sistema-biblioteca","Editar","",`data-indice="${i}" aria-label="Editar ${esc(s.nombre)}"`)]));
    const fichas = Object.keys(equipoLabels).map(tipo => {
      const filas=bibliotecaActiva(tipo).map((x,i)=>[esc(x.nombre), tipo==="frio" ? esc(x.modoFrio)+" "+n(x.eficienciaFrio,true) :
        tipo==="acs" ? n(100*x.solar,true)+" % solar" : x.anual != null ? n(x.anual,true)+" kWh/año" : n(x.potencia,true)+" W",
        boton("editar-plantilla","Editar ficha","",`data-tipo="${tipo}" data-indice="${i}"`)]);
      return detalles(equipoLabels[tipo],tabla(["Equipo","Dato energético",""],filas)+boton("editar-plantilla","+ Crear ficha","secundario",`data-tipo="${tipo}"`),"elemento");
    }).join("");
    return encabezado("Biblioteca técnica","Materiales, sistemas constructivos y equipos que podés seleccionar en la evaluación.") +
      tarjeta("Materiales",material+boton("agregar","+ Agregar material","secundario",'data-lista="biblioteca.materiales"')) +
      tarjeta("Sistemas constructivos",sistemas+boton("sistema-biblioteca","+ Crear sistema","secundario"),
        "Definí un sistema mediante capas o ingresá una transmitancia medida o calculada.") +
      tarjeta("Equipos",fichas);
  }

  let climaCalculado, resumenClima;
  function estadisticas(c) {
    if (c===climaCalculado) return resumenClima;
    const caras=[0,90,180,270].map(a=>Solar.normal(a,90));
    let horas=0;
    resumenClima=c.meses.map(datos=>{
      const sumas=Array(9).fill(0);
      const vertical=Array(4).fill(0);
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
    const original=c.sha256EPW===ClimaIncluido.sha256EPW;
    return encabezado("Datos climáticos","Revisá la estación y la serie que utiliza este proyecto.") +
      tarjeta("Estación meteorológica", `<label class="campo estacion">Estación del proyecto<select data-estacion>
        <option value="pettirossi" ${original?"selected":""}>Asunción–Pettirossi</option>
        ${original?"":`<option value="importada" selected>${esc(c.nombre)} · importada</option>`}</select></label>
        <p class="bajada">${esc(c.periodo)} · ${n(c.latitud,true)}°, ${n(c.longitud,true)}° · UTC${n(c.utc)} · ${n(c.elevacionM)} m</p>
        <p>Para evaluar otra localidad, verificá la representatividad de la estación o importá su serie. Cambiar la ubicación del proyecto conserva la estación elegida.</p>`) +
      tarjeta("Qué representa la serie", `<p><strong>EPW</strong> es un formato de clima horario para simulación. Un <strong>año meteorológico típico</strong> reúne meses representativos de varios años.
      <strong>TMYx</strong> identifica la serie típica elaborada por Climate.OneBuilding a partir de observaciones y radiación de reanálisis.</p>
      <p>El motor usa temperatura exterior, radiación global horizontal, directa normal y difusa horizontal, además de temperatura del suelo. La humedad, rocío, presión y viento se conservan como información climática. El balance es de calor sensible.</p>`) +
      `<div class="clima-grid">${graficoClima("Temperatura exterior media","°C",datos.map(f=>f[0]))}
      ${graficoClima("Humedad relativa media","%",datos.map(f=>f[1]))}
      ${graficoClima("Radiación global horizontal","kWh/m² por mes",datos.map(f=>f[2]))}
      ${graficoClima("Velocidad media del viento","m/s",datos.map(f=>f[7]))}</div>` +
      tarjeta("Radiación por orientación",tabla(["Mes","Horizontal","Norte","Este","Sur","Oeste"],datos.map((fila,i)=>
        [mesCompleto[i],...fila.slice(2,7).map(x=>n(x,true))])),
        "Energía solar mensual en kWh/m². Las fachadas son verticales y se calculan para superficies despejadas con albedo 0,20. La radiación horizontal viene de la serie climática.") +
      tarjeta("Valores mensuales", detalles("Temperatura, humedad y viento",tabla(["Mes","Temperatura (°C)","Humedad (%)","Viento (m/s)"],
        datos.map((fila,i)=>[mesCompleto[i],n(fila[0],true),n(fila[1],true),n(fila[7],true)])))) +
      tarjeta("Intercambio y datos de origen",desglose("Importar, exportar y ajustar temperaturas de terreno",
        `<p>${esc(c.fuente)} · ${esc(c.observaciones)}</p><p>Importá JSON horario de 8760 registros. El repositorio incluye un conversor de EPW a JSON.</p>
        <div class="linea-botones">${boton("importar-clima","Importar clima JSON")}${boton("exportar-clima","Exportar clima JSON")}${boton("original-clima","Restaurar Pettirossi")}</div>
        ${tabla(["Mes","Temperatura del terreno (°C)"],c.terreno05mC.map((_,i)=>[mesCompleto[i],control("clima.terreno05mC."+i,"Terreno "+mesCompleto[i])]))}`));
  }
  function ayuda() {
    return encabezado("Manual de usuario","Guía práctica para evaluar una vivienda.") +
      `<div class="linea-botones">${boton("manual-descargar","Descargar manual HTML","primario")}${boton("imprimir","Imprimir guía")}</div>
      <article class="tarjeta manual">${ManualUsuario.contenido}</article>`;
  }
  function validacion() {
    const ref = ReferenciaManual;
    const ra = ref.total.base;
    const rz = ref.total.propuesta;
    const original = Proyectos.nuevo();
    referenciaCalculada ??= Motor.comparar(original.proyecto,original.base,original.propuesta,original.biblioteca,original.clima);
    const r = referenciaCalculada;
    const dif = (calculado, publicado) => n(calculado-publicado,true);
    const f = (label, ref, dato, extra = "") => [label,n(ref,true),n(dato,true),Number.isFinite(dato) ? dif(dato,ref) + extra : "—"];
    return encabezado("Casos de estudio","Vivienda urbana Modelo U · Luque, Paraguay") +
      tarjeta("Modelo U de Luque",`<p>Vivienda unifamiliar de 50,42 m², reconstruida a partir del Manual de Construcción Sostenible para la Vivienda Social en Paraguay.
        La propuesta combina aislamiento de muro y cubierta, cambios de equipos y aporte solar para agua caliente.</p>
        ${boton("caso","Abrir copia editable","primario")}`) +
      tarjeta("Totales anuales del manual",
        tabla(["Indicador","Manual","Calculado","Diferencia"], [
          f("Caso base (kWh/año)",ra,r?.base.anual.total),f("Caso propuesto (kWh/año)",rz,r?.propuesta.anual.total),
          f("Reducción (kWh/año)",ra-rz,r?.reduccion),f("Ahorro (%)",100*(ra-rz)/ra,r?.ahorroPct," pp"),
          f("Intensidad base (kWh/m²·año)",ra/ref.area,r?.base.anual.intensidad),
          f("Intensidad propuesta (kWh/m²·año)",rz/ref.area,r?.propuesta.anual.intensidad),
          ...(r ? [["Desviación relativa base","—","—",n(100*(r.base.anual.total/ra-1),true)+" %"],
            ["Desviación relativa propuesta","—","—",n(100*(r.propuesta.anual.total/rz-1),true)+" %"]] : []),
        ]) + `<p class="bajada">Histórico V0.1 · 3.908,61 y 3.016,71 kWh/año · 22,82 % de ahorro.</p><p class="bajada">Manual de Construcción Sostenible para la Vivienda Social en Paraguay, tabla 4.3 (pág. 183) y tabla 4.8 (pág. 199).</p>`,
        "La meta orientativa de ±15 % en ambos consumos se evalúa como diferencia absoluta relativa al manual.") +
      tarjeta("Desagregación publicada", tabla(["Uso","Manual base","Cálculo base","Δ base","Manual propuesta","Cálculo propuesta","Δ propuesta"],
        Object.entries(ref.figura46).map(([k, m]) => {
          const calc = s => k === "climatizacion" ? s.anual.consumo.refrigeracion+s.anual.consumo.calefaccion : s.anual.consumo[k];
          const delta=(actual,referencia)=>n(actual-referencia,true)+" kWh ("+n(100*(actual/referencia-1),true)+" %)";
          return [usos[k] ?? "Climatización",n(m.base,true),n(calc(r.base),true),delta(calc(r.base),m.base),
            n(m.propuesta,true),n(calc(r.propuesta),true),delta(calc(r.propuesta),m.propuesta)];
        })) + nota("Figura 4.6, págs. 194–195. Los usos publicados suman 4.745,26 y 3.280,60 kWh/año. Los totales de tabla 4.3 se conservan como referencia principal.")) +
      tarjeta("Procedencia del caso incluido", tabla(["Grupo","Parámetros","Estado","Fuente o criterio"], CasoLuque.ficha.map(f => f.map(esc)))) +
      estrategiasResumen(original.base,original.propuesta,original.biblioteca,original.proyecto);
  }
  const vistas = { proyecto, envolvente, activos, resultados, validacion, biblioteca, clima, ayuda };

  function render(foco = false) {
    const todos = Object.entries(paginas);
    const grupo = items => items.map(([k,[icono,label]]) =>
      boton("pagina", `<span class="icono" aria-hidden="true">${icono}</span>${label}`, "", `data-pagina="${k}"${k === pagina ? ' aria-current="page"' : ""}`)).join("");
    nav.innerHTML = `<div class="nav-titulo">Evaluación del proyecto</div>${grupo(todos.slice(0,5))}
      <div class="nav-titulo">Configuración y ayuda</div>${grupo(todos.slice(5))}`;
    document.querySelector("#miga").textContent = paginas[pagina][1];
    panel.innerHTML = vistas[pagina]() + (["proyecto","envolvente","activos"].includes(pagina) ?
      `<div id="indicadores-arriba">${indicadores(true)}</div>` : "");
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
      const indicadoresArriba = document.querySelector("#indicadores-arriba");
      if (indicadoresArriba) indicadoresArriba.innerHTML = indicadores(true);
      mostrarVolumen();
      const geometria=geometriaActual();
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
    const conSistemas = {azimut:0,area:0,hExterior:20,emisividad:0.9};
    switch (ruta.split(".").at(-1)) {
      case "muros": return { ...conSistemas,absortancia:CasoLuque.base.muros[0].absortancia,sistema:sistemasPara("muro")[0]?.[0] ?? "",id:"m-"+Date.now(),nombre:"Muro "+(lista.length+1) };
      case "cubiertas": return { ...conSistemas,absortancia:CasoLuque.base.cubiertas[0].absortancia,sistema:sistemasPara("cubierta")[0]?.[0] ?? "",nombre:"Cubierta "+(lista.length+1),pendiente:0,tipoCubierta:"Plana" };
      case "aberturas":
        if (!e().muros.length) throw new Error("Agregá primero un muro exterior.");
        return {nombre:"Abertura "+(lista.length+1),muro:e().muros[0].id,tipo:"ventana",area:0,
          u:5.7,fraccionVidrio:0.8,factorSolar:0.8,sombra:1,vidrio:"simple",sistemaAbertura:"",proteccion:"Sin protección"};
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
  function borrar(ruta, i) {
    const fila = get(ruta)[i];
    if (ruta.endsWith(".muros") && e().aberturas.some(a => a.muro === fila.id)) {
      throw new Error("Reasigná o quitá las aberturas de ese muro antes de eliminarlo.");
    }
    if (ruta === "biblioteca.sistemas" && [estado.base,estado.propuesta]
      .some(s => s.sistemaPiso===fila.id || s.aberturas.some(x=>x.sistemaAbertura===fila.id)
        || [...s.muros,...s.cubiertas].some(x => x.sistema === fila.id))) {
      throw new Error("El sistema está en uso. Reasigná las superficies antes de eliminarlo.");
    }
    if (ruta === "biblioteca.materiales" && b().sistemas.some(s => s.capas.some(c => c.material === fila.id))) {
      throw new Error("El material está en uso. Reasigná las capas antes de eliminarlo.");
    }
    get(ruta).splice(i,1);
  }
  function mostrarVolumen() {
    const el=panel.querySelector("[data-volumen]");
    if (el) el.textContent="Volumen interior " + n(p().volumen ?? (p().util>0 ? Motor.volumenProyecto(p()) : null),true) + " m³ · Piso sobre terreno " + n(p().piso ?? p().construida,true) + " m²";
  }
  function actualizarVista() {
    const abiertos=[...panel.querySelectorAll("details")].map(e=>e.open);
    recalcular();
    panel.querySelectorAll("details").forEach((e,i)=>{e.open=Boolean(abiertos[i]);});
  }
  function preparar(d) {
    d.proyecto.tipologia ??= "Vivienda unifamiliar";
    for (const x of [d.base,d.propuesta]) {
      x.sistemaPiso ??= "";
      x.capacidadEquipo ??= null;
      x.potenciaEquipo ??= null;
      x.cubiertas.forEach(c=>{c.tipoCubierta ??= c.pendiente ? "Inclinada" : "Plana";});
      x.aberturas.forEach(a=>{
        a.sistemaAbertura ??= "";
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
    if (modo==="estrategia") p().ensayo ??= {clave:"frio",indice:0,valor:null};
    escenario="propuesta";
    recalcular();
  }
  function mostrarSistema() {
    const s=estado.borrador;
    modal(sistemaEdicion.indice==null ? "Crear sistema constructivo" : "Editar sistema constructivo",campos("borrador",[
      ["nombre","Nombre"],["tipo","Aplicación","",[["","General"],["muro","Muro"],["cubierta","Cubierta"],["piso","Piso"],["abertura","Ventana o puerta"]]],
      ["modo","Definición","",[["directa","U directa"],["capas","Capas y resistencias"]]],...(s.modo==="directa" ? [["u","U (W/m²·K)"]] : [])])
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
    else if (tipo==="acs") defs=[["eficiencia","Eficiencia"],["solar","Fracción solar"],["energia","Fuente de energía","",Motor.flex]];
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
    if (!quitar && !x.nombre.trim()) throw new Error("Ingresá el nombre del equipo.");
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
        else if (tipo==="acs") Object.assign(prueba.acs,x);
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
    if (!(horas>=0 && horas<=24)) throw new Error("Ingresá entre 0 y 24 horas diarias.");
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
      ["Ocupación y consignas",servicios,servicios],
      ["Geometría · muro / cubierta / huecos (m²)", ...[base,z].map(s=>["muros","cubiertas","aberturas"].map(k=>n(areas(s,k),true)).join(" / "))],
      ["Muros",muestra(base,"muros"),muestra(z,"muros")],["Cubiertas",muestra(base,"cubiertas"),muestra(z,"cubiertas")],
      ["Aberturas",aberturas(base),aberturas(z)],
      ["Infiltración / higiene / mecánica (ren/h)",...[base,z].map(s=>[s.infiltracion,s.higiene,s.mecanica].map(x=>n(x,true)).join(" / "))],
      ["Refrigeración / calefacción",...[base,z].map(s=>esc(s.modoFrio)+" "+n(s.eficienciaFrio,true)+" / "+esc(s.modoCalor)+" "+n(s.eficienciaCalor,true))],
      ["Iluminación instalada (W)",...[base,z].map(s=>n(s.luces.reduce((a,l)=>a+l.potencia*l.cantidad,0),true))],
      ["Electrodomésticos",...[base,z].map(s=>s.equipos.map(x=>esc(x.nombre)+" ×"+n(x.cantidad,true)+(x.anual!=null ? " · "+n(x.anual,true)+" kWh/año" : " · "+n(x.potencia,true)+" W")).join("<br>") || "—")],
      ["Agua caliente",...[base,z].map(s=>n(s.acs.litrosPersonaDia,true)+" L/persona·día · "+n(s.acs.usoC,true)+" °C · "+n(100*s.acs.solar,true)+" % solar · "+esc(s.acs.energia))],
    ];
    return tarjeta("Estrategias y parámetros compartidos",tabla(["Parámetro","Caso base","Caso propuesto","Relación"],
      filas.map(([k,a,z])=>[k,a,z,a===z?"Coincide":"Cambia"])),
      "El clima, la ocupación y las consignas se comparten. La geometría puede cambiar en el modo personalizado.");
  }

  const acciones = {
    pagina: el => abrirPagina(el.dataset.pagina),
    validacion: () => abrirPagina("validacion"),
    mes: el => { mesActivo = Number(el.dataset.mes); detalleMes(); },
    escenario: el => { escenario = el.dataset.escenario; render(); if (pagina==="resultados") panel.querySelector(".memoria-datos").open=true; },
    guardar: () => { verificar(); Proyectos.guardar(localStorage,estado); anunciar("Proyecto guardado en este navegador."); },
    abrir: () => {
      let lista = [];
      try { lista = Proyectos.leer(localStorage).proyectos; } catch { anunciar("Guardado local inaccesible. Podés importar un JSON.",true); }
      modal("Abrir proyecto", `<div class="linea-botones">${boton("nuevo","Nuevo proyecto")}
        ${boton("caso","Abrir copia del Modelo U")}${boton("duplicar","Duplicar proyecto actual")}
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
    duplicar: () => { estado=Proyectos.duplicar(estado); dialogo.close(); recalcular(); anunciar("Copia creada. Guardala para conservarla."); },
    "abrir-guardado": el => {
      const d = Proyectos.abrir(Proyectos.leer(localStorage).proyectos[Number(el.dataset.indice)]);
      estado = preparar(d.estado);
      dialogo.close(); recalcular(); abrirPagina("resultados");
      if (d.motorOrigen !== Motor.version) anunciar("Proyecto guardado con otra versión del motor. Revisá el cálculo actual.", true);
    },
    "agregar-perfil": () => modal("Agregar perfil", `<label class="campo">Nombre del perfil
      <input id="nuevo-perfil" type="text" maxlength="40" placeholder="Ejemplo: cocina_nueva"></label>
      <div class="linea-botones">${boton("crear-perfil","Crear perfil","primario")}</div>`),
    "crear-perfil": () => {
      const nombre = dialogo.querySelector("#nuevo-perfil").value.trim();
      if (!Motor.nombrePerfilValido(nombre) || Object.hasOwn(p().perfiles,nombre)) {
        anunciar("Usá un ID único que empiece con letra y contenga letras, números, guiones o subguiones.",true);
        return;
      }
      p().perfiles[nombre] = Array(24).fill(0);
      dialogo.close(); recalcular();
      const seccion=[...panel.querySelectorAll("details")].find(el => el.querySelector('[data-accion="agregar-perfil"]') && el.querySelector("summary")?.textContent==="Perfiles de 24 horas");
      if (seccion) { seccion.open=true; seccion.parentElement.closest("details").open=true; }
      anunciar("Perfil agregado. Ingresá sus fracciones horarias.");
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
    "original-clima": () => { estado.clima=structuredClone(ClimaIncluido); recalcular(); anunciar("Clima de Pettirossi restaurado."); },
    "elegir-plantilla": el => {
      const {tipo}=el.dataset;
      const filas=bibliotecaActiva(tipo);
      modal("Elegir · "+equipoLabels[tipo],`<div class="linea-botones">${filas.map((x,i)=>
        boton("aplicar-plantilla",esc(x.nombre),"",`data-tipo="${tipo}" data-indice="${i}"`)).join("")}
        ${boton("editar-plantilla","Crear ficha personalizada","secundario",`data-tipo="${tipo}"`)}</div>`);
    },
    "aplicar-plantilla": el => {
      const {tipo,indice}=el.dataset;
      const x=structuredClone(bibliotecaActiva(tipo)[Number(indice)]);
      if (tipo==="frio") {
        const {nombre,fuente,estado,fecha,...datos}=x;
        Object.assign(e(),datos,{nombreClima:nombre});
      } else if (tipo==="acs") Object.assign(e().acs,x);
      else e()[tipo].push(x);
      dialogo.close(); actualizarVista(); anunciar("Equipo aplicado al caso "+(escenario==="base"?"base.":"propuesto."));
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
    "manual-descargar": () => guardarArchivo("Manual-de-usuario.html",ManualUsuario.html(),"text/html;charset=utf-8"),
    imprimir: () => window.print(),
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
      get(ruta).push(nuevaFila(ruta));
      actualizarVista();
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
    catch (e) { anunciar(e.message,true); }
  });
  document.querySelector("#menu").addEventListener("click", e => {
    const abierto = document.querySelector("#lateral").classList.toggle("abierto");
    e.currentTarget.setAttribute("aria-expanded",abierto);
  });
  function cambio(ev) {
    const el=ev.target;
    try {
      if (el.matches("[data-horario]")) { editarHorario(el); return; }
      if (el.matches("[data-estacion]")) { if (el.value==="pettirossi") acciones["original-clima"](); return; }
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
      if (ruta==="proyecto.ensayo.indice") valor=Number(valor);
      set(ruta,valor);
      if (ruta.startsWith("borrador.")) {
        if (ruta==="borrador.modo") mostrarSistema();
        return;
      }
      if (ruta==="proyecto.ensayo.clave") Object.assign(p().ensayo,{indice:0,valor:null});
      if (ruta==="proyecto.ensayo.indice") p().ensayo.valor=null;
      if (ruta.includes(".aberturas.") && ruta.endsWith(".tipo")) {
        const x=get(ruta.slice(0,-5));
        Object.assign(x,valor==="puerta" ? {u:3,fraccionVidrio:0,factorSolar:0,vidrio:"personalizado",sistemaAbertura:""} :
          {u:5.7,fraccionVidrio:0.8,factorSolar:0.8,vidrio:"simple",sistemaAbertura:""});
      }
      if (ruta.includes(".aberturas.") && ruta.endsWith(".vidrio") && valor==="simple") {
        Object.assign(get(ruta.slice(0,-7)),{u:5.7,factorSolar:0.8,fraccionVidrio:0.8,sistemaAbertura:""});
      }
      if (ruta.includes(".aberturas.") && /\.(u|factorSolar|fraccionVidrio)$/.test(ruta)) {
        set(ruta.replace(/[^.]+$/,"vidrio"),"personalizado");
      }
      if (/\.(ensayo\.(clave|indice)|sistema|sistemaPiso|sistemaAbertura|vidrio|perfil|tipo|muro)$/.test(ruta)) actualizarVista();
      else recalcular(false);
    } catch (e) { anunciar(e.message,true); }
  }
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
        if (dialogo.open) dialogo.close();
        recalcular(); abrirPagina("resultados");
        anunciar(d.motorOrigen === Motor.version ? "Proyecto importado." : "Proyecto importado. La versión del motor ha cambiado.");
      } else {
        const esClima = modoArchivo === "clima";
        const nuevo = esClima ? Proyectos.abrirClima(contenido) : Proyectos.abrirBiblioteca(contenido);
        if (!esClima) {
          const e=Evaluacion.escenarios({...estado,biblioteca:nuevo});
          Motor.validarEscenario(e.base,e.proyecto,nuevo);
          Motor.validarEscenario(e.propuesta,e.proyecto,nuevo);
        }
        estado[modoArchivo] = nuevo;
        preparar(estado);
        if (dialogo.open) dialogo.close();
        recalcular(); anunciar(esClima ? "Clima importado." : "Biblioteca importada.");
      }
    } catch (e) { anunciar(e.message,true); }
  });

  estado=preparar(estado);
  calcular();
  render();
  if (avisoInicio) anunciar(avisoInicio,true);
})();
