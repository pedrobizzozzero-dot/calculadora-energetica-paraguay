"use strict";
globalThis.Proyectos = (() => {
  const copia = x => structuredClone(x);
  const clave = "energia-py-v1";
  const terminosProyecto = ["proyecto", "base", "propuesta", "biblioteca", "clima"];
  function nuevo(predeterminados) {
    const origen = predeterminados ?? { ...CasoLuque, biblioteca: BibliotecaOriginal, clima: ClimaIncluido };
    return copia(Object.fromEntries(terminosProyecto.map(k => [k, origen[k]])));
  }
  function empaquetar(estado) {
    const motor=estado.proyecto.modoTermico==="ambientes"?Multizona.version:Motor.version;
    return { formato: "energia-py/proyecto", esquema: 1, motor, ...nuevo(estado) };
  }
  function abrir(datos) {
    const d = typeof datos === "string" ? JSON.parse(datos) : datos;
    if (!d || d.formato !== "energia-py/proyecto" || d.esquema !== 1) throw new Error("Archivo de proyecto incompatible.");
    const estado = nuevo(d);
    Motor.validarBiblioteca(estado.biblioteca);
    Motor.validarClima(estado.clima);
    const {proyecto,base,propuesta}=globalThis.Evaluacion?.escenarios(estado) ?? estado;
    Motor.validarProyecto(proyecto);
    Motor.validarEscenario(base, proyecto, estado.biblioteca);
    Motor.validarEscenario(propuesta, proyecto, estado.biblioteca);
    if (proyecto.modoTermico==="ambientes") {
      Zonas.validar(proyecto,base,estado.biblioteca);
      Zonas.validar(proyecto,propuesta,estado.biblioteca);
    }
    return { estado, motorOrigen: d.motor };
  }
  function abrirBiblioteca(texto) {
    const d = JSON.parse(texto);
    return Motor.validarBiblioteca(d);
  }
  function abrirClima(texto) {
    return Motor.validarClima(JSON.parse(texto));
  }
  function leer(storage) {
    const guardado = storage.getItem(clave);
    if (!guardado) return { proyectos: [], predeterminados: null };
    const d = JSON.parse(guardado);
    if (!Array.isArray(d.proyectos)) throw new Error("El almacenamiento local tiene un formato inválido.");
    return d;
  }
  function guardar(storage, estado) {
    const datos = leer(storage);
    const archivo = empaquetar(estado);
    datos.proyectos = [archivo, ...datos.proyectos.filter(p => p.proyecto.id !== estado.proyecto.id)];
    storage.setItem(clave, JSON.stringify(datos));
    return archivo;
  }
  function guardarPredeterminados(storage, estado) {
    const datos = leer(storage);
    datos.predeterminados = estado ? empaquetar(estado) : null;
    storage.setItem(clave, JSON.stringify(datos));
  }
  function duplicar(estado) {
    const d = nuevo(estado);
    const id = globalThis.crypto?.randomUUID?.() ?? (Date.now() + "-" + Math.random().toString(36).slice(2));
    d.proyecto.id = id;
    d.proyecto.nombre += " (copia)";
    return d;
  }
  function csv(rows) {
    return "\uFEFF" + rows.map(row => row.map(celda => {
      if (celda === null || celda === undefined) return "";
      return '"' + String(celda).replaceAll('"', '""') + '"';
    }).join(",")).join("\r\n") + "\r\n";
  }
  function memoriaCSV(r) {
    const filas = [["escenario", "mes", "horas", ...Motor.usos.map(k => k + "_kWh"),
      "electricidad_kWh", "glp_kWh", "biomasa_kWh", "otro_kWh", "final_kWh", "refrigeracion_entregada_kWh",
      "calefaccion_entregada_kWh", "sol_vidrio_kWh", "sol_opaco_kWh", "internas_kWh", "transmision_kWh",
      "aire_kWh", "suelo_kWh", "exterior_C", "interior_C", "ACS_util_kWh", "ahorro_electrico_PYG"]];
    for (const escenario of ["base", "propuesta"]) {
      for (const m of r[escenario].meses) {
        filas.push([escenario, m.mes, m.horas, ...Motor.usos.map(k => m.consumo[k]),
          ...Motor.flex.map(k => m.fuentes[k]), m.total, ...Object.values(m.memoria),
          escenario === "propuesta" ? r.economia.mensual?.[m.mes - 1] : null]);
      }
    }
    return csv(filas);
  }
  return { nuevo, empaquetar, abrir, abrirBiblioteca, abrirClima, leer, guardar,
    guardarPredeterminados, duplicar, csv, memoriaCSV };
})();
