"use strict";
globalThis.Evaluacion = (() => {
  const clonar = structuredClone;
  const modos = [["fijo","Base convencional automática"],["personalizado","Dos escenarios personalizados"],
    ["estrategia","Una estrategia individual"]];
  const ensayos = {
    frio: ["Eficiencia de refrigeración global", "eficienciaFrio"],
    frioZona: ["COP de un equipo de zona", "climas", "copFrio"],
    muro: ["Absortancia de un muro", "muros", "absortancia"],
    cubierta: ["Absortancia de una cubierta", "cubiertas", "absortancia"],
    sombra: ["Factor de sombreado de una abertura", "aberturas", "sombra"],
    vidrio: ["Factor solar de una abertura", "aberturas", "factorSolar"],
    luz: ["Potencia de una luminaria (W)", "luces", "potencia"],
    suelo: ["Transmitancia de piso (W/(m²·K))", "uPiso"],
    acs: ["Fracción solar de agua caliente", "acs", "solar"],
  };

  function nuevoProyecto(predeterminados) {
    const d = Proyectos.duplicar(predeterminados ?? Proyectos.nuevo());
    Object.assign(d.proyecto, {
      nombre: "Nueva vivienda", ubicacion: "", zona: "Por identificar",
      tipologia: "Vivienda unifamiliar", tipoComparacion: "fijo", baseAutomatica: true,
      construida: null, util: null, climatizada: null, piso: null, ensayo: undefined, modoTermico:"ambientes",modoParticiones:"estandar",ambientes:[],
    });
    if (!predeterminados) d.propuesta=clonar(d.base);
    for (const k of ["muros","cubiertas","aberturas","particiones","climas","aireAmbientes"]) d.propuesta[k] = [];
    d.propuesta.aire=Zonas.nuevoAire();
    d.base = clonar(d.propuesta);
    return d;
  }

  // Se transfieren geometría y servicios. Los valores de referencia tienen
  // origen en el caso experimental de Luque, sin generalización normativa.
  function convencional(propuesta, biblioteca) {
    const experimento = biblioteca.usarConvencional09 && biblioteca.convencional09;
    const ref = experimento || biblioteca.convencional || ConvencionalParaguay;
    const base = clonar(propuesta);
    for (const [clave, plantilla] of [["muros",ref.muro],["cubiertas",ref.cubierta]]) {
      if (base[clave].length && !biblioteca.sistemas.some(x => x.id === plantilla.sistema)) {
        throw new Error("Falta el sistema convencional de " + clave + " en la biblioteca. Restaurar el sistema o personalizar el caso convencional.");
      }
      base[clave].forEach(superficie => Object.assign(superficie, {
        sistema: plantilla.sistema, absortancia: plantilla.absortancia, hExterior: plantilla.hExterior, emisividad: plantilla.emisividad,
      }));
    }
    base.aberturas.forEach(a => {
      const convencional = a.tipo==="puerta" ? ref.puerta : ref.ventana;
      const vidrio = a.tipo === "puerta" && a.fraccionVidrio > 0 ? ref.ventana : convencional;
      Object.assign(a, { u: convencional.u, factorSolar: vidrio.factorSolar, sombra: convencional.sombra });
      a.sistemaAbertura="";
      a.alcanceSolar="vidrio";
      a.vidrio=a.tipo==="ventana"?"simple":"personalizado";
      a.proteccion="Sin protección";
    });
    if (experimento) {
      for (const a of base.aberturas) {
        if (a.tipo === "ventana") a.fraccionVidrio = ref.ventana.fraccionVidrio;
      }
      for (const x of base.cubiertas) Object.assign(x,{entretecho:false,factorEntretecho:1});
    }
    Object.assign(base,ref.termicos);
    base.sistemaPiso="";
    base.nombreClima="Equipo dividido convencional · supuesto";
    base.luces.forEach(l => Object.assign(l,ref.luz));
    Object.assign(base.acs, ref.acs, {tipoACS:"ducha"});
    for (const x of base.climas??[]) {
      x.tecnologia="Convencional";
      x.nombre=base.nombreClima;
      x.copFrio=Motor.rendimiento(ref.termicos.modoFrio,ref.termicos.eficienciaFrio);
      x.copCalor=Motor.rendimiento(ref.termicos.modoCalor,ref.termicos.eficienciaCalor);
      x.unidadFrio="COP";
      x.eficienciaFrio=x.copFrio;
    }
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
    const multi=p.modoTermico==="ambientes";
    const amb=multi?Zonas.areas(p,estado.propuesta):null;
    const proyecto = { ...p, ...(amb ?? {piso:p.piso ?? (p.niveles===1?p.util:null)}) };
    const base = aplicarTransmitancias(automatico ? convencional(estado.propuesta, estado.biblioteca) : estado.base,estado.biblioteca);
    const aplicarAire = escenario => {
      if (escenario.aire && (!multi || proyecto.volumen>0)) {
        Object.assign(escenario,Zonas.aire(escenario.aire, Motor.volumenProyecto(proyecto)||1,escenario));
        if (!multi && escenario.aire.tipo!=="legado" && !escenario.mecanica) escenario.ventiladorW=0;
      }
      return escenario;
    };
    if (p.tipoComparacion !== "estrategia" || !p.ensayo) {
      return { proyecto, base:aplicarAire(base), propuesta:aplicarAire(aplicarTransmitancias(estado.propuesta,estado.biblioteca)) };
    }
    const propuesta = clonar(base);
    if (multi && p.ensayo.clave==="frio") throw new Error("En modo por ambientes seleccionar el COP de un equipo de zona.");
    const cambio = objetivo(propuesta,p.ensayo);
    if (!cambio) throw new Error("Seleccionar un elemento disponible para evaluar la estrategia.");
    if (p.ensayo.clave==="frioZona" && p.ensayo.valor!=null) {
      cambio.elemento.unidadFrio="COP";
      cambio.elemento.eficienciaFrio=p.ensayo.valor;
    } else cambio.elemento[cambio.campo] = p.ensayo.valor ?? cambio.elemento[cambio.campo];
    return { proyecto, base:aplicarAire(base), propuesta:aplicarAire(propuesta) };
  }

  function calcular(estado,conjunto=escenarios(estado)) {
    const {proyecto,base,propuesta}=conjunto;
    const motor=proyecto.modoTermico==="ambientes"?Multizona:Motor;
    return motor.comparar(proyecto,base,propuesta,estado.biblioteca,estado.clima);
  }

  return { modos, ensayos, nuevoProyecto, escenarios, convencional, objetivo, calcular };
})();
