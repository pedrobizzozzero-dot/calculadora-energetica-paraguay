"use strict";
globalThis.Evaluacion = (() => {
  const clonar = structuredClone;
  const modos = [["fijo","Base convencional automática"],["personalizado","Dos escenarios personalizados"],
    ["estrategia","Una estrategia individual"]];
  const ensayos = {
    frio: ["Eficiencia de refrigeración", "eficienciaFrio"],
    muro: ["Absortancia de un muro", "muros", "absortancia"],
    cubierta: ["Absortancia de una cubierta", "cubiertas", "absortancia"],
    sombra: ["Factor de sombreado de una abertura", "aberturas", "sombra"],
    vidrio: ["Factor solar de una abertura", "aberturas", "factorSolar"],
    luz: ["Potencia de una luminaria (W)", "luces", "potencia"],
    suelo: ["Transmitancia de piso (W/m²·K)", "uPiso"],
    acs: ["Fracción solar de agua caliente", "acs", "solar"],
  };

  function nuevoProyecto(predeterminados) {
    const d = Proyectos.duplicar(predeterminados ?? Proyectos.nuevo());
    Object.assign(d.proyecto, {
      nombre: "Nueva vivienda", ubicacion: "", zona: "Por identificar",
      tipologia: "Vivienda unifamiliar", tipoComparacion: "fijo", baseAutomatica: true,
      construida: null, util: null, climatizada: null, piso: null, ensayo: undefined,
    });
    if (!predeterminados) d.propuesta=clonar(d.base);
    for (const k of ["muros","cubiertas","aberturas"]) d.propuesta[k] = [];
    d.base = clonar(d.propuesta);
    return d;
  }

  // Se transfieren geometría y servicios. Los valores de referencia tienen
  // origen en el caso experimental de Luque, sin generalización normativa.
  function convencional(propuesta, biblioteca) {
    const ref = CasoLuque.base;
    const base = clonar(propuesta);
    for (const [clave, plantilla] of [["muros",ref.muros[0]],["cubiertas",ref.cubiertas[0]]]) {
      if (base[clave].length && !biblioteca.sistemas.some(x => x.id === plantilla.sistema)) {
        throw new Error("Falta el sistema convencional de " + clave + " en la biblioteca. Restauralo o personalizá la base.");
      }
      base[clave].forEach(superficie => Object.assign(superficie, {
        sistema: plantilla.sistema, absortancia: plantilla.absortancia, hExterior: plantilla.hExterior, emisividad: plantilla.emisividad,
      }));
    }
    base.aberturas.forEach(a => {
      const convencional = ref.aberturas.find(x => x.tipo === a.tipo);
      const vidrio = a.tipo === "puerta" && a.fraccionVidrio > 0 ? ref.aberturas.find(x => x.tipo === "ventana") : convencional;
      Object.assign(a, { u: convencional.u, factorSolar: vidrio.factorSolar, sombra: convencional.sombra });
      a.sistemaAbertura="";
      a.vidrio=a.tipo==="ventana"?"simple":"personalizado";
      a.proteccion="Sin protección";
    });
    for (const k of ["capacidad","uPiso","puentesWK","modoFrio","eficienciaFrio","modoCalor","eficienciaCalor"]) base[k] = ref[k];
    base.sistemaPiso="";
    base.nombreClima="Split convencional · supuesto";
    base.luces.forEach(l => {
      const referencia = ref.luces.find(x => Boolean(x.calor) === Boolean(l.calor));
      l.potencia = referencia.potencia;
      l.control = referencia.control;
    });
    Object.assign(base.acs, { eficiencia: ref.acs.eficiencia, solar: ref.acs.solar, energia: ref.acs.energia });
    return base;
  }

  function objetivo(escenario, ensayo) {
    const definicion = ensayos[ensayo?.clave];
    if (!definicion) return null;
    const [,grupo,campo] = definicion;
    if (!campo) return { elemento: escenario, campo: grupo };
    const elemento = Array.isArray(escenario[grupo]) ? escenario[grupo][ensayo.indice] : escenario[grupo];
    return elemento ? { elemento, campo } : null;
  }

  function aplicarTransmitancias(escenario,biblioteca) {
    const salida=clonar(escenario);
    const u = id => Motor.transmitancia(biblioteca.sistemas.find(s=>s.id===id),biblioteca.materiales);
    if (salida.sistemaPiso) salida.uPiso=u(salida.sistemaPiso);
    for (const a of salida.aberturas) if (a.sistemaAbertura) a.u=u(a.sistemaAbertura);
    return salida;
  }

  function escenarios(estado) {
    const p = estado.proyecto;
    const automatico = p.tipoComparacion === "fijo" && p.baseAutomatica;
    const proyecto = { ...p, piso: p.piso ?? p.construida };
    const base = aplicarTransmitancias(automatico ? convencional(estado.propuesta, estado.biblioteca) : estado.base,estado.biblioteca);
    if (p.tipoComparacion !== "estrategia" || !p.ensayo) {
      return { proyecto, base, propuesta: aplicarTransmitancias(estado.propuesta,estado.biblioteca) };
    }
    const propuesta = clonar(base);
    const cambio = objetivo(propuesta,p.ensayo);
    if (!cambio) throw new Error("Elegí un elemento disponible para evaluar la estrategia.");
    cambio.elemento[cambio.campo] = p.ensayo.valor ?? cambio.elemento[cambio.campo];
    return { proyecto, base, propuesta };
  }

  return { modos, ensayos, nuevoProyecto, escenarios, convencional, objetivo };
})();
