"use strict";
globalThis.Motor = (() => {
  const U = Unidades;
  const version = "0.1.0";
  const usos = ["refrigeracion", "calefaccion", "iluminacion", "equipos", "acs", "ventiladores"];
  const semanaMes = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const camposClima = ["temperaturaC", "rocioC", "humedadPct", "presionPa", "ghiWh", "dniWh",
    "dhiWh", "vientoGrados", "vientoMs"];
  const flex = ["electricidad", "glp", "biomasa", "otro"];
  const tiposEficiencia = ["COP", "EER (Btu/Wh)", "EER (W/W)", "Estacional (W/W)", "Rendimiento"];
  const escalar = (s, f) => s.reduce((a, x) => a + f(x), 0);
  const num = (x, path, min = 0, max = Infinity) => {
    if (!Number.isFinite(x) || x < min || x > max) {
      const medida=min===1e-9?"mayor que cero":"igual o superior a "+min.toLocaleString("es-PY");
      const rango=max===Infinity?medida:"entre "+min.toLocaleString("es-PY")+" y "+max.toLocaleString("es-PY");
      if(path==="Superficie útil") throw new Error("Superficie útil pendiente. Registrar un área mayor que cero en Ambientes y envolvente o en Datos generales para el modelo de zona única.");
      throw new Error(path+". Se requiere un valor "+rango+".");
    }
    return x;
  };
  const positivo = (x, k, min = 1e-9) => num(x, k, min);
  const texto = (x, k) => {
    if (typeof x !== "string" || !x.trim()) throw new Error(`${k}. Completar este campo.`);
    return x;
  };
  const lista = (x, k, max = 200) => {
    if (!Array.isArray(x) || x.length > max) throw new Error(`${k}: se requiere una lista de hasta ${max} filas.`);
    return x;
  };
  const objeto = (x, k) => {
    if (!x || typeof x !== "object" || Array.isArray(x)) throw new Error(`${k}. Verificar que la ficha del proyecto esté completa.`);
    return x;
  };
  const opcion = (x, k, valores) => {
    if (!valores.includes(x)) throw new Error(`${k}: seleccionar ${valores.join(" / ")}.`);
    return x;
  };

  // T01. Capas homogéneas en serie o resistencias declaradas.
  function transmitancia(sistema, materiales) {
    objeto(sistema, "Sistema constructivo");
    opcion(sistema.modo, "Modo del sistema", ["directa", "capas"]);
    if (sistema.modo === "directa") return positivo(sistema.u, sistema.nombre + " · U");
    const r = num(sistema.rsi, "Rsi") + num(sistema.rse, "Rse") +
      escalar(lista(sistema.capas, "Capas"), capa => {
        if (capa.r !== null) return num(capa.r, "R declarada");
        const material = materiales.find(m => m.id === capa.material);
        if (!material) throw new Error("Capa sin material disponible");
        if (material.r !== null) return num(material.r, "R declarada del material");
        return num(capa.espesor ?? material.espesor, "Espesor") / positivo(material.lambda, "Conductividad");
      });
    return 1 / positivo(r, "Resistencia total");
  }

  // T02. Las aberturas pertenecen a una sola fila de muro y se descuentan una vez.
  function areasNetas(muros, aberturas) {
    const totales = new Map();
    for (const m of muros) {
      texto(m.id, "Identificador de muro");
      if (totales.has(m.id)) throw new Error(`Registro de muro repetido. Revisar las fachadas en Ambientes y envolvente.`);
      totales.set(m.id, { bruto: num(m.area, "Área de muro"), descuento: 0, vidrio: 0 });
    }
    for (const a of aberturas) {
      const fila = totales.get(a.muro);
      if (!fila) throw new Error(`La abertura ${a.nombre} requiere un muro existente.`);
      fila.descuento += num(a.area, "Área de abertura");
      fila.vidrio += a.area * num(a.fraccionVidrio, "Fracción vidriada", 0, 1);
    }
    return muros.map(m => {
      const {bruto, descuento, vidrio} = totales.get(m.id);
      if (descuento - bruto > 1e-8) throw new Error(`Aberturas superiores al área de ${m.nombre}.`);
      return { id: m.id, bruto, aberturas: descuento, neto: Math.max(0, bruto - descuento),
        vidrio, wwr: bruto ? vidrio / bruto : null };
    });
  }

  // V01, T03, S03 y S04.
  const hAire = (ach, volumen) => U.kgAireM3 * U.cpAireJkgK * U.renovacionesAM3s(ach, volumen);
  const hTransmision = (u, area) => u * area;
  const solarOpaco = (h, alpha, irradiancia, hExt) => h * alpha * irradiancia / hExt;
  const solarVidrio = (area, fraccion, g, sombra, irradiancia) => area * fraccion * g * sombra * irradiancia;
  const fraccionSolar = a => a.alcanceSolar === "conjunto" ? 1 : a.fraccionVidrio;
  const factorCubierta = x => x.entretecho ? x.factorEntretecho : 1;
  const volumenProyecto = p => p.volumen ?? p.util * p.altura;
  const perfil = (p, k) => {
    if (!Object.hasOwn(p.perfiles, k)) throw new Error(`Perfil horario inexistente. Revisar los perfiles de 24 horas y las asignaciones en Sistemas activos.`);
    return p.perfiles[k];
  };

  // Q01. Consumo declarado anual prevalece. La potencia es de entrada.
  function potenciaEquipo(e, factor, horasAnuales) {
    return factor * e.cantidad * (e.anual === null ? e.potencia : e.anual * 1000 / horasAnuales);
  }

  // W01. Un litro de agua ≈ un kilogramo. Solar resta demanda útil.
  function aguaCaliente(acs, personas, dias) {
    const util = personas * dias * acs.litrosPersonaDia * U.cpAguaKJkgK *
      Math.max(0, acs.usoC - acs.entradaC) / 3600;
    return { util, final: util * (1 - acs.solar) / acs.eficiencia };
  }

  // H02. Integra dT/dt = (B − H·T + P)/C con forzantes constantes.
  function pasoTermico(t, B, H, C, horas, consignaCalor, consignaFrio) {
    const s = horas * 3600;
    const x = H * s / C;
    const atenuado = -Math.expm1(-x);
    const coef = x > 1e-8 ? atenuado / H : s / C * (1 - x / 2);
    const libre = t + coef * (B - H * t);
    const limite = Math.max(consignaCalor, Math.min(consignaFrio, libre));
    const potencia = (limite - libre) / coef;
    const forzanteInicial = B - H * t + potencia;
    const medioCoef = x > 1e-4 ? (1 - atenuado / x) / H : s / C * (0.5 - x / 6 + x * x / 24);
    return { t: limite, media: t + medioCoef * forzanteInicial, libre,
      calor: U.kWh(Math.max(0, potencia), horas), frio: U.kWh(Math.max(0, -potencia), horas) };
  }

  function rendimiento(modo, valor) {
    opcion(modo, "Tipo de eficiencia", tiposEficiencia);
    positivo(valor, "Eficiencia");
    if (modo === "Rendimiento") num(valor, "Rendimiento", 0, 1);
    return modo === "EER (Btu/Wh)" ? U.eerBtuACOP(valor) : valor;
  }

  function validarBiblioteca(b) {
    objeto(b, "Biblioteca");
    if (b.version !== 1) throw new Error("Versión de biblioteca no compatible.");
    for (const clave of ["materiales", "sistemas"]) {
      const ids = new Set();
      for (const fila of lista(b[clave], clave)) {
        texto(fila.nombre, "Nombre");
        texto(fila.id, "Identificador");
        if (ids.has(fila.id)) throw new Error(`Registro repetido en la Biblioteca técnica. Revisar las fichas del proyecto.`);
        ids.add(fila.id);
        if (clave === "sistemas") transmitancia(fila, b.materiales);
        else {
          for (const k of ["lambda", "densidad", "calor", "espesor", "r"]) {
            if (fila[k] !== null) num(fila[k], {lambda:"Conductividad térmica",densidad:"Densidad",calor:"Calor específico",espesor:"Espesor",r:"Resistencia térmica"}[k], k === "lambda" ? 1e-9 : 0);
          }
        }
      }
    }
    for (const equipo of lista(b.equipos, "Equipos de biblioteca")) validarEquipo(equipo);
    return b;
  }

  function validarEquipo(e, p) {
    texto(e.nombre, "Equipo");
    num(e.cantidad, "Cantidad de equipos");
    num(e.potencia, "Potencia de entrada del equipo");
    if (e.anual !== null) num(e.anual, "Consumo anual declarado");
    if (e.eficiencia !== null) positivo(e.eficiencia, "Eficiencia informativa del equipo");
    num(e.calor, "Fracción sensible", 0, 1);
    opcion(e.fuenteEnergia, "Fuente energética", flex);
    if (p) {
      const valores = perfil(p, e.perfil);
      if (e.anual > 0 && !valores.some(x => x > 0)) throw new Error(`${e.nombre}: consumo declarado sin horario activo.`);
    } else texto(e.perfil, "Perfil");
  }

  function validarClima(c) {
    objeto(c, "Clima");
    texto(c.nombre, "Estación");
    texto(c.periodo, "Período");
    texto(c.fuente, "Fuente climática");
    num(c.latitud, "Latitud", -90, 90);
    num(c.longitud, "Longitud", -180, 180);
    num(c.utc, "Huso UTC", -14, 14);
    if (JSON.stringify(c.campos) !== JSON.stringify(camposClima)) throw new Error("Columnas climáticas incompatibles.");
    if (!Array.isArray(c.meses) || c.meses.length !== 12) throw new Error("Se requieren doce meses de clima.");
    if (!Array.isArray(c.terreno05mC) || c.terreno05mC.length !== 12) throw new Error("Se requieren doce temperaturas de terreno.");
    const limites = [[-95, 70], [-95, 70], [0, 110], [31000, 120000], [0, 1600], [0, 1600],
      [0, 1600], [0, 360], [0, 100]];
    c.meses.forEach((m, i) => {
      if (!Array.isArray(m) || m.length !== semanaMes[i] * 24) throw new Error(`Horas inválidas en mes ${i + 1}.`);
      num(c.terreno05mC[i], "Temperatura de terreno", -95, 70);
      m.forEach((h, j) => {
        if (!Array.isArray(h) || h.length !== camposClima.length) throw new Error(`Mes ${i + 1}, fila ${j + 1}: columnas incompletas.`);
        h.forEach((x, k) => {
          if (!Number.isFinite(x) || x < limites[k][0] || x > limites[k][1]) {
            throw new Error(`Dato climático inválido en el mes ${i + 1}, hora ${j + 1}. Revisar ${["la temperatura exterior","el punto de rocío","la humedad relativa","la presión","la irradiación global horizontal","la irradiación directa normal","la irradiación difusa horizontal","la dirección del viento","la velocidad del viento"][k]}.`);
          }
        });
      });
    });
    return c;
  }

  const nombrePerfilValido = k => /^[a-zA-Z][a-zA-Z0-9_-]{0,39}$/.test(k);

  function validarProyecto(p) {
    objeto(p, "Proyecto");
    for (const k of ["id", "nombre", "ubicacion", "zona"]) texto(p[k], {id:"Identificación del proyecto",nombre:"Nombre del proyecto",ubicacion:"Ubicación",zona:"Zona bioclimática"}[k]);
    opcion(p.tipoComparacion, "Comparación", ["fijo", "personalizado", "estrategia"]);
    positivo(p.construida, "Superficie construida");
    positivo(p.util, "Superficie útil");
    num(p.climatizada, "Área climatizada", 0, p.util);
    num(p.personas, "Ocupación");
    if (!Number.isInteger(p.niveles)) throw new Error("Los niveles deben ser enteros.");
    num(p.niveles, "Niveles", 1);
    positivo(p.altura, "Altura");
    if (p.volumen !== null) positivo(p.volumen, "Volumen");
    num(p.piso, "Piso sobre terreno");
    num(p.rotacion, "Orientación", -360, 360);
    num(p.albedo, "Albedo", 0, 1);
    num(p.consignaFrio, "Consigna de refrigeración", 5, 45);
    num(p.consignaCalor, "Consigna de calefacción", 5, p.consignaFrio);
    num(p.sensibleDespierto, "Calor por persona despierta");
    num(p.sensibleDormido, "Calor por persona dormida");
    if (p.tarifa !== null) num(p.tarifa, "Tarifa");
    if (p.inversion !== null) num(p.inversion, "Inversión");
    num(p.mantenimiento, "Costo anual de mantenimiento adicional");
    for (const [k, v] of Object.entries(objeto(p.perfiles, "Perfiles"))) {
      if (!nombrePerfilValido(k)) throw new Error("El nombre de perfil debe iniciar con letra y usar hasta 40 letras, números, guiones o subguiones.");
      if (!Array.isArray(v) || v.length !== 24) throw new Error(`Perfil horario incompleto. Registrar un valor para cada una de las 24 horas.`);
      v.forEach((x,hora) => num(x, "Perfil horario de las "+hora+" h", 0, 1));
    }
    const despiertos = perfil(p, "despiertos");
    const dormidos = perfil(p, "dormidos");
    perfil(p, "climatizacion");
    perfil(p, "ventilacionMecanica");
    despiertos.forEach((x, h) => num(x + dormidos[h], "Presencia total", 0, 1));
    return p;
  }

  function validarEscenario(e, p, b) {
    objeto(e, "Escenario");
    const geometria = areasNetas(lista(e.muros, "Muros"), lista(e.aberturas, "Aberturas"));
    for (const item of [...e.muros, ...lista(e.cubiertas, "Cubiertas")]) {
      texto(item.nombre, "Nombre de superficie");
      num(item.area, "Área de superficie");
      num(item.azimut, "Azimut", 0, 360);
      if (Object.hasOwn(item, "pendiente") || e.cubiertas.includes(item)) num(item.pendiente, "Pendiente", 0, 90);
      num(item.absortancia, "Absortancia", 0, 1);
      num(item.emisividad, "Emisividad", 0, 1);
      positivo(item.hExterior, "Coeficiente superficial exterior");
      if (item.entretecho) num(item.factorEntretecho, "Factor solar efectivo del conjunto con entretecho", 0, 1);
      const sistema = b.sistemas.find(s => s.id === item.sistema);
      if (!sistema) throw new Error(`${item.nombre}: sistema constructivo faltante.`);
    }
    for (const item of e.aberturas) {
      texto(item.nombre, "Abertura");
      opcion(item.tipo, "Tipo de abertura", ["ventana", "puerta"]);
      num(item.u, "U de abertura");
      num(item.factorSolar, "Factor solar", 0, 1);
      if (item.alcanceSolar) opcion(item.alcanceSolar, "Alcance del factor solar", ["vidrio","conjunto"]);
      num(item.sombra, "Factor de sombra", 0, 1);
    }
    for (const k of ["uPiso", "puentesWK", "infiltracion", "higiene", "mecanica", "ventiladorW"]) num(e[k], k);
    positivo(e.capacidad, "Capacidad térmica específica");
    rendimiento(e.modoFrio, e.eficienciaFrio);
    rendimiento(e.modoCalor, e.eficienciaCalor);
    for (const l of lista(e.luces, "Iluminación")) {
      texto(l.nombre, "Luminaria");
      num(l.cantidad, "Cantidad de luminarias");
      num(l.potencia, "Potencia de iluminación");
      num(l.control, "Fracción tras control", 0, 1);
      num(l.calor, "Fracción sensible", 0, 1);
      perfil(p, l.perfil);
    }
    for (const a of lista(e.equipos, "Equipos")) validarEquipo(a, p);
    for (const f of e.ventiladores ?? []) {
      texto(f.nombre,"Ventilador de circulación");
      num(f.cantidad,"Cantidad de ventiladores");
      num(f.potencia,"Potencia del ventilador");
      perfil(p,f.perfil);
    }
    const acs = objeto(e.acs, "ACS");
    num(acs.litrosPersonaDia, "Agua por persona");
    if (acs.usuarios!=null) num(acs.usuarios,"Usuarios de agua caliente");
    num(acs.entradaC, "Temperatura de entrada de ACS", 0, 100);
    num(acs.usoC, "Temperatura de uso de ACS", 0, 100);
    positivo(acs.eficiencia, "Eficiencia de ACS");
    num(acs.solar, "Fracción solar de ACS", 0, 1);
    opcion(acs.energia, "Energía de ACS", flex);
    return geometria;
  }

  const cero = () => Object.fromEntries(usos.map(k => [k, 0]));
  const fuentesVacias = () => Object.fromEntries(flex.map(k=>[k,0]));
  const memoriaVacia = () => ({frio:0,calor:0,solarVidrio:0,solarOpaco:0,internas:0,
    transmision:0,aire:0,suelo:0,exteriorC:0,interiorC:0,acsUtil:0});
  const mesVacio = (mes,horas) => ({mes,horas,consumo:cero(),fuentes:fuentesVacias(),memoria:memoriaVacia()});
  function consolidar(meses,construida) {
    const anual = { consumo: {}, fuentes: {}, total: escalar(meses, m => m.total) };
    for (const k of usos) anual.consumo[k] = escalar(meses, m => m.consumo[k]);
    for (const k of flex) anual.fuentes[k] = escalar(meses, m => m.fuentes[k]);
    anual.intensidad = anual.total / construida;
    anual.frio = escalar(meses, m => m.memoria.frio);
    anual.calor = escalar(meses, m => m.memoria.calor);
    return anual;
  }
  function simular(p, e, b, c, geometria, posiciones) {
    const Hsuelo = hTransmision(e.uPiso, p.piso);
    const fichaU = Object.fromEntries(b.sistemas.map(s => [s.id, transmitancia(s, b.materiales)]));
    const porMuro = new Map(e.muros.map(m => [m.id, m.azimut]));
    const opacos = [...e.muros.map((m, i) => ({ ...m, area: geometria[i].neto, pendiente: 90 })), ...e.cubiertas]
      .map(m => ({ ...m, h: hTransmision(fichaU[m.sistema], m.area),
        cara: Solar.normal(m.azimut + p.rotacion, m.pendiente) }));
    const huecos = e.aberturas.map(a => ({ ...a, h: hTransmision(a.u, a.area),
      cara: Solar.normal(porMuro.get(a.muro) + p.rotacion, 90) }));
    const Henv = escalar(opacos, x => x.h) + escalar(huecos, x => x.h) + e.puentesWK;
    const Hair = hAire(e.infiltracion + e.higiene, volumenProyecto(p));
    const Hfan = hAire(e.mecanica, volumenProyecto(p));
    const C = e.capacidad * p.util * 1000;
    const capacidadClimatizada = p.climatizada / p.util;
    const copFrio = rendimiento(e.modoFrio, e.eficienciaFrio);
    const copCalor = rendimiento(e.modoCalor, e.eficienciaCalor);
    const ganancias = p.perfiles.despiertos.map((x, h) => p.personas *
      (x * p.sensibleDespierto + p.perfiles.dormidos[h] * p.sensibleDormido));
    const equiposDia = e.equipos.map(x => perfil(p, x.perfil)
      .map(f => potenciaEquipo(x, f, escalar(perfil(p, x.perfil), y => y) * 365 || 1)));
    const luzDia = e.luces.map(x => perfil(p, x.perfil).map(f => f * x.cantidad * x.potencia * x.control));
    let t = p.consignaFrio;
    let pos = 0;

    function calcularHora(datos, mes, h, salida) {
      const [exterior, , , , ghi, dni, dhi] = datos;
      const sol = posiciones[pos++];
      const irr = item => Solar.incidente(sol, item.cara, ghi, dni, dhi, p.albedo);
      const op = escalar(opacos, item => solarOpaco(item.h, item.absortancia, irr(item), item.hExterior) * factorCubierta(item));
      const gl = escalar(huecos, item => solarVidrio(item.area, fraccionSolar(item), item.factorSolar, item.sombra, irr(item)));
      const ventilacion = p.perfiles.ventilacionMecanica[h];
      const Hvent = Hair + Hfan * ventilacion;
      const terreno = c.terreno05mC[mes];
      const eq = equiposDia.reduce((sum, fila, i) => sum + fila[h] * e.equipos[i].calor, 0);
      const luz = luzDia.reduce((sum, a, i) => sum + a[h] * e.luces[i].calor, 0);
      const fan = escalar(e.ventiladores ?? [], x=>x.potencia*x.cantidad*perfil(p,x.perfil)[h]);
      const interna = eq + luz + ganancias[h] + fan;
      const habilitado = capacidadClimatizada > 0 && p.perfiles.climatizacion[h] === 1;
      const paso = pasoTermico(t, exterior * (Henv + Hvent) + terreno * Hsuelo + op + gl + interna,
        Henv + Hvent + Hsuelo, C, 1, habilitado ? p.consignaCalor : -Infinity,
        habilitado ? p.consignaFrio : Infinity);
      t = paso.t;
      if (!salida) return;
      const { consumo, fuentes, memoria } = salida;
      const frio = paso.frio * capacidadClimatizada;
      const calor = paso.calor * capacidadClimatizada;
      const electricidadDirecta = { refrigeracion: frio / copFrio, calefaccion: calor / copCalor,
        iluminacion: luzDia.reduce((a, v) => a + v[h], 0) / 1000,
        ventiladores: U.kWh(e.ventiladorW * ventilacion + fan, 1) };
      for (const [k, valor] of Object.entries(electricidadDirecta)) {
        consumo[k] += valor;
        fuentes.electricidad += valor;
      }
      equiposDia.forEach((fila, i) => {
        const consumoEquipo = U.kWh(fila[h], 1);
        consumo.equipos += consumoEquipo;
        fuentes[e.equipos[i].fuenteEnergia] += consumoEquipo;
      });
      memoria.frio += frio;
      memoria.calor += calor;
      memoria.solarVidrio += U.kWh(gl, 1);
      memoria.solarOpaco += U.kWh(op, 1);
      memoria.internas += U.kWh(interna, 1);
      memoria.transmision += U.kWh(Henv * (exterior - paso.media), 1);
      memoria.aire += U.kWh(Hvent * (exterior - paso.media), 1);
      memoria.suelo += U.kWh(Hsuelo * (terreno - paso.media), 1);
      memoria.exteriorC += exterior;
      memoria.interiorC += paso.media;
    }

    // Diciembre previo, mismo TMY. Reduce el transitorio de inicialización.
    pos = posiciones.length - c.meses[11].length;
    c.meses[11].forEach((datos, j) => calcularHora(datos, 11, j % 24));
    pos = 0;
    const meses = c.meses.map((horas, i) => {
      const salida = mesVacio(i+1,horas.length);
      horas.forEach((datos, j) => calcularHora(datos, i, j % 24, salida));
      const acs = aguaCaliente(e.acs, e.acs.usuarios??p.personas, horas.length / 24);
      salida.consumo.acs = acs.final;
      salida.fuentes[e.acs.energia] += acs.final;
      salida.memoria.acsUtil = acs.util;
      salida.memoria.exteriorC /= horas.length;
      salida.memoria.interiorC /= horas.length;
      salida.total = escalar(Object.values(salida.consumo), x => x);
      return salida;
    });
    const anual = consolidar(meses,p.construida);
    return { meses, anual, geometria, h: { envolvente: Henv, suelo: Hsuelo, aire: Hair, mecanica: Hfan },
      u: fichaU, capacidadJk: C, fraccionClimatizada: capacidadClimatizada };
  }

  // A01, A02 y K01. Las referencias del manual no entran en la interfaz del motor.
  function comparar(p, a, z, b, c) {
    validarProyecto(p);
    validarBiblioteca(b);
    validarClima(c);
    const ga = validarEscenario(a, p, b);
    const gz = validarEscenario(z, p, b);
    if (p.perfiles.climatizacion.some(x => x !== 0 && x !== 1)) {
      throw new Error("El mando de climatización es binario. Usar 0 o 1 por hora.");
    }
    const posiciones = c.meses.flatMap(m => m).map((_, i) =>
      Solar.posicion(Math.floor(i / 24) + 1, i % 24 + 0.5, c));
    const base = simular(p, a, b, c, ga, posiciones);
    const propuesta = simular(p, z, b, c, gz, posiciones);
    return compararResultados(p,base,propuesta,c);
  }

  function compararResultados(p,base,propuesta,c,multi=false) {
    if (!Number.isFinite(base.anual.total) || !Number.isFinite(propuesta.anual.total)) {
      throw new Error("El rango de los parámetros supera la capacidad numérica. Revisar unidades y magnitudes.");
    }
    const reduccion = base.anual.total - propuesta.anual.total;
    const economia = p.tarifa === null ? null : base.meses.map((m, i) =>
      (m.fuentes.electricidad - propuesta.meses[i].fuentes.electricidad) * p.tarifa);
    const ahorroBruto = economia && escalar(economia, x => x);
    const ahorroNeto = economia && ahorroBruto - p.mantenimiento;
    const retorno = ahorroNeto > 0 && p.inversion !== null ? p.inversion / ahorroNeto : null;
    const alertas = ["Balance sensible. Carga latente y ventilación pasiva sin modelar."];
    if (!multi && p.niveles !== 1) alertas.push("Los niveles se registran como metadato. Toda la geometría se agrupa en una zona.");
    if (p.piso === 0) alertas.push("Sin intercambio con terreno: el área de piso se fijó en cero.");
    if (p.util > p.construida) alertas.push("La superficie útil excede la construida. Revisar las definiciones.");
    if (!multi && p.climatizada < p.util) alertas.push("La energía de climatización se prorratea por superficie climatizada.");
    if (c.id !== "862180") alertas.push("Estación alternativa. Verificar que represente el emplazamiento.");
    if (p.tarifa === null) alertas.push("Ingresar la tarifa eléctrica para obtener el análisis económico.");
    return { version, base, propuesta, reduccion, ahorroPct: base.anual.total ? 100 * reduccion / base.anual.total : null,
      economia: { mensual: economia, bruto: ahorroBruto, neto: ahorroNeto, retorno }, alertas };
  }

  return { version, usos, tiposEficiencia, flex, comparar, transmitancia, areasNetas, hAire, hTransmision,
    solarOpaco, solarVidrio, fraccionSolar, factorCubierta, volumenProyecto, pasoTermico, rendimiento, aguaCaliente, potenciaEquipo,
    validarClima, validarBiblioteca, validarProyecto, validarEscenario, nombrePerfilValido, mesVacio, consolidar, compararResultados };
})();
