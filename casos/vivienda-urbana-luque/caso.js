"use strict";
globalThis.CasoLuque = (() => {
  const copiar = (valor) => structuredClone(valor);
  const hora = (funcion) => Array.from({ length: 24 }, (_, h) => funcion(h));
  // Tabla 4.2. "Hasta las" se interpreta como fin del intervalo. Los ceros de
  // madrugada son sueño según el texto. El intervalo 22–24 tiene desglose supuesto.
  const perfiles = {
    despiertos: hora(h => h < 6 ? 0 : h < 7 ? 0.25 : h < 9 ? 1 : h < 10 ? 0.25
      : h < 18 ? 0 : h < 19 ? 0.5 : h < 21 ? 1 : h < 22 ? 0.3 : 0),
    dormidos: hora(h => h < 7 || h >= 22 ? (h === 6 ? 0.75 : 1) : h === 21 ? 0.7 : 0),
    climatizacion: hora(h => h < 7 || h >= 18 ? 1 : 0),
    luzInterior: hora(h => (h >= 18 && h < 23) || h === 6 ? 1 : 0),
    luzExterior: hora(h => h >= 19 && h < 22 ? 1 : 0),
    cocina: hora(h => h === 7 || h === 12 || h === 19 ? 0.5 : 0),
    television: hora(h => h >= 19 && h < 22 ? 1 : 0),
    continuo: hora(() => 1),
    ventilacionMecanica: hora(h => h >= 18 && h < 23 ? 1 : 0),
  };
  const proyecto = {
    id: "luque-modelo-u", nombre: "Vivienda urbana histórica", ubicacion: "Luque, Paraguay",
    zona: "Zona 3 · Húmeda cálida", construida: 50.42, util: 45,
    climatizada: 39, personas: 4, niveles: 1, altura: 2.7, volumen: null,
    rotacion: 0, piso: 50.42, tarifa: null, inversion: null, mantenimiento: 0,
    albedo: 0.2, consignaFrio: 25, consignaCalor: 18, sensibleDespierto: 75, sensibleDormido: 55,
    perfiles, tipoComparacion: "fijo",
  };
  const muro = (id, nombre, azimut, area) => ({
    id, nombre, azimut, area, sistema: "muro-base", absortancia: 0.3, hExterior: 20, emisividad: 0.9,
  });
  const cubierta = (nombre, azimut) => ({
    nombre, azimut, pendiente: 18, area: 26.5, sistema: "techo-base",
    absortancia: 0.55, hExterior: 20, emisividad: 0.9,
  });
  const abertura = (nombre, muro, area, vidrio = true) => ({
    nombre, muro, area, tipo: vidrio ? "ventana" : "puerta", u: vidrio ? 5.7 : 3,
    factorSolar: vidrio ? 0.8 : 0, fraccionVidrio: vidrio ? 0.8 : 0, sombra: 1,
  });
  const base = {
    muros: [muro("n","Norte",0,19.2), muro("e","Este",90,20.25),
      muro("s","Sur",180,19.2), muro("o","Oeste",270,20.25)],
    cubiertas: [cubierta("Faldón Este",90), cubierta("Faldón Oeste",270)],
    aberturas: [abertura("Dormitorio 1","n",0.9), abertura("Baño","n",0.36),
      abertura("Puerta de servicio","n",1.7,false), abertura("Dormitorio 2","s",0.9),
      abertura("Estar","s",1.2), abertura("Puerta principal","s",1.8,false),
      abertura("Estar lateral","e",1.2)],
    capacidad: 100, uPiso: 0.65, puentesWK: 0,
    infiltracion: 0.45, higiene: 0.30, mecanica: 0, ventiladorW: 0,
    modoFrio: "COP", eficienciaFrio: 2.8, modoCalor: "COP", eficienciaCalor: 3,
    luces: [
      { nombre: "Interior", cantidad: 5, potencia: 18, perfil: "luzInterior", control: 1, calor: 1 },
      { nombre: "Exterior", cantidad: 4, potencia: 18, perfil: "luzExterior", control: 1, calor: 0 },
    ],
    equipos: copiar(BibliotecaOriginal.equipos),
    acs: { litrosPersonaDia: 30, entradaC: 22, usoC: 38, eficiencia: 1,
      solar: 0, energia: "electricidad" },
  };
  const propuesta = copiar(base);
  propuesta.muros.forEach(x => { x.sistema = "muro-eps"; });
  propuesta.cubiertas.forEach(x => { x.sistema = "techo-eps"; x.absortancia = 0.3; });
  propuesta.aberturas.filter(x => x.tipo === "ventana").forEach(x => { x.sombra = 0.75; });
  propuesta.eficienciaFrio = 3.6;
  propuesta.eficienciaCalor = 3.6;
  propuesta.luces[0].cantidad = 9;
  propuesta.luces.forEach(x => { x.potencia = 12; });
  // La tabla 4.4 diferencia ducha eléctrica recomendada y solar deseada.
  propuesta.acs.solar = 0.5;
  const ficha = [
    ["General","Área construida 50,42 m²; 4 ocupantes; 25/18 °C; zona 3","Publicado","MAN págs. 175, 181, 199; Luque tabla 4.7."],
    ["Geometría","Muros, aberturas, inclinación, azimut y áreas útiles","Estimado","Lectura a escala de fig. 2.28, más simplificación rectangular. Norte supuesto."],
    ["Construcción","U eficiente de muro y cubierta; EPS 50 mm","Publicado","Manual de vivienda social, tabla 3.4. Resistencia residual calculada a partir del U."],
    ["Construcción","U base y absortancias","Supuesto fundamentado","Manual de vivienda social, pág. 114, estrategias de zona 3 como sustituto; revisar especificaciones efectivas."],
    ["Operación","Presencia, sueño y horarios","Supuesto fundamentado","Tabla 4.2 interpretada por intervalos; climatización y aparatos según horarios supuestos."],
    ["Equipos","Heladera 19,8, inducción 90 y TV 11,52 kWh/mes","Publicado","Manual de vivienda social, anexo 13 para la alternativa. Se aplican a ambos escenarios como supuesto de servicio equivalente."],
    ["Aire y sistemas","Caudales, COP, ACS, masa, suelo y sombras","Supuesto fundamentado","Tabla 4.4 identifica tipos; no publica estos parámetros efectivos del modelo."],
    ["Clima","Pettirossi TMYx 2007–2021","Publicado","Climate.OneBuilding, edición 2026; distinto archivo de la simulación original."],
    ["Tarifa","Tarifa e inversión","Pendiente","Ingresar según caso. Sin valores comerciales precargados."],
  ];
  return { proyecto, base, propuesta, ficha };
})();
