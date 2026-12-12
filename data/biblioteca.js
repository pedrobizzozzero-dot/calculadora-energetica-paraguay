"use strict";
globalThis.BibliotecaOriginal = {
  version: 1,
  consulta: "2026-12-11",
  materiales: [
    { id: "eps", nombre: "EPS", lambda: 0.036, densidad: null, calor: null, espesor: 0.05, r: null, estado: "supuesto fundamentado", fuente: "Espesor Manual de vivienda social, pág. 146. Conductividad de análisis supuesta; sustituir por una declaración local." },
    { id: "eps-equivalente", nombre: "EPS de cubierta · λ equivalente", lambda: 0.041, densidad: null, calor: null, espesor: 0.05, r: null, estado: "supuesto fundamentado", fuente: "Participación térmica supuesta en la descomposición del U publicado; no representa un certificado de producto." },
    { id: "ladrillo", nombre: "Ladrillo cerámico (ejemplo homogéneo)", lambda: 0.6, densidad: null, calor: null, espesor: 0.12, r: null, estado: "ilustrativo", fuente: "Valor de ejercicio. Para piezas huecas usar resistencia ensayada o U del conjunto." },
    { id: "mortero", nombre: "Mortero (ejemplo homogéneo)", lambda: 1, densidad: null, calor: null, espesor: 0.015, r: null, estado: "ilustrativo", fuente: "Valor de ejercicio para componer capas. Sustituir por ficha." }
  ],
  sistemas: [
    { id: "muro-base", nombre: "Muro convencional equivalente", modo: "directa", u: 1.22, rsi: 0.13, rse: 0.04, capas: [], estado: "supuesto fundamentado", fuente: "Manual de vivienda social, pág. 114, valor de diseño para zona 3, utilizado como sustituto del muro base no identificado." },
    { id: "techo-base", nombre: "Cubierta convencional equivalente", modo: "directa", u: 0.719, rsi: 0.10, rse: 0.04, capas: [], estado: "supuesto fundamentado", fuente: "Manual de vivienda social, pág. 114, valor de diseño para zona 3, utilizado como sustituto de la cubierta base no identificada." },
    { id: "muro-eps", nombre: "Muro con aislamiento de EPS de 50 mm", modo: "capas", u: null, rsi: 0.13, rse: 0.04, capas: [{material: "eps", espesor: 0.05, r: null}, {material: "", espesor: null, r: 0.3314702793530768}], estado: "calculado", fuente: "Manual de vivienda social, tabla 3.4, U publicada 0,529. R residual de capas no EPS inferida, sin ajuste energético." },
    { id: "techo-eps", nombre: "Cubierta con aislamiento de EPS de 50 mm", modo: "capas", u: null, rsi: 0.10, rse: 0.04, capas: [{material: "eps-equivalente", espesor: 0.05, r: null}, {material: "", espesor: null, r: 0.09609188056946061}], estado: "calculado", fuente: "Manual de vivienda social, tabla 3.4, U publicada 0,687. Descomposición con λ supuesto y R residual positiva, sin ajuste energético." }
  ],
  equipos: [
    { nombre: "Heladera 240 l", cantidad: 1, potencia: 0, perfil: "continuo", anual: 237.6, eficiencia: 1, fuenteEnergia: "electricidad", calor: 1, fuente: "Manual de vivienda social, anexo 13, 19,8 kWh/mes", estado: "publicado" },
    { nombre: "Cocina de inducción", cantidad: 1, potencia: 1800, perfil: "cocina", anual: 1080, eficiencia: 1, fuenteEnergia: "electricidad", calor: 0.55, fuente: "Manual de vivienda social, tabla 4.4 y Anexo 13, 90 kWh/mes para alternativa. Horario y fracción térmica supuestos.", estado: "calculado" },
    { nombre: "Televisor", cantidad: 1, potencia: 60, perfil: "television", anual: 138.24, eficiencia: 1, fuenteEnergia: "electricidad", calor: 1, fuente: "Manual de vivienda social, pág. 181 y Anexo 13, 11,52 kWh/mes para TV LED de alternativa. Horario supuesto.", estado: "calculado" }
  ]
};
