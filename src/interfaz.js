"use strict";
(() => {
  const meses = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const mesCompleto = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  const usos = { refrigeracion: "Refrigeración", calefaccion: "Calefacción", iluminacion: "Iluminación",
    equipos: "Equipos", acs: "Agua caliente", ventiladores: "Ventiladores" };
  const paginas = { resultados: ["▥","Resultados"], proyecto: ["▤","Datos del proyecto"],
    envolvente: ["◇","Envolvente"], pasivas: ["☼","Estrategias pasivas"], activos: ["↯","Sistemas activos"],
    administracion: ["⚙","Administración técnica"], validacion: ["✓","Validación"] };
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
  let pagina = "resultados";
  let escenario = "propuesta";
  let mesActivo = 0;
  let resultado, errorCalculo;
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
      const { proyecto, base, propuesta, biblioteca, clima } = estado;
      resultado = Motor.comparar(proyecto, base, propuesta, biblioteca, clima);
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
      .map(([x, label]) => `<option value="${esc(x)}"${x === valor ? " selected" : ""}>${esc(label)}</option>`).join("")}</select>`;
    const numerico = typeof valor === "number" || valor === null;
    return `<input ${atributos} type="${numerico ? "number" : "text"}" ${numerico ? 'step="any" inputmode="decimal"' : ""}
      value="${esc(valor)}">`;
  }
  const campo = (ruta, titulo, ayuda = "", choices) => `<label class="campo"><span>${titulo}</span>${control(ruta, titulo, choices)}
    ${ayuda ? `<small>${ayuda}</small>` : ""}</label>`;
  const campos = (prefijo, defs) => `<div class="campos">${defs.map(([k, l, h, o]) => campo(prefijo + "." + k, l, h, o)).join("")}</div>`;
  function editable(ruta, defs, tipo, extra = []) {
    const lista = get(ruta);
    const head = [...defs.map(d => d[1]), ...extra.map(d => d[0]), "Acción"];
    const filas = lista.map((row, i) => [
      ...defs.map(([k, label, values]) => control(ruta + "." + i + "." + k, label + " · fila " + (i + 1), values)),
      ...extra.map(d => d[1](row, i)),
      boton("quitar", "Quitar", "quitar", `data-lista="${ruta}" data-indice="${i}" aria-label="Quitar fila ${i + 1}"`),
    ]);
    return tabla(head, filas) + boton("agregar", "+ Agregar " + tipo, "secundario", `data-lista="${ruta}"`);
  }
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
    }).join("")}</div><details><summary>Ver ambos escenarios</summary>${tabla(["Uso","Base","Propuesta"], Motor.usos.map(k =>
      [usos[k], n(resultado.base.anual.consumo[k],true), n(propuesta.anual.consumo[k],true)]))}</details>`);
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
    return cab + indicadores() + (resultado ?
      `<div class="dos">${mensual()}${porUsos()}</div>
      ${nota("Estimación experimental. El balance calcula cargas sensibles y usa perfiles de operación supuestos.")}
      <section class="tarjeta resumen-referencia"><div><h2>Referencia del Modelo U</h2>
      <p class="bajada">Manual paraguayo · Tabla 4.3 y figura 4.6</p></div>${boton("validacion","Ver comparación →","secundario")}</section>
      ${economia()}${memoria()}` : "");
  }
  function tabs() {
    return `<div class="tabs" role="group" aria-label="Escenario">${[["base","Caso base"],["propuesta","Caso propuesto"]].map(([x,l]) =>
      boton("escenario", l, "", `data-escenario="${x}" aria-pressed="${escenario === x}"`)).join("")}</div>`;
  }
  function edicion(cuerpo) {
    const fijo = escenario === "base" && p().tipoComparacion !== "personalizado";
    return tabs() + (fijo ? nota("El caso base está fijado. Podés revisar sus valores o habilitar la comparación personalizada en Datos del proyecto.") : "")
      + `<fieldset ${fijo ? "disabled" : ""}>${cuerpo}</fieldset>`;
  }
  function perfilHorario(clave, etiqueta) {
    return `<tr><th scope="row">${esc(etiqueta)}</th>${p().perfiles[clave].map((_,i) =>
      `<td>${control("proyecto.perfiles."+clave+"."+i, etiqueta+" · "+i+":00")}</td>`).join("")}</tr>`;
  }
  function proyecto() {
    const datos = campos("proyecto", [
      ["nombre","Nombre del proyecto"],["ubicacion","Ubicación"],["zona","Zona bioclimática"],
      ["construida","Área construida (m²)","Denominador de la intensidad anual."],["util","Área útil (m²)"],
      ["climatizada","Área climatizada (m²)","Prorratea la energía de climatización."],["personas","Ocupantes"],
      ["niveles","Niveles"],["altura","Altura media (m)"],["volumen","Volumen interior (m³)","Vacío para calcular área útil × altura."],
      ["rotacion","Rotación del edificio (°)","Sentido horario desde el norte."],["piso","Piso en contacto con terreno (m²)"],
      ["tipoComparacion","Modo de comparación", "", [["fijo","Base fija"],["personalizado","Dos escenarios personalizados"],["estrategia","Estrategia individual"]]],
    ]);
    const ocupacion = `<div class="tabla"><table><thead><tr><th>Perfil</th>${Array.from({length:24}, (_,i) => `<th scope="col">${String(i).padStart(2,"0")}:00</th>`).join("")}</tr></thead><tbody>${Object.keys(p().perfiles)
      .map(k => perfilHorario(k,k)).join("")}</tbody></table></div>`;
    return encabezado("Datos del proyecto","Geometría general, nivel de servicio y horarios compartidos.")
      + tarjeta("Identificación y superficies", datos + (p().tipoComparacion === "estrategia"
        ? `<p class="bajada">Copiá el caso base y modificá un parámetro de la propuesta.</p>${boton("copiar-base","Copiar base a propuesta")}` : ""))
      + tarjeta("Ocupación y consignas", campos("proyecto", [["consignaFrio","Refrigeración (°C)"],["consignaCalor","Calefacción (°C)"],
        ["sensibleDespierto","Sensibles despierto (W/persona)"],["sensibleDormido","Sensibles dormido (W/persona)"]]) +
        `<details><summary>Editar perfiles de 24 horas</summary><p class="bajada">Fracciones de 0 a 1. El mando de climatización usa 0 o 1. El perfil diario se repite todo el año.</p>${ocupacion}${boton("agregar-perfil","+ Agregar perfil","secundario")}</details>`)
      + tarjeta("Costos", campos("proyecto", [["tarifa","Tarifa eléctrica (Gs/kWh)"],["inversion","Costo adicional (Gs)"],
        ["mantenimiento","Mantenimiento incremental (Gs/año)"]]));
  }
  function envolvente() {
    const g = resultado?.[escenario].geometria;
    const muros = editable(eRuta("muros"), [["id","ID"],["nombre","Muro"],["azimut","Azimut (°)"],["area","Área bruta (m²)"],
      ["sistema","Sistema",plantas()]], "muro", [
      ["Área neta (m²)",(_,i) => `<span data-neto="${i}">${n(g?.[i]?.neto,true)}</span>`],["WWR vidriado",(_,i) => `<span data-neto="${i}" data-tipo="wwr">${g?.[i]?.wwr == null ? "—" : n(100*g[i].wwr,true)+" %"}</span>`],
    ]);
    const cubiertas = editable(eRuta("cubiertas"), [["nombre","Cubierta"],["azimut","Azimut (°)"],
      ["pendiente","Pendiente (°)"],["area","Área real (m²)"],["sistema","Sistema",plantas()]], "cubierta");
    const aberturas = editable(eRuta("aberturas"), [["nombre","Abertura"],["muro","Muro",e().muros.map(m => [m.id,m.nombre])],
      ["tipo","Tipo",tiposAbertura],["area","Área total (m²)"],["u","U (W/m²K)"],["fraccionVidrio","Fracción vidriada"]], "abertura");
    return encabezado("Envolvente","Superficies, aberturas y sistemas constructivos por escenario.") + edicion(
      tarjeta("Muros exteriores", muros, "Cada abertura se descuenta del área bruta del muro al que pertenece.") +
      tarjeta("Cubiertas",cubiertas,"Pendiente desde la horizontal. Azimut hacia la caída del faldón.") +
      tarjeta("Ventanas y puertas",aberturas) + tarjeta("Suelo, masa y puentes térmicos", campos(escenario, [
        ["uPiso","U efectivo de suelo (W/m²K)","Transferencia simplificada hacia el terreno."],
        ["capacidad","Capacidad efectiva (kJ/m²K)"],["puentesWK","Puentes térmicos (W/K)"]])));
  }
  function pasivas() {
    function solar(ruta, tipo) {
      return tabla(["Superficie","Absortancia","Reflectancia","Emisividad","h exterior (W/m²K)"], get(ruta).map((m,i) => [
        esc(m.nombre), control(ruta+"."+i+".absortancia","Absortancia "+tipo), n(1-m.absortancia,true),
        control(ruta+"."+i+".emisividad","Emisividad "+tipo), control(ruta+"."+i+".hExterior","Coeficiente exterior "+tipo)]));
    }
    return encabezado("Estrategias pasivas","Superficies solares, sombreado y movimiento de aire.") + edicion(
      tarjeta("Radiación en elementos opacos", solar(eRuta("muros"),"muro")+solar(eRuta("cubiertas"),"cubierta"),
        "La emisividad queda registrada. Este balance no calcula el intercambio infrarrojo con el cielo.") +
      tarjeta("Vidrios y protecciones", tabla(["Abertura","SHGC","Multiplicador de sombra"], e().aberturas.map((a,i) =>
        [esc(a.nombre),control(eRuta("aberturas")+"."+i+".factorSolar","SHGC"),
          control(eRuta("aberturas")+"."+i+".sombra","Sombra")])), "Un factor de 1 deja pasar toda la radiación modelada. Un factor menor reduce esa fracción.") +
      tarjeta("Ventilación e infiltración", campos(escenario, [["infiltracion","Infiltración (ren/h)"],
        ["higiene","Ventilación higiénica no mecánica (ren/h)"],["mecanica","Ventilación mecánica a plena carga (ren/h)"],
        ["ventiladorW","Ventiladores (W)"]]), "Ingresá caudales distintos. El enfriamiento por apertura de ventanas queda pendiente.")) +
      tarjeta("Entorno solar compartido", campo("proyecto.albedo","Albedo del entorno"));
  }
  function activos() {
    return encabezado("Sistemas activos","Climatización, iluminación, equipamiento y agua caliente.") + edicion(
      tarjeta("Climatización", campos(escenario, [["modoFrio","Tipo de eficiencia de frío","",Motor.tiposEficiencia],
        ["eficienciaFrio","Eficiencia de frío"],["modoCalor","Tipo de eficiencia de calor","",Motor.tiposEficiencia],
        ["eficienciaCalor","Eficiencia de calor"]]),"El motor convierte la carga térmica sensible a energía final. EER admite Btu/Wh o W/W.") +
      tarjeta("Iluminación", editable(eRuta("luces"), [["nombre","Grupo"],["cantidad","Cantidad"],["potencia","W por unidad"],
        ["perfil","Perfil",perfiles()],["control","Fracción tras control"],["calor","Fracción sensible"]], "grupo"),
        "Mantené niveles de servicio equivalentes. Verificá iluminancia con un cálculo lumínico.") +
      tarjeta("Equipos", editable(eRuta("equipos"), [["nombre","Equipo"],["cantidad","Cantidad"],["potencia","W por unidad"],
        ["anual","kWh/año por unidad"],["perfil","Perfil",perfiles()],["eficiencia","Eficiencia informativa"],
        ["fuenteEnergia","Energético",Motor.flex],["calor","Fracción sensible"]], "equipo"),
        "El consumo anual declarado reemplaza a la potencia. El perfil distribuye el consumo en el tiempo.")
        + tarjeta("Agua caliente sanitaria", campos(eRuta("acs"), [["litrosPersonaDia","Litros por persona y día"],["entradaC","Temperatura de entrada (°C)"],
          ["usoC","Temperatura de uso (°C)"],["eficiencia","Rendimiento o COP de respaldo"],["solar","Fracción solar útil"],["energia","Energético de respaldo","",Motor.flex]])));
  }
  function administracion() {
    const material = editable("biblioteca.materiales",[["id","ID"],["nombre","Material"],["lambda","λ (W/mK)"],["densidad","Densidad (kg/m³)"],
      ["calor","Calor específico (J/kgK)"],["espesor","Espesor (m)"],["r","R declarada (m²K/W)"],
      ["estado","Estado",metadatos],["fuente","Fuente y observaciones"]], "material");
    const sistemas = editable("biblioteca.sistemas",[["id","ID"],["nombre","Sistema"],["modo","Ingreso",["directa","capas"]],
      ["u","U directa (W/m²K)"],["rsi","Rsi (m²K/W)"],["rse","Rse (m²K/W)"],["estado","Estado",metadatos],
      ["fuente","Fuente y observaciones"]], "sistema",[["U calculada", (s,i) => {
        try { return `<span data-u="${i}">${n(Motor.transmitancia(s,b().materiales),true)}</span>`; } catch { return `<span data-u="${i}">—</span>`; }
      }]]);
    const capas = b().sistemas.map((s,i) => `<details><summary>${esc(s.nombre)} · capas</summary>
      ${editable("biblioteca.sistemas."+i+".capas",[["material","Material",[["","R directa"],...b().materiales.map(m => [m.id,m.nombre])]],
        ["espesor","Espesor (m)"],["r","R directa (m²K/W)"]], "capa")}</details>`).join("");
    const equipos = editable("biblioteca.equipos",[["nombre","Equipo"],["cantidad","Cantidad"],["potencia","W"],["anual","kWh/año"],
      ["perfil","Perfil",perfiles()],["eficiencia","Eficiencia"],["fuenteEnergia","Energético",Motor.flex],["calor","Fracción sensible"],
      ["estado","Estado",metadatos],["fuente","Fuente y observaciones"]], "equipo");
    const c = estado.clima;
    return encabezado("Administración técnica","Biblioteca del proyecto, clima y valores predeterminados.")
      + tarjeta("Predeterminados y respaldo", `<p class="bajada">Cada proyecto conserva su biblioteca y su clima. Los predeterminados se usan al crear otro proyecto.</p>
        <div class="linea-botones">${boton("guardar-predeterminados","Usar proyecto actual como predeterminado")}
          ${boton("restaurar-predeterminados","Restaurar predeterminados originales")}
          ${boton("exportar-proyecto","Descargar respaldo del proyecto")}
          ${boton("exportar-biblioteca","Exportar biblioteca JSON")}${boton("importar-biblioteca","Importar biblioteca JSON")}</div>
        ${campos("biblioteca",[["consulta","Fecha de revisión de la biblioteca","AAAA-MM-DD"]])}`)
      + tarjeta("Materiales",material,"La densidad y el calor específico son informativos en el modelo de masa agregada.")
      + tarjeta("Sistemas constructivos",sistemas+capas,"Ingresá U directa o componé capas. Una resistencia declarada prevalece sobre espesor dividido por conductividad.")
      + tarjeta("Biblioteca de equipos",equipos+`<div class="linea-botones">${boton("aplicar-equipos","Agregar plantilla a propuesta")}</div>`,
        "Podés copiar una plantilla a la propuesta o agregar el primer equipo de biblioteca al escenario que estás editando.")
      + tarjeta("Datos climáticos", `<p class="bajada">${esc(c.nombre)} · ${esc(c.periodo)} · ${n(c.latitud,true)}°, ${n(c.longitud,true)}° · UTC${c.utc}</p>
        <p class="bajada">${esc(c.observaciones || "")}</p>
        <div class="linea-botones">${boton("exportar-clima","Exportar clima JSON")}${boton("importar-clima","Importar clima JSON")}
        ${boton("original-clima","Restaurar Pettirossi")}</div>
        <details><summary>Resumen climático mensual</summary>${tabla(["Mes","T media (°C)","HR (%)","GHI (kWh/m²)","DNI (kWh/m²)","DHI (kWh/m²)","Viento (m/s)","Terreno (°C)"],
          c.meses.map((m,i) => {
            const suma = k => m.reduce((a,h) => a+h[k],0);
            return [mesCompleto[i],n(suma(0)/m.length,true),n(suma(2)/m.length,true),...([4,5,6].map(k=>n(suma(k)/1000,true))),
              n(suma(8)/m.length,true),control("clima.terreno05mC."+i,"Terreno mensual")];
          }))}</details>`);
  }
  function validacion() {
    const ref = ReferenciaManual;
    const ra = ref.total.base;
    const rz = ref.total.propuesta;
    const r = resultado;
    const dif = (calculado, publicado) => n(calculado-publicado,true);
    const f = (label, ref, dato, extra = "") => [label,n(ref,true),n(dato,true),Number.isFinite(dato) ? dif(dato,ref) + extra : "—"];
    const original = p().id === CasoLuque.proyecto.id && JSON.stringify(Proyectos.nuevo(estado)) === JSON.stringify(Proyectos.nuevo());
    return encabezado("Validación","Comparación externa, procedencia de parámetros y memoria.") +
      tarjeta("Totales anuales del manual",
        (original ? "" : nota("Los datos actuales difieren del caso incluido. Las cifras publicadas siguen correspondiendo al Modelo U original.")) +
        tabla(["Indicador","Manual","Calculado","Diferencia"], [
          f("Caso base (kWh/año)",ra,r?.base.anual.total),f("Caso propuesto (kWh/año)",rz,r?.propuesta.anual.total),
          f("Reducción (kWh/año)",ra-rz,r?.reduccion),f("Ahorro (%)",100*(ra-rz)/ra,r?.ahorroPct," pp"),
          f("Intensidad base (kWh/m²·año)",ra/ref.area,r?.base.anual.intensidad),
          f("Intensidad propuesta (kWh/m²·año)",rz/ref.area,r?.propuesta.anual.intensidad),
          ...(r ? [["Desviación relativa base","—","—",n(100*(r.base.anual.total/ra-1),true)+" %"],
            ["Desviación relativa propuesta","—","—",n(100*(r.propuesta.anual.total/rz-1),true)+" %"]] : []),
        ]) + `<p class="bajada">Manual de Construcción Sostenible para la Vivienda Social en Paraguay, tabla 4.3 (pág. 183) y tabla 4.8 (pág. 199).</p>`,
        "La meta orientativa de ±15 % en ambos consumos se evalúa como diferencia absoluta relativa al manual.") +
      tarjeta("Desagregación publicada", tabla(["Uso","Manual base","Cálculo base","Manual propuesta","Cálculo propuesta"],
        Object.entries(ref.figura46).map(([k, m]) => {
          const calc = s => k === "climatizacion" ? s.anual.consumo.refrigeracion+s.anual.consumo.calefaccion : s.anual.consumo[k];
          return [usos[k] ?? "Climatización",n(m.base,true),r ? n(calc(r.base),true) : "—",n(m.propuesta,true),r ? n(calc(r.propuesta),true) : "—"];
        })) + nota("Figura 4.6, págs. 194–195. Los usos publicados suman 4.745,26 y 3.280,60 kWh/año. Los totales de tabla 4.3 se conservan como referencia principal.")) +
      tarjeta("Procedencia del caso incluido", tabla(["Grupo","Parámetros","Estado","Fuente o criterio"], CasoLuque.ficha.map(f => f.map(esc)))) +
      (r ? memoria() : "");
  }
  const vistas = { resultados, proyecto, envolvente, pasivas, activos, administracion, validacion };

  function render(foco = false) {
    nav.innerHTML = Object.entries(paginas).map(([k,[icono,label]]) =>
      boton("pagina", `<span class="icono" aria-hidden="true">${icono}</span>${label}`, "", `data-pagina="${k}"${k === pagina ? ' aria-current="page"' : ""}`)).join("");
    document.querySelector("#miga").textContent = paginas[pagina][1];
    panel.innerHTML = vistas[pagina]() + (pagina === "resultados" ? "" : `<div id="indicadores-arriba">${indicadores(true)}</div>`);
    const arriba = document.querySelector("#indicadores-arriba");
    if (arriba) panel.querySelector(".cabecera").after(arriba);
    detalleMes();
    if (foco) {
      document.querySelector("main").focus();
      window.scrollTo(0, 0);
    }
  }
  function recalcular(completo = true) {
    calcular();
    if (completo) render();
    else {
      document.querySelector("#indicadores-arriba").innerHTML = indicadores(true);
      panel.querySelectorAll("[data-neto]").forEach(el => {
        const i = Number(el.dataset.neto);
        const geom = resultado?.[escenario].geometria[i];
        el.textContent = el.dataset.tipo === "wwr" ? (geom?.wwr == null ? "—" : n(100*geom.wwr,true)+" %") : n(geom?.neto,true);
      });
      panel.querySelectorAll("[data-u]").forEach(el => {
        try { el.textContent = n(Motor.transmitancia(b().sistemas[Number(el.dataset.u)],b().materiales),true); }
        catch { el.textContent = "—"; }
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
    const conSistemas = {sistema:b().sistemas[0]?.id ?? "",azimut:0,area:0,absortancia:0.5,hExterior:20,emisividad:0.9};
    switch (ruta.split(".").at(-1)) {
      case "muros": return { ...conSistemas,id:"m-"+Date.now(),nombre:"Muro "+(lista.length+1) };
      case "cubiertas": return { ...conSistemas,nombre:"Cubierta "+(lista.length+1),pendiente:0 };
      case "aberturas":
        if (!e().muros.length) throw new Error("Agregá primero un muro exterior.");
        return {nombre:"Abertura "+(lista.length+1),muro:e().muros[0].id,tipo:"ventana",area:0,
          u:5.7,fraccionVidrio:0.8,factorSolar:0.8,sombra:1};
      case "luces": return {nombre:"Luminaria",cantidad:1,potencia:0,perfil:"luzInterior",control:1,calor:1};
      case "equipos":
        return ruta.startsWith("biblioteca") ? {nombre:"Equipo",cantidad:1,potencia:0,perfil:"continuo",anual:null,
          eficiencia:null,fuenteEnergia:"electricidad",calor:1,estado:"pendiente de verificación",fuente:"Fuente por indicar"}
          : structuredClone(b().equipos[0] ?? {nombre:"Equipo",cantidad:1,potencia:0,perfil:"continuo",anual:null,
            eficiencia:null,fuenteEnergia:"electricidad",calor:1});
      case "materiales": return {id:"mat-"+Date.now(),nombre:"Material",lambda:null,densidad:null,calor:null,
        espesor:null,r:null,estado:"pendiente de verificación",fuente:"Fuente por indicar"};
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
      .some(s => [...s.muros,...s.cubiertas].some(x => x.sistema === fila.id))) {
      throw new Error("El sistema está en uso. Reasigná las superficies antes de eliminarlo.");
    }
    if (ruta === "biblioteca.materiales" && b().sistemas.some(s => s.capas.some(c => c.material === fila.id))) {
      throw new Error("El material está en uso. Reasigná las capas antes de eliminarlo.");
    }
    get(ruta).splice(i,1);
  }
  const acciones = {
    pagina: el => abrirPagina(el.dataset.pagina),
    validacion: () => abrirPagina("validacion"),
    mes: el => { mesActivo = Number(el.dataset.mes); detalleMes(); },
    escenario: el => { escenario = el.dataset.escenario; render(); },
    guardar: () => { verificar(); Proyectos.guardar(localStorage,estado); anunciar("Proyecto guardado en este navegador."); },
    abrir: () => {
      let lista = [];
      try { lista = Proyectos.leer(localStorage).proyectos; } catch { anunciar("Guardado local inaccesible. Podés importar un JSON.",true); }
      modal("Abrir proyecto", `<div class="linea-botones">${boton("nuevo","Nuevo desde predeterminados")}
        ${boton("caso","Cargar Modelo U original")}${boton("duplicar","Duplicar proyecto actual")}
        ${boton("importar-proyecto","Importar JSON","primario")}</div>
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
      const d = Proyectos.leer(localStorage).predeterminados;
      estado = Proyectos.duplicar(d ? Proyectos.abrir(d).estado : Proyectos.nuevo());
      p().nombre = "Nuevo proyecto";
      dialogo.close(); recalcular(); abrirPagina("proyecto");
    },
    caso: () => { estado=Proyectos.nuevo(); escenario="propuesta"; dialogo.close(); recalcular(); abrirPagina("resultados"); },
    duplicar: () => { estado=Proyectos.duplicar(estado); dialogo.close(); recalcular(); anunciar("Copia creada. Guardala para conservarla."); },
    "abrir-guardado": el => {
      const d = Proyectos.abrir(Proyectos.leer(localStorage).proyectos[Number(el.dataset.indice)]);
      estado = d.estado;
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
      [...panel.querySelectorAll("details")].find(el => el.querySelector('[data-accion="agregar-perfil"]')).open = true;
      anunciar("Perfil agregado. Ingresá sus fracciones horarias.");
    },
    "copiar-base": () => { estado.propuesta=structuredClone(estado.base); recalcular(); anunciar("La propuesta ahora usa los parámetros base."); },
    "guardar-predeterminados": () => { verificar(); Proyectos.guardarPredeterminados(localStorage,estado); anunciar("Predeterminados guardados."); },
    "restaurar-predeterminados": () => { Proyectos.guardarPredeterminados(localStorage,null); anunciar("Predeterminados originales restaurados."); },
    "original-clima": () => { estado.clima=structuredClone(ClimaIncluido); recalcular(); anunciar("Clima de Pettirossi restaurado."); },
    "aplicar-equipos": () => {
      if (!b().equipos.length) throw new Error("Agregá primero una plantilla de equipo.");
      modal("Agregar equipo a propuesta",`<div class="linea-botones">${b().equipos.map((x,i) =>
        boton("equipo-propuesta",esc(x.nombre),"",`data-indice="${i}"`)).join("")}</div>`);
    },
    "equipo-propuesta": el => {
      estado.propuesta.equipos.push(structuredClone(b().equipos[Number(el.dataset.indice)]));
      dialogo.close(); recalcular(); anunciar("Equipo agregado a la propuesta.");
    },
    agregar: el => { const ruta=el.dataset.lista; get(ruta).push(nuevaFila(ruta)); recalcular(); },
    quitar: el => { borrar(el.dataset.lista,Number(el.dataset.indice)); recalcular(); },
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
  panel.addEventListener("change", ev => {
    const el = ev.target.closest("[data-ruta]");
    if (!el) return;
    const ruta = el.dataset.ruta;
    let valor = el.type === "number" ? (el.value === "" ? null : el.valueAsNumber) : el.value;
    if (el.validity.badInput) valor = NaN;
    const anterior = get(ruta);
    set(ruta,valor);
    // Los identificadores ya usados conservan sus relaciones al renombrarlos.
    if (ruta.endsWith(".id") && valor && anterior !== valor) {
      if (ruta.includes(".muros.")) e().aberturas.filter(x => x.muro === anterior).forEach(x => {x.muro=valor;});
      if (ruta.startsWith("biblioteca.sistemas")) [estado.base,estado.propuesta].forEach(s =>
        [...s.muros,...s.cubiertas].filter(x => x.sistema === anterior).forEach(x => {x.sistema=valor;}));
      if (ruta.startsWith("biblioteca.materiales")) b().sistemas.forEach(s =>
        s.capas.filter(x => x.material === anterior).forEach(x => {x.material=valor;}));
    }
    recalcular(ruta.endsWith(".id") || ruta.endsWith(".tipoComparacion"));
  });
  archivo.addEventListener("change", async () => {
    const f = archivo.files[0];
    if (!f) return;
    try {
      if (f.size > 20_000_000) throw new Error("El archivo supera 20 MB.");
      const contenido = (await f.text()).replace(/^\uFEFF/,"");
      if (modoArchivo === "proyecto") {
        const d = Proyectos.abrir(contenido);
        estado = d.estado;
        if (dialogo.open) dialogo.close();
        recalcular(); abrirPagina("resultados");
        anunciar(d.motorOrigen === Motor.version ? "Proyecto importado." : "Proyecto importado. La versión del motor ha cambiado.");
      } else {
        const esClima = modoArchivo === "clima";
        const nuevo = esClima ? Proyectos.abrirClima(contenido) : Proyectos.abrirBiblioteca(contenido);
        if (!esClima) {
          Motor.validarEscenario(estado.base,p(),nuevo);
          Motor.validarEscenario(estado.propuesta,p(),nuevo);
        }
        estado[modoArchivo] = nuevo;
        recalcular(); anunciar(esClima ? "Clima importado." : "Biblioteca importada.");
      }
    } catch (e) { anunciar(e.message,true); }
  });

  calcular();
  render();
  if (avisoInicio) anunciar(avisoInicio,true);
})();
