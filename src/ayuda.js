"use strict";
globalThis.ManualUsuario=(()=>{
  const titulos={"manual-usuario":"Manual de usuario","guia-aplicacion":"Guía práctica de evaluación energética de viviendas","memoria-validacion":"Memoria metodológica e informe de validación"};
  let nt=0,nf=0,np=0;
  const p=t=>`<p>${t}</p>`, h=t=>`<h3>${t}</h3>`, nota=t=>`<p class="control">${t}</p>`, formula=t=>`<div class="ecuacion">${t}</div>`;
  const fig=(url,alt,small=false)=>`<figure${small?' class="reducida"':""}><img src="${globalThis.ImagenesGuia?.[url]??"recursos/"+url}" alt="${alt}"><figcaption>Figura ${++nf}. ${alt}</figcaption></figure>`;
  const tab=(titulo,cab,filas)=>`<div class="tabla"><table><caption>Tabla ${++nt}. ${titulo}</caption><thead><tr>${cab.split("|").map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${filas.map(f=>`<tr>${f.split("|").map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  function portada(id,bajada,indice){
    nt=nf=np=0;
    return `<div class="guia"><section class="hoja tapa"><div class="sello"><img src="recursos/LOGO-PGBC.png" alt=""> Paraguay GBC</div><p>CALCULADORA ENERGÉTICA PARA VIVIENDAS EN PARAGUAY</p><h2>${titulos[id]}</h2><p>${bajada}</p><div class="indice">${indice.map(x=>`<p>${x}</p>`).join("")}</div><p>Edición experimental 0.5 · Diciembre de 2026</p><p>Documento de trabajo para revisión técnica. La evaluación no acredita cumplimiento normativo ni certificación.</p></section>`;
  }
  const pag=(t,body)=>`<section class="hoja"><div class="rubro">Paraguay GBC　 /　 Energía residencial　 ·　 Edición experimental 0.5</div><h2>${String(++np).padStart(2,"0")}　${t}</h2>${body}</section>`;
  const paso=(n,origen,registro,control)=>`<div id="guia${n}">${p(origen)}${p("<b>Registro en la aplicación.</b> "+registro)}${nota("<b>Comprobación.</b> "+control)}</div>`;
  const glosario=()=>pag("Glosario de términos y unidades",
    tab("Magnitudes de la evaluación","Término o símbolo|Interpretación y unidad",[
      "U · transmitancia térmica|Flujo de calor por unidad de área y diferencia de temperatura, en W/(m²·K).",
      "λ · conductividad térmica|Capacidad de conducir calor en un material, en W/(m·K).",
      "R · resistencia térmica|Oposición al flujo por unidad de superficie, en m²·K/W. Rsi y Rse corresponden a las superficies interior y exterior.",
      "α · absortancia solar|Fracción de radiación incidente absorbida, de 0 a 1.",
      "ε · emisividad|Emisión de onda larga respecto de un cuerpo negro a igual temperatura. Dato descriptivo en esta versión.",
      "Inercia térmica|Respuesta diferida al intercambio de calor. La capacidad efectiva C, en J/K, representa el almacenamiento agregado.",
      "EPS|Poliestireno expandido, material de aislamiento térmico.",
      "WWR · relación ventana-muro|Área de ventanas con marco dividida por el área bruta de fachada. Se presenta en porcentaje.",
      "SHGC · coeficiente de ganancia de calor solar|Fracción de energía solar incidente que ingresa como calor. Indicar si corresponde al vidrio o al conjunto.",
      "Infiltración|Entrada no controlada de aire por discontinuidades. Se expresa en renovaciones de aire por hora (ren/h) o como caudal.",
      "Consigna|Temperatura objetivo de control durante el horario habilitado, en °C.",
      "COP · coeficiente de rendimiento|Potencia térmica útil dividida por potencia de entrada en las mismas unidades. Adimensional.",
      "EER · relación de eficiencia en refrigeración|En W/W coincide numéricamente con el COP de frío para las mismas condiciones. En unidades térmicas británicas por vatio-hora (Btu/Wh), dividir entre 3,412141633.",
      "ACS · agua caliente sanitaria|Agua destinada a usos higiénicos. La eficiencia es una razón adimensional. Ingresar 0,90 para el 90 %.",
      "Potencia y energía|W y kW expresan potencia. kWh expresa energía. 1 kWh equivale a 3,6 MJ. Una diferencia de 1 K equivale a 1 °C.",
      "Archivos de intercambio|JSON conserva datos estructurados del proyecto. CSV contiene valores separados por comas. HTML es un documento web y PDF conserva la disposición de impresión."
    ])+nota("Las tablas de lectura emplean coma decimal y redondeo final. Los archivos de cálculo conservan el punto decimal y la precisión numérica del programa."));
  const referencias=()=>pag("Referencias bibliográficas",
    h("Datos de entrada y casos de contraste")+
    p('<b>[1] Ministerio de Urbanismo, Vivienda y Hábitat y Banco Interamericano de Desarrollo.</b> <i>Manual de Construcción Sostenible para la Vivienda Social en Paraguay</i>. Paraguay, 2023, año de presentación institucional. Sin número de edición identificado. <a href="https://arai.muvh.gov.py/index.php/s/MwbwTzrGFK4btez/download">Texto original</a> · <a href="https://www.muvh.gov.py/biblioteca-digital">Biblioteca del Ministerio</a>.')+
    p("Cap. 2, pp. 104–105 y 114, tipología y criterios de zona 3. Cap. 3, §3.9.4 y tabla 3.4, pp. 144–146, soluciones y transmitancias. Cap. 4, tablas 4.3 y 4.4, pp. 183–185, consumos y equipamiento. Figura 4.6, pp. 194–195, desagregación. Anexo 13, p. 334, consumos mensuales de aparatos. Tablas de ARKÉ y datos del Viceministerio de Minas y Energías, según las atribuciones de la publicación.")+
    p('<b>[2] Climate.OneBuilding.</b> <i>Paraguay, Asunción–Pettirossi International Airport, estación 862180</i>. Año meteorológico típico (TMYx), serie 2007–2021. <a href="https://climate.onebuilding.org/WMO_Region_3_South_America/PRY_Paraguay/index.html">Catálogo de Paraguay</a>. Archivo meteorológico de EnergyPlus (EPW), encabezado y 8760 registros horarios. El período identifica la serie utilizada, no el año de publicación.')+
    h("Fundamentos y comparación externa")+
    p('<b>[3] National Oceanic and Atmospheric Administration, Global Monitoring Laboratory.</b> <a href="https://gml.noaa.gov/grad/solcalc/solareqns.PDF"><i>General Solar Position Calculations</i></a>, sin fecha ni edición indicadas, pp. 1–2. Ángulo anual, ecuación del tiempo, declinación y hora solar. La proyección y el balance simplificado son formulaciones de la calculadora.')+
    p('<b>[4] U.S. Department of Energy, equipo de EnergyPlus.</b> <a href="https://github.com/NatLabRockies/EnergyPlus/releases/tag/v25.1.0"><i>EnergyPlus 25.1.0</i></a>, 2025, compilación 68a4a7c774. Comparación de cargas sensibles con el sistema de cargas ideales de zona. Las geometrías equivalentes y los escenarios de contraste son propios.')+
    h("Antecedentes metodológicos y normativos")+
    p('<b>[5] International Finance Corporation.</b> <a href="https://edgebuildings.com/wp-content/uploads/2026/10/Part-9.1-%E2%80%93-EDGE-V3-Energy-Calculation-Methodology-1.pdf"><i>Part 9.1 – EDGE V3 Energy Calculation Methodology</i></a>, versión 3, actualización del 9 de diciembre de 2026. Apartado 11 y anexo 1, tablas A.6–A.8 y A.12. EDGE significa Excellence in Design for Greater Efficiencies. Referencia conceptual del método mensual.')+
    p('<b>[6] Instituto Nacional de Tecnología, Normalización y Metrología.</b> <i>Norma Paraguaya NP 55 005 16. Construcción sostenible. Energía y atmósfera. Requisitos generales</i>, segunda edición, diciembre de 2025, §§5.2.1.1–5.2.1.5. Copia educativa consultada. <a href="https://www.intn.gov.py/">Entidad editora</a>. No se acredita conformidad.')+
    nota("Consulta de las fuentes disponibles el 12 de diciembre de 2026. Se distinguen datos publicados, valores inferidos e hipótesis. Los enlaces permiten ampliar la información y no son necesarios para efectuar el cálculo."));
  const sistemas=()=>pag("Caracterización de la envolvente",
    p("Las soluciones propuestas se basan en la vivienda urbana de la zona húmeda cálida de [1]. Se adoptan sus transmitancias para el ejercicio de 80 m². Esto no implica que coincidan la geometría, el uso o el consumo de ambos edificios.")+
    tab("Soluciones representadas y origen de los parámetros","Elemento|Transmisión térmica|Descripción y condición",[
      "Muro convencional|U = 1,220|Valor de mejora básica de [1], p. 114, adoptado como sustituto. Composición sin identificar.",
      "Cubierta convencional|U = 0,719|Mismo criterio. Son valores directos. Las resistencias de película no se suman de nuevo.",
      "Muro propuesto|U = 0,529|[1], pp. 144–146. Ladrillo hueco de 120 mm, poliestireno expandido (EPS) de 50 mm y ladrillo común en panderete. Espesor de la hoja exterior no parametrizado.",
      "Cubierta propuesta|U = 0,687|[1], tabla 3.4. Tejuelón, EPS de 50 mm, mortero y teja española prensada. Solo se individualiza el espesor del aislante. El ejemplo representa un plano horizontal equivalente.",
      "Piso en contacto con terreno|U = 0,650|Valor efectivo supuesto. Sin desagregación de capas ni cálculo perimetral.",
      "Ventana de vidrio simple|U = 5,700|Valor de [1], p. 114, aplicado al conjunto como hipótesis. Marco sin composición especificada. No se calculan sus puentes térmicos.",
      "Puerta exterior opaca|U = 3,000|Hipótesis del ejercicio, sin identificación de producto ni espesor."
    ])+
    p("U es la transmitancia térmica en W/(m²·K). Para el aislamiento se supone conductividad λ de 0,036 W/(m·K) en muro y 0,041 en cubierta. Las demás conductividades no se deducen de la transmitancia publicada.")+
    formula("R equivalente = 1/U − Rsi − Rse − 0,050/λ")+
    p("Rsi y Rse representan las resistencias superficiales interior y exterior. En m²·K/W, el muro utiliza resistencias superficiales interior y exterior de 0,13 y 0,04. El resto equivale a 0,33147028. En la cubierta se adoptan 0,10 y 0,04 y resulta 0,09609188. Es una descomposición no única. No permite reconstruir espesores, densidades ni capacidad térmica de las restantes capas.")+
    fig("capas.svg","Muro propuesto. Esquema de resistencias en serie, sin escala. El bloque equivalente agrupa el resto de la solución y no identifica una capa física."));
  const convencional=()=>pag("Caso convencional y propuesta",
    p("El caso convencional automático conserva la geometría y los servicios de la propuesta. Se utilizan los parámetros siguientes para el ejercicio. Constituyen una referencia provisional y no caracterizan estadísticamente el parque residencial paraguayo.")+
    tab("Valores efectivos de la vivienda didáctica","Parámetro|Convencional|Propuesta|Procedencia o decisión",[
      "Muro · U en W/(m²·K)","Cubierta · U en W/(m²·K)"
    ].map((t,i)=>t+(i?"|0,719|0,687":"|1,220|0,529")+"|[1], p. 114 y tabla 3.4. Adopción por analogía.").concat([
      "Absortancia solar, muro / cubierta|0,30 / 0,55|0,30 / 0,30|Criterios de diseño de [1] y supuesto de acabado.",
      "Emisividad / coeficiente exterior|0,90 / 20|0,90 / 20|Hipótesis. Emisividad descriptiva. Coeficiente en W/(m²·K).",
      "Piso / ventana / puerta · U|0,65 / 5,7 / 3|0,65 / 5,7 / 3|Valores efectivos en W/(m²·K).",
      "Factor solar / fracción de vidrio / sombra|0,80 / 0,80 / 1|0,80 / 0,80 / 1|Hipótesis. El factor solar no reproduce el 0,82 de [1], p. 114.",
      "Reflectancia del terreno / puentes térmicos|0,20 / 0 W/K|0,20 / 0 W/K|Hipótesis. Sin corrección por puentes.",
      "Capacidad térmica efectiva|100 kJ/(m²·K)|100 kJ/(m²·K)|Valor exploratorio común.",
      "Ventilación / infiltración|0,30 / 0,45 ren/h|0,30 / 0,45 ren/h|Tasas constantes supuestas. Sin aporte mecánico.",
      "Capacidad de cada equipo en Btu/h|18 000, 12 000 y 24 000|Igual|Capacidades ilustrativas en unidades térmicas británicas por hora.",
      "Coeficiente de rendimiento (COP), frío / calor|2,80 / 3,00|3,60 / 3,60|Fichas ilustrativas de equipos divididos. Sin certificación de producto.",
      "Disponibilidad diaria|21–07 h y 12–20 h|Igual|Dormitorios y ambiente integrado, respectivamente.",
      "Consignas de frío / calor|25 °C / 18 °C|Igual|Hipótesis de control.",
      "Potencia por luminaria|18 W|12 W|[1], tabla 4.4. Cantidad y ubicación propias.",
      "Electrodomésticos|1455,84 kWh/año|Igual|[1], anexo 13, consumos mensuales × 12.",
      "Agua caliente sanitaria|Ducha eléctrica|Solar con respaldo eléctrico|120 L/día de 22 a 38 °C. Eficiencia 1,00 en ambos. Fracción solar 0 y 0,50, supuestas."
    ]))+nota("La disponibilidad y las consignas coinciden. La potencia instalada puede resultar insuficiente en determinados intervalos. Corresponde comparar el servicio obtenido."));
  const servicio=()=>pag("Comparabilidad de la climatización",
    p("El primer valor de cada par corresponde al caso convencional y el segundo a la propuesta. Los dos dormitorios y el ambiente integrado incluyen 64 m² climatizados. Baño y lavadero suman 16 m² sin equipo y registran cero en todas las columnas. Esto no acredita condiciones de confort en ellos.")+
    tab("Tiempos anuales por zona en horas","Zona|Programadas|En marcha|Fuera de consigna",[
      "Principal · 16 m²|3650 / 3650|1732 / 1794,25|160,50 / 158,50",
      "Secundario · 16 m²|3650 / 3650|1829,75 / 1942|181,50 / 155,75",
      "Integrado · 32 m²|2920 / 2920|2333 / 2301,75|345,25 / 292,25",
      "Vivienda · horas-zona|10 220 / 10 220|5894,75 / 6038|687,25 / 606,50"])+
    tab("Balance anual por zona en kWh. Las tres primeras magnitudes son térmicas","Zona|Ideal|Entregada|No satisfecha¹|Electricidad",[
      "Principal|1396,98 / 1339,51|1346,80 / 1299,96|685,39 / 676,26|478,51 / 361,10",
      "Secundario|1094,51 / 954,66|1051,77 / 928,31|530,44 / 452,08|372,97 / 257,86",
      "Integrado|5222,71 / 4530,70|5031,97 / 4399,38|1594,16 / 1390,18|1796,79 / 1222,05",
      "Vivienda|7714,20 / 6824,88|7430,53 / 6627,65|2810,00 / 2518,53|2648,26 / 1841,01"])+
    p("¹ Indicador diagnóstico de esta edición. En cada intervalo de 15 minutos se compara el servicio térmico ideal con el entregado, por separado para frío y calor. Solo se acumulan diferencias positivas. Los dos cálculos evolucionan con temperaturas propias. Una entrega posterior no anula un faltante anterior.")+
    formula("No satisfecha = Σ intervalos y servicios máx(0, Q ideal − Q entregada)")+
    p("La diferencia neta anual de energía térmica es 283,67 y 197,23 kWh. Es menor que el indicador por intervalo porque incluye entregas diferidas. Ninguna de estas diferencias constituye energía comprada ni debe sumarse al consumo final.")+
    p("Se registran intervalos programados con capacidad disponible, intervalos de marcha con potencia térmica absoluta superior a 0,01 W y desvíos al final del intervalo superiores a 0,1 °C respecto de la consigna activa. Dos zonas activas durante una misma hora aportan dos horas-zona. En el ejemplo hay 6570 horas cronológicas con algún turno habilitado en el año.")+
    nota("La propuesta tiene 80,75 horas-zona menos fuera de consigna, pero aún presenta 606,50. La reducción del consumo corresponde a las condiciones simuladas. No demuestra equivalencia de servicio."));

  const perfiles=()=>pag("Condiciones de funcionamiento",
    p("Los intervalos incluyen la hora inicial y excluyen la final. Se repiten los 365 días. Para reproducir el ejercicio, abrir Datos generales, Ocupación y operación, Configuración avanzada y Perfiles de 24 horas. Asignar cero fuera de las franjas indicadas. Las fracciones son hipótesis de uso, no mediciones.")+
    tab("Fracciones horarias y ganancias internas","Perfil|Horas y fracción de uso|Parámetro",[
      "Ocupación en vigilia|06–07 y 09–10 a 0,25. 07–09 y 19–21 a 1. 18–19 a 0,50. 21–22 a 0,30.|75 W sensibles por persona.",
      "Ocupación durante el sueño|00–06 y 22–24 a 1. 06–07 a 0,75. 21–22 a 0,70.|55 W sensibles por persona.",
      "Iluminación interior|06–07 y 18–23 a 1.|2 por dormitorio, 3 en el integrado, 1 en baño y 1 en lavadero. Control y fracción sensible 1.",
      "Iluminación exterior|19–22 a 1.|4 unidades. Control 1 y fracción sensible 0.",
      "Refrigerador de 240 L|00–24 a 1.|237,60 kWh/año. Fracción sensible 1.",
      "Cocción por inducción|07–08, 12–13 y 19–20 a 0,50.|1080 kWh/año. Fracción sensible 0,55.",
      "Televisión|19–22 a 1.|138,24 kWh/año. Fracción sensible 1.",
      "Ventilación mecánica|18–23 a 1, caudal y potencia nulos.|Sin ventiladores de circulación.",
      "Climatización individual|Dormitorios 21–07 e integrado 12–20 a 1.|Turnos diarios de los equipos. El perfil de zona única no los sustituye."
    ])+
    p("Asignar dos ocupantes a cada dormitorio y cero al resto. El perfil residencial se aplica a las personas asignadas. Esta distribución fija no representa los desplazamientos diarios entre ambientes. La ventilación higiénica y la infiltración son constantes.")+
    p("Asignar los tres aparatos al ambiente integrado. El consumo mensual indicado en [1], anexo 13, se multiplica por doce y se distribuye según los perfiles. La declaración anual prevalece sobre la potencia nominal. Enfriamiento, luz, aparatos y agua caliente utilizan electricidad.")+
    nota("Los tres consumos anuales suman 1455,84 kWh. La energía útil diaria del agua es 120 × 4,186 × (38 − 22) / 3600 = 2,23253 kWh. El respaldo requiere 814,87 o 407,44 kWh al año según la fracción solar."));
  const manual=portada("manual-usuario","Procedimiento general para profesionales de la arquitectura, la ingeniería y la construcción.",["01　Preparación y navegación","02　Envolvente y ambientes","03　Instalaciones y operación","04　Comparación, interpretación y entrega","05–06　Glosario y referencias"])+
    pag("Preparación y navegación",
      h("Objetivo y alcance")+
      p("Estimar la energía final anual de una vivienda y comparar un caso convencional con una propuesta de diseño. El cálculo considera cargas sensibles. No sustituye un estudio de confort, un dimensionamiento ni una evaluación reglamentaria.")+
      h("Información previa")+
      p("Reunir planos acotados con norte, cortes y niveles, planillas de carpinterías, especificaciones térmicas, fichas de equipos, ocupación, horarios y condiciones de operación. Registrar la procedencia de cada dato. Identificar expresamente las hipótesis.")+
      tab("Secuencia de evaluación","Etapa|Información y control",[
        "1. Datos generales","2. Sistemas constructivos","3. Ambientes y envolvente","4. Sistemas activos","5. Resultados"
      ].map((x,i)=>x+"|"+["Nombre, ubicación, estación, superficie construida, altura interior, niveles y ocupantes.","Seleccionar soluciones antes de crear los elementos. Verificar sus propiedades y fuentes.","Registrar ambientes, orientaciones, muros, aberturas, cubiertas y superficies de piso.","Definir equipos, disponibilidad y cargas. Confirmar los ambientes sin climatización.","Revisar energía, servicio térmico, advertencias y medidas individuales."][i]))+
      p("Abrir la aplicación local y seleccionar Nuevo proyecto. Si ya existe un proyecto guardado, comprobar su nombre antes de editar. Para el ejercicio seleccionar Cargar vivienda de ejemplo. La guía práctica desarrolla el caso de 80 m². Casos de estudio conserva la vivienda histórica de Luque.")+
      h("Clima y configuración")+
      p("Elegir la estación representativa y confirmarla al cambiar la ubicación. En Estaciones y clima se consultan las series mensuales y se importa una serie compatible de 8760 horas. Comprobar ubicación, período y suelo. La calidad del resultado depende de la representatividad de la estación.")+
      nota("La marca de una etapa indica datos registrados. No acredita integridad ni validez técnica. Ante una advertencia, completar la sección indicada antes de interpretar el resultado."))+
    pag("Envolvente y ambientes",
      h("Configuración térmica")+
      p("Seleccionar Por ambientes para representar horarios, orientaciones y capacidades individuales. Un grupo comparte temperatura y equipos. No agrupar espacios únicamente por proximidad. En zona única se representa el edificio completo y la energía de climatización se prorratea por superficie atendida.")+
      p("Estándar omite los intercambios entre zonas. Avanzada permite registrar el contacto una sola vez mediante dos ambientes, área, transmitancia térmica o sistema por capas y caudal de aire bidireccional. Los contactos guardados quedan inactivos al volver a Estándar. Comparar ambas modalidades cuando existan diferencias de temperatura u horarios.")+
      h("Sistemas constructivos")+
      p("En la biblioteca, utilizar una transmitancia térmica (U) documentada o definir capas con espesor en metros y conductividad térmica. Comprobar las resistencias superficiales. Al utilizar U directa no volver a sumar películas. Los predeterminados afectan a los elementos nuevos. Editar los tramos existentes para modificar sus propiedades. El piso utiliza una U común.")+
      tab("Registro de geometría","Campo|Criterio",[
        "Superficie construida|Tomar del proyecto. Es el denominador de la intensidad energética. No sustituir por la superficie útil.",
        "Ambiente|Registrar superficie interior, nivel y grupo. Al omitir la altura se aplica la general. Si se omiten ocupantes se distribuye el remanente por área.",
        "Muros|Ingresar m² brutos o longitud por altura. Medir según la normal exterior. El giro se aplica a los azimuts del plano.",
        "Aberturas|Seleccionar el muro asociado. La orientación y el ambiente se determinan a partir de ese muro. Descontar cada hueco una sola vez.",
        "Cubierta|Usar superficie real. En faldones verificar pendiente, proyección y orientación. El factor de entretecho modifica solo la ganancia solar.",
        "Piso|El valor vacío toma el área útil en planta baja y cero en niveles superiores. Indicar cero explícito si no existe contacto con terreno."
      ])+
      nota("La relación ventana-muro (WWR) se calcula con ventanas completas, incluidos los marcos. La matriz muestra totales por ambiente y orientación. Para desagregar sistemas o protecciones, utilizar el detalle de cada tramo."))+
    pag("Instalaciones y operación",
      h("Capacidad, rendimiento y control")+
      p("En Sistemas activos, desplegar Editar climatización por ambiente. Asignar los equipos y comprobar que cada uno atienda la zona prevista. Definir cantidad, capacidad térmica, días, inicio, duración, consignas y modos de servicio. El horario habilita el control. No implica funcionamiento continuo.")+
      p("Indicar el coeficiente de rendimiento (COP) o la relación de eficiencia en refrigeración (EER), con la unidad de la ficha. Un valor de 10,24 Btu/Wh equivale aproximadamente a 3,00 W/W. Un equipo que entrega 3 kW térmicos con COP 3 requiere 1 kW eléctrico en esas condiciones. La potencia nominal de placa es informativa.")+
      h("Ventilación e infiltración")+
      p("Distinguir el aporte higiénico de la infiltración y de la recirculación interior. Registrar el caudal exterior directo o mecánico y su unidad. Las fichas por ambiente sustituyen las tasas generales de ese ambiente. No sumar dos veces un mismo aporte. Verificar que la potencia del ventilador mecánico corresponda al caudal programado.")+
      h("Iluminación y equipamiento eléctrico")+
      p("Introducir cantidad, potencia eléctrica por unidad, perfil de 24 horas y fracción de calor cedida al ambiente. Una fracción horaria de 0,25 representa un cuarto de hora equivalente a plena potencia. Para los equipos con consumo anual declarado se utiliza ese consumo en lugar de multiplicar potencia por horas. Verificar que exista al menos un intervalo de uso.")+
      p("Los consumos generales se reparten por superficie útil en el modelo de múltiples zonas. Asignar los aparatos a ambientes específicos cuando se conozca su ubicación. Evitar duplicar los equipos compartidos.")+
      h("Agua caliente sanitaria (ACS)")+
      p("Indicar usuarios, litros diarios por persona y temperaturas de entrada y utilización. Si no se especifican usuarios, se utiliza la ocupación general. El rendimiento se registra como razón adimensional. Para bomba de calor se utiliza COP. En sistemas solares indicar la fracción cubierta y la fuente de respaldo.")+
      nota("Mantener igual servicio de iluminación, ventilación y agua caliente en ambos escenarios. Una reducción de horas de uso también reduce el consumo, aunque no cambie la eficiencia."))+
    pag("Comparación, interpretación y entrega",
      h("Elección de los escenarios")+
      p("La base convencional automática reproduce la geometría y los turnos del proyecto. Utiliza parámetros provisionales. En Dos escenarios personalizados es posible comparar geometrías distintas de la envolvente con registro común de ambientes. Documentar cada diferencia. En Una estrategia individual modificar solo el parámetro seleccionado.")+
      p("En Resultados, la evaluación individual de estrategias simula cada grupo de medidas frente a la base automática. El efecto conjunto no es la suma de los efectos aislados. La iluminación, por ejemplo, modifica también las cargas de climatización.")+
      h("Secuencia de revisión")+
      p("1. Comparar áreas, horarios, consignas y horas fuera de consigna. Examinar las tablas de comparabilidad y de desempeño por zona. Una temperatura fuera de consigna no equivale automáticamente a una condición de disconfort.")+
      p("2. Distinguir demanda térmica ideal, energía térmica entregada y consumo eléctrico. La energía final incluye todos los usos y fuentes. La intensidad divide el total anual por los metros cuadrados construidos. Un resultado porcentual negativo indica aumento del consumo.")+
      p("3. Contrastar los gráficos mensuales con la orientación, la ocupación y los horarios. Si se utiliza el análisis económico, declarar tarifa, inversión y mantenimiento. El retorno es simple y solo considera la diferencia de electricidad y el mantenimiento incremental.")+
      h("Guardado y exportación")+
      p("Guardar conserva una copia en el navegador. Antes de cambiar de equipo, borrar datos locales o sustituir un proyecto, seleccionar Exportar → Proyecto JSON. El archivo JSON conserva las entradas. Para recuperar el proyecto seleccionar Abrir → Importar JSON. Verificar el nombre, la estación y los resultados.")+
      p("Exportar Resultados y memoria CSV y, en el detalle térmico, los resultados por zona. CSV identifica tablas de valores separados por comas. Para imprimir, seleccionar la publicación en Manual y ayuda y utilizar Imprimir o guardar PDF.")+
      nota("Si un valor no es admisible, comprobar unidades, separador decimal, superficies y vínculos. La suma de las áreas de aberturas no puede superar el área bruta del muro. Una zona sin equipo no genera demanda ideal de climatización en este método."))+
    glosario()+referencias()+"</div>";

  const guia=portada("guia-aplicacion","Vivienda didáctica de 80 m² · Luque, Paraguay",["01–03　Documentación, planta y ambientes","04–08　Sistemas, fachadas y superficies","09–12　Instalaciones y caso convencional","13–14　Energía y comparabilidad del servicio","15–16　Glosario y referencias"])+
    pag("Objetivo y documentación técnica",
      paso(1,"Se estudia una vivienda unifamiliar de una planta con cinco ambientes. El objetivo es estimar la variación de energía final al modificar la envolvente y los sistemas. La vivienda de 80 m² es un ejemplo independiente del caso urbano histórico de Luque de 50,42 m² construidos de [1].",
      "Reunir planta acotada, norte, cortes, carpinterías, especificaciones y horarios. Seleccionar Cargar vivienda de ejemplo o importar el archivo vivienda-80.json. Para reconstruir el ejercicio desde el inicio, seleccionar Nuevo proyecto y registrar los datos indicados en esta guía.",
      "Identificar la vivienda didáctica de 80 m² y verificar que la ubicación sea Luque, Paraguay.")+
      paso(2,"Utilizar la estación Asunción–Pettirossi [2], período 2007–2021. El edificio tiene altura interior uniforme y cuatro habitantes.",
      "Introducir 80 m² construidos, un nivel, 2,70 m de altura y cuatro ocupantes. Confirmar la estación. Seleccionar Por ambientes, Estándar y Base convencional automática. Mantener el giro en 0°.",
      "La superficie útil se obtiene al registrar los ambientes. No utilizar el área construida para sustituir el cómputo interior.")+
      fig("paso1.png","Datos generales y confirmación de estación. La captura muestra el ejercicio completo."))+
    pag("Interpretación de la planta",
      paso(3,"El rectángulo mide 10 × 8 m. Dos dormitorios de 4 × 4 m ocupan el oeste. El baño de 2 × 2 m se sitúa al este del dormitorio principal. El lavadero de 6 × 2 m ocupa la esquina sureste.",
      "Registrar como un solo ambiente el espacio integrado en L. Su superficie es 6 × 6 − 2 × 2 = 32 m². No sumar nuevamente los espacios de circulación contenidos en este ambiente.",
      "16 + 4 + 16 + 32 + 12 = 80 m². El perímetro es 2 × (10 + 8) = 36 m. La igualdad entre superficie útil y construida se debe exclusivamente a la omisión de los espesores de muro.")+
      fig("planta.svg","Planta esquemática. La posición de las aberturas es ilustrativa. Los segmentos azules indican ventanas y los anaranjados, puertas exteriores. No se representan puertas interiores.",true)+
      paso(4,"La orientación corresponde a la normal exterior de cada fachada. La flecha indica el norte.",
      "Adoptar azimuts de 0° para el norte, 90° para el este, 180° para el sur y 270° para el oeste. No aplicar un segundo giro a orientaciones ya corregidas.",
      "Las fachadas norte y sur miden 10 m cada una. Las fachadas este y oeste miden 8 m cada una."))+
    pag("Ambientes y zonas térmicas",
      paso(5,"La planta distingue dos dormitorios, baño, ambiente integrado y lavadero. Cada uno tiene temperatura propia en esta evaluación. La cocina, la sala, el estar y el comedor comparten un único volumen.",
      "En Ambientes y envolvente incorporar los ambientes en ese orden, con superficies de 16, 4, 16, 32 y 12 m². Seleccionar nivel 1 y perfil residencial. Cuando no se indique una altura particular se utiliza la altura general. Asignar dos personas a cada dormitorio y cero a los demás ambientes. No establecer grupos adicionales.",
      "El volumen calculado es 80 × 2,70 = 216 m³. El dormitorio principal aporta 43,20 m³. La superficie climatizada se completa después de asignar los equipos.")+
      fig("paso3.png","Registro central de ambientes. El área y el volumen se calculan para cada recinto.")+
      fig("vinculo.svg","La abertura se asocia al muro. El equipo atiende la zona térmica a la que pertenece el dormitorio."))+
    pag("Selección de sistemas constructivos",
      paso(6,"Identificar en la documentación de obra los materiales, espesores y propiedades térmicas. Para la propuesta se adoptan soluciones con poliestireno expandido (EPS) de 50 mm, basadas en [1].",
      "Antes de crear las fachadas, seleccionar en Sistemas constructivos los sistemas de muro y cubierta con EPS de 50 mm, la ventana de vidrio simple y la puerta opaca. Para el piso introducir 0,65 W/(m²·K). Los elementos existentes conservan sus propiedades y requieren edición individual.",
      "La transmitancia térmica (U) del muro es 0,529 y la de cubierta 0,687 W/(m²·K). La vista resumida puede redondear estos valores. El cálculo conserva la precisión de la ficha.")+
      fig("paso2.png","Selección de los componentes comunes. Los identificadores distinguen las funciones de los sistemas en el proyecto.")+
      nota("Los sistemas convencionales son sustitutos de cálculo y no soluciones constructivas relevadas en la vivienda. La página siguiente identifica la procedencia de cada parámetro."))+
    sistemas()+
    pag("Cómputo de superficies exteriores",
      paso(7,"Para cada ambiente, medir los tramos de muro que limitan con el exterior. Mantener incluidas las aberturas en el cómputo inicial. El frente norte del dormitorio principal mide 4 m.",
      "En Ambientes y envolvente, seleccionar Muros y Usar longitudes. Introducir las longitudes de la tabla. La aplicación multiplica por la altura del ambiente y registra el resultado en m². Si cambia la altura, volver a calcular las superficies.",
      "El muro norte del dormitorio principal tiene 10,80 m² brutos. Toda la envolvente vertical suma 36 × 2,70 = 97,20 m².")+
      tab("Longitudes exteriores por orientación en metros","Ambiente|Norte|Este|Sur|Oeste",["Dormitorio principal|4|0|0|4","Baño en suite|2|0|0|0","Dormitorio secundario|0|0|4|4","Ambiente integrado|4|6|0|0","Lavadero|0|2|6|0"])+
      fig("fachada.svg","Fachada norte del dormitorio principal. El área de ventana se fija en 2,00 m². Las dimensiones parciales del hueco son ilustrativas.")+
      nota("Los ambientes interiores sin exposición exterior no requieren una fachada. Los cerramientos entre ambientes se incorporan únicamente en la modalidad avanzada."))+
    pag("Registro por orientación",
      p("La matriz representa las superficies registradas. Cada valor distinto de cero vincula el tramo con su ambiente y orientación. Con Usar áreas se comprueban los metros cuadrados obtenidos de las longitudes.")+
      fig("matriz.png","Fachadas exteriores y balance de superficies después de registrar las aberturas.")+
      tab("Control posterior a la carga de huecos","Orientación|Bruta (m²)|Ventanas (m²)|Relación ventana-muro (WWR)",["Norte|27,00|4,40|16,30 %","Este|21,60|5,00|23,15 %","Sur|27,00|2,40|8,89 %","Oeste|21,60|1,00|4,63 %"])+
      nota("La fachada este presenta la mayor proporción de ventanas. Verificar que los 2 m² de puerta del ambiente integrado se hayan registrado como puerta y no como ventana."))+
    pag("Superficies opacas y aberturas",
      paso(8,"Agrupar solo las aberturas con igual ambiente, orientación, sistema y protección solar. La relación ventana-muro (WWR) divide el área de ventanas con marcos por el área bruta de fachada.",
      "Seleccionar Ventanas y luego Puertas. Introducir los valores de la tabla. Utilizar la flecha del tramo para revisar el detalle. Para protecciones diferentes, distribuir el área entre aberturas del mismo muro.",
      "La superficie opaca neta es 97,20 − 12,80 − 3,80 = 80,60 m². No descontar nuevamente los huecos.")+
      tab("Superficies de los nueve tramos de fachada","Ambiente|Orientación|Bruta (m²)|Ventana (m²)|Puerta (m²)",["Principal|Norte|10,80|2,00|0","Principal|Oeste|10,80|1,00|0","Baño|Norte|5,40|0,40|0","Secundario|Oeste|10,80|0|0","Secundario|Sur|10,80|1,80|0","Integrado|Norte|10,80|2,00|0","Integrado|Este|16,20|4,00|2,00","Lavadero|Este|5,40|1,00|0","Lavadero|Sur|16,20|0,60|1,80","Total|Todas|97,20|12,80|3,80"])+
      fig("wwr.svg","Proporciones de fachada bruta. El porcentaje general se calcula a partir de las sumas, sin promediar orientaciones.")+
      p("Se excluyen del numerador todas las puertas, incluso las vidriadas. La transmisión se calcula sobre la abertura completa. Para ganancias solares con factor del vidrio se aplica la fracción vidriada, incluida la de puertas. En una puerta opaca se utiliza cero. Con factor del conjunto no se multiplica de nuevo por esa fracción.")+
      p("En las ventanas se adopta factor solar del vidrio 0,80, fracción vidriada 0,80 y factor de sombra 1. El área de vidrio es 10,24 m². No confundir con los 12,80 m² de ventana."))+
    pag("Cubiertas, pisos y climatización",
      paso(9,"Todos los ambientes tienen contacto con el terreno y una cubierta horizontal equivalente. No se incluyen aleros ni espesores.",
      "Utilizar Crear cubiertas planas faltantes y Todo el piso sobre terreno únicamente cuando las superficies coincidan con las útiles. Comprobar la asignación por ambiente. En esta geometría no existe entretecho.",
      "Se obtienen 80 m² de cubierta y 80 m² de piso. Para una cubierta inclinada, dividir el área proyectada por el coseno de su pendiente o ingresar el área real.")+
      fig("clima.svg","En verde, zonas climatizadas. En gris, ambientes sin climatización directa. La capacidad se expresa en unidades térmicas británicas por hora (Btu/h).",true)+
      paso(10,"Los dormitorios se climatizan de noche y el ambiente integrado durante el día.",
      "En Sistemas activos, desplegar la climatización por ambiente. Asignar equipos reversibles de 18 000 y 12 000 Btu/h a los dormitorios y 24 000 Btu/h al integrado. Consignas de refrigeración y calefacción de 25 y 18 °C. Coeficiente de rendimiento (COP) de 3,60 en ambos servicios.",
      "La superficie climatizada asciende a 64 m², equivalente al 80 %. La capacidad instalada de 15,83 kW es ilustrativa. No constituye dimensionamiento."))+
    pag("Instalaciones y horarios",
      paso(11,"El inventario incluye tres equipos divididos. No se prevén equipos en el baño ni en el lavadero.",
      "Seleccionar todos los días de la semana. En los dormitorios indicar inicio a las 21 h y duración de 10 h. En el ambiente integrado indicar inicio a las 12 h y duración de 8 h.",
      "La disponibilidad nocturna termina a las 07 h del día siguiente. El equipo diurno se deshabilita a las 20 h.")+
      fig("paso4.png","Capacidades, eficiencia, disponibilidad y temperatura de consigna de refrigeración.")+
      h("Ventilación, iluminación y agua caliente")+
      p("En Ventilación e infiltración seleccionar Tasas de renovación por hora. Introducir 0,30 para ventilación higiénica y 0,45 para infiltración. Si se selecciona caudal directo, el aporte higiénico equivale a 64,8 m³/h. La infiltración equivale a 97,2 m³/h.")+
      p("Asignar 2, 1, 2, 3 y 1 luminarias interiores de 12 W en el orden de los ambientes y cuatro exteriores de 12 W. Para agua caliente sanitaria (ACS) indicar cuatro usuarios, 30 L por persona y día, 22 °C de entrada, 38 °C de uso, rendimiento 1,00 y fracción solar 0,50 con respaldo eléctrico."))+
    perfiles()+convencional()+
    pag("Interpretación de resultados",
      paso(12,"La comparación se realiza sobre igual geometría, clima y programación. Las soluciones convencionales son provisionales.",
      "Seleccionar Resultados. Revisar energía final, distribución mensual, usos y advertencias. En Evaluar estrategias por separado, comparar cada grupo con el caso convencional.",
      "La reducción estimada es 1359,22 kWh/año, equivalente al 25,39 %. Los valores de cálculo son 5352,595198 y 3993,371461 kWh/año. La intensidad propuesta es 49,92 kWh/(m²·año). Se redondea al final.")+
      fig("paso5.png","Resultados para la vivienda didáctica. Los valores proceden del cálculo, no de mediciones.")+
      paso(13,"Las medidas interactúan con las cargas de climatización.",
      "Comparar individualmente equipos, cubierta y aberturas. No sumar los efectos aislados. Exportar el proyecto y la memoria desde Exportar. Para repetir el ejercicio, utilizar Abrir e Importar JSON.",
      "La climatización reduce 584,22 kWh/año y la cubierta 195,91. Las aberturas no cambian. La reducción total no demuestra por sí sola una mejora equivalente del servicio."))+
    servicio()+glosario()+referencias()+"</div>";

  const memoria=portada("memoria-validacion","Fundamentos físicos, ecuaciones, evidencia disponible y límites de aplicación.",["01–05　Geometría, clima y balance térmico","06　Sistemas y energía final","07–10　Entradas y servicio de la vivienda de 80 m²","11–13　Verificación y comparaciones externas","14–15　Glosario y referencias"])+
    pag("Objeto y límites del cálculo",
      p("El procedimiento estima el consumo final anual por uso y fuente de energía de viviendas sencillas. Compara escenarios mediante un balance sensible con parámetros concentrados. No calcula carga latente, confort adaptativo, energía primaria, emisiones ni consumo medido. Se mantienen las ecuaciones físicas de la versión experimental 0.3.1.")+
      h("Geometría y transmisión")+
      formula("A opaca = A bruta − Σ A abertura　·　WWR (%) = 100 Σ A ventana / Σ A bruta")+
      p("Las áreas se expresan en m². La relación ventana-muro (WWR) de la matriz incluye marcos y excluye puertas, aun vidriadas. Se informa cuando el denominador es positivo. El cociente entre vidrio y fachada del archivo de cálculo mide solo la parte vidriada de las aberturas. Difiere de la relación ventana-muro. Para cada ambiente, V = A útil × altura, en m³. El área climatizada suma una sola vez cada zona con equipo habilitado, turno positivo y días de operación.")+
      formula("R = d/λ　·　U = 1/(Rsi + Σ R + Rse)　·　H = U A")+
      p("Para una capa homogénea, d es el espesor en m y λ la conductividad en W/(m·K). Se admite resistencia declarada directamente. La resistencia superficial interior Rsi y la exterior Rse se incorporan una vez. Una transmitancia U directa en W/(m²·K) ya incluye el conjunto. El procedimiento corresponde a resistencias térmicas en serie en régimen estacionario.")+
      formula("Henv = Σ Uop Aop + Σ Uab Aab + Hpuentes　·　Hg = Ug Apiso")+
      p("Henv expresa la conductancia exterior y Hg la del piso en W/K. Los índices op y ab representan elementos opacos y aberturas. El coeficiente de puentes térmicos se reparte por área útil. El piso usa contacto real y temperatura mensual del terreno a 0,5 m. La aproximación omite perímetro, geometría enterrada y acoplamiento dinámico del suelo.")+
      h("Almacenamiento térmico")+
      formula("Cᵢ = 1000 c Aᵢ")+
      p("Aᵢ es el área útil de la zona i. La capacidad superficial efectiva c en kJ/(m²·K) incluye de modo agregado aire, mobiliario y fracción activa de la construcción. El factor 1000 convierte a J/K. Con c = 100, una zona de 16 m² tiene 1,60 MJ/K. No se calcula c a partir de capas ni se agrega automáticamente la masa de las particiones."))+
    pag("Clima y posición solar",
      p("Se leen 8760 intervalos de una hora de un año típico no bisiesto. Se utilizan temperatura exterior, irradiación directa normal, difusa y global horizontal, además del suelo mensual. Se conservan humedad, rocío, presión y viento como datos descriptivos. El archivo del ejercicio [2] utiliza latitud −25,24°, longitud −57,519°, huso −4 h y domingo inicial. Prevalece la hora estándar del archivo.")+
      h("Posición al centro de la hora [3]")+
      p("Sea n el día del año desde 1, t la hora decimal central entre 0,5 y 23,5, L la longitud positiva al este en grados, z el huso horario en horas y φ la latitud en radianes. Las funciones trigonométricas operan en radianes. E es la ecuación del tiempo en minutos, δ la declinación y ω el ángulo horario.")+
      formula("γ = 2π [n − 1 + (t − 12)/24] / 365<br>E = 229,18 [0,000075 + 0,001868 cos γ − 0,032077 sen γ<br>　 − 0,014615 cos(2γ) − 0,040849 sen(2γ)]<br>δ = 0,006918 − 0,399912 cos γ + 0,070257 sen γ<br>　 − 0,006758 cos(2γ) + 0,000907 sen(2γ)<br>　 − 0,002697 cos(3γ) + 0,00148 sen(3γ)<br>ω = (π/180) [(60t + E + 4L − 60z)/4 − 180]")+
      p("En coordenadas este, norte y vertical ascendente, el vector unitario solar s y la normal exterior u de un plano con azimut a e inclinación β se obtienen como sigue. El azimut se mide en sentido horario desde el norte e incluye el giro del proyecto. La inclinación vale 0° en cubierta horizontal y 90° en muro.")+
      formula("s = (−cos δ sen ω, cos φ sen δ − sen φ cos δ cos ω,<br>　sen φ sen δ + cos φ cos δ cos ω)<br>u = (sen β sen a, sen β cos a, cos β)")+
      h("Irradiancia incidente")+
      formula("I = Ib máx(0, s · u) + Id (1 + cos β)/2 + ρg Ig (1 − cos β)/2")+
      p("Ib, Id e Ig son las irradiancias directa normal, difusa horizontal y global horizontal en W/m². En una hora sus valores medios coinciden numéricamente con los Wh/m² del intervalo. El haz se anula si el Sol no está sobre el horizonte. En el plano horizontal se utiliza Ig directamente. La reflectancia del suelo ρg se fija en 0,20 para el ejemplo. Se supone cielo isotrópico y reflexión difusa."))+
    pag("Flujos térmicos y cargas de uso",
      h("Radiación solar absorbida y transmitida")+
      formula("Φop = Σ U A α I f / he　·　Φab = Σ A F g S I")+
      p("Los flujos Φ se expresan en W. α es la absortancia solar. he es el coeficiente exterior, 20 W/(m²·K) en el ejemplo. El factor f vale 1 salvo entretecho declarado. Para aberturas, g es el factor solar, S el multiplicador de sombra y F la fracción vidriada cuando g corresponde al vidrio, o 1 para el conjunto. El área de puerta opaca con factor del vidrio y F = 0 no aporta ganancia. La emisividad no interviene. No se resuelve el intercambio infrarrojo exterior.")+
      h("Aire exterior y particiones")+
      formula("q = n V / 3600　·　Hv = ρ cp (q hig + q inf + f mec q mec)<br>Hij = Uij Aij + ρ cp qij")+
      p("n es la tasa en renovaciones por hora y V el volumen en m³. Para obtener q en m³/s, dividir los L/s por 1000 o los m³/h por 3600. Se adoptan ρ = 1,2 kg/m³ y cp = 1006 J/(kg·K). Se suman ventilación higiénica, infiltración y ventilación mecánica multiplicada por su perfil. Una ficha particular sustituye a la general. La suma de conductancias se calcula por zona.")+
      p("En modalidad estándar el conjunto de enlaces entre zonas está vacío. En avanzada cada contacto aporta Hij en W/K, incluido el caudal interior simétrico. Los términos Hij (Tj − Ti) tienen signos opuestos y se cancelan al sumar las zonas. Un contacto dentro de un grupo no genera transferencia. La mezcla no simula presiones ni apertura dinámica de puertas.")+
      h("Ganancias sensibles")+
      formula("Φint = Σ N (fv Pv + fs Ps) + Σ χl Pl + Σ χe Pe + Σ Pc")+
      p("N representa personas. fv y fs corresponden a vigilia y sueño, con potencias sensibles Pv y Ps en W/persona. Un perfil particular usa solo la potencia de vigilia. Los ocupantes sin asignación se distribuyen según el área de ambientes sin dato. Pl, Pe y Pc son potencias horarias de iluminación, aparatos y ventiladores de circulación. Las fracciones χ indican el calor interior. El ventilador mecánico se contabiliza como consumo, sin calor añadido.")+
      nota("Los horarios no representan desplazamientos de personas ni mediciones. El equipo de climatización se trata como extracción o aporte sensible, sin ganancias de su propia electricidad."))+
    pag("Modelo de zona única",
      p("La formulación de capacidad concentrada supone una temperatura interior T en °C. El tiempo se mide en segundos. Te es la temperatura exterior y Tg la de terreno. B representa la suma de términos independientes de T, H la conductancia total y P la potencia térmica de climatización, positiva en calefacción y negativa en refrigeración.")+
      formula("H = Henv + Hv + Hg<br>B = (Henv + Hv) Te + Hg Tg + Φop + Φab + Φint<br>C dT/dt = B − H T + P")+
      h("Integración de una hora con coeficientes constantes")+
      formula("Δt = 3600 s　·　x = H Δt/C　·　a = (1 − exp(−x))/H<br>T libre = T inicial + a (B − H T inicial)<br>T final = mín(T frío, máx(T calor, T libre))<br>P = (T final − T libre)/a")+
      p("Cuando x ≤ 10⁻⁸ se utiliza a = Δt (1 − x/2)/C. La temperatura de evolución libre es la que se alcanzaría sin aporte del equipo. Si no hay superficie atendida o no está habilitado el intervalo, se eliminan los límites de consigna y P = 0. En la zona única no se limita la capacidad del equipo.")+
      formula("T media = T inicial + b (B − H T inicial + P)<br>b = [1 − (1 − exp(−x))/x]/H")+
      p("Para x ≤ 10⁻⁴ se utiliza b = Δt (1/2 − x/6 + x²/24)/C. La memoria integra transmisión, aire y terreno con la temperatura media. Se inicia con la consigna de refrigeración y se simula un diciembre previo del mismo año típico. Este período se excluye de los resultados.")+
      h("Prorrateo y límites")+
      formula("Q frío = fA máx(0, −P) Δt / 3 600 000<br>Q calor = fA máx(0, P) Δt / 3 600 000<br>fA = A climatizada / A útil")+
      p("Las energías se expresan en kWh térmicos. La temperatura del nodo se controla en todo el volumen y después se prorratea la energía. El procedimiento no reproduce la dinámica de una habitación sin equipo. No utilizarlo para evaluar potencia insuficiente ni diferencias de horario entre recintos.")+
      nota("La comparación histórica de Luque aplica 39/45 a las cargas de climatización. Las investigaciones de recinto completo presentan también resultados anteriores a ese ajuste. No deben mezclarse ambas convenciones."))+
    pag("Modelo de múltiples zonas",
      p("Se conserva el balance anterior para cada zona i, con cuatro intervalos de 900 s por hora, condiciones exteriores constantes durante esa hora y temperaturas iniciales iguales a la consigna general de refrigeración. Se simula un diciembre previo. Los ambientes agrupados comparten temperatura y suman áreas, cargas y equipos.")+
      formula("Cᵢ (Tᵢ nueva − Tᵢ anterior)/Δt = Bᵢ − Hᵢ Tᵢ nueva<br>　+ Σⱼ Hᵢⱼ (Tⱼ nueva − Tᵢ nueva) + Pᵢ<br>Dᵢ = Cᵢ/Δt + Hᵢ + Σⱼ Hᵢⱼ<br>Tᵢ libre = (Cᵢ Tᵢ anterior/Δt + Bᵢ + Σⱼ Hᵢⱼ Tⱼ nueva)/Dᵢ")+
      h("Control y solución implícita")+
      formula("T* = mín(T frío, máx(T calor, Tᵢ libre))<br>P solicitada = Dᵢ (T* − Tᵢ libre)<br>Pᵢ = mín(P calor disponible, máx(−P frío disponible, P solicitada))<br>Tᵢ nueva = Tᵢ libre + Pᵢ / Dᵢ")+
      p("La iteración secuencial utiliza las temperaturas vecinas más recientes. Se exige una variación máxima inferior a 10⁻¹⁰ K en una vuelta, con límite de 1000 vueltas. Si no se alcanza, se interrumpe el cálculo. El residuo es la diferencia entre ambos miembros del balance en W. Se utilizan temperaturas de fin de intervalo para los flujos de la memoria.")+
      p("En cada turno se suman las capacidades habilitadas por servicio. Solo los equipos reversibles aportan calefacción. Al cruzar medianoche se mantiene el día del inicio. Una consigna sin equipo activo no restringe la temperatura. La trayectoria ideal se calcula por separado, con capacidad ilimitada solo cuando el servicio está habilitado.")+
      formula("Qₖ = |Pₖ| Δt / 3 600 000　·　Qns = Σₖ,ₛ máx(0, Qideal,ₖ,ₛ − Qentregada,ₖ,ₛ)")+
      p("El índice k corresponde al intervalo y s al servicio de frío o calor, separado según el signo de P. Qns es un diagnóstico de diferencias positivas, incorporado al informe después de ambos balances. No realimenta temperaturas ni altera el consumo. Puede reflejar desplazamientos de carga. El desvío se determina como máx(0, T − T frío, T calor − T) al final del intervalo.")+
      nota("La masa efectiva permanece idéntica al activar contactos. Con climatización parcial, turnos distintos o paso de aire apreciable conviene contrastar ambas modalidades."))+
    pag("Energía final e indicadores",
      h("Equipos, aparatos y eficiencia")+
      formula("E climatización = Σₖ,ₛ Q entregada,ₖ,ₛ × [Σⱼ (Pⱼ / COPⱼ)] / Σⱼ Pⱼ")+
      p("Pⱼ representa la capacidad habilitada de cada equipo del servicio y COPⱼ su coeficiente de rendimiento. Para un solo equipo se divide directamente por su rendimiento. Si no hay servicio el consumo es cero. La capacidad en unidades térmicas británicas por hora (Btu/h) se divide por 3,412141633 para obtener W. No se modela variación de eficiencia con la carga parcial.")+
      formula("Pl = Nl Wl fl control　·　Pc = Nc Wc fc<br>Pe = Ne fe We　o　Pe = Ne fe 1000 E anual por unidad / (365 Σh fe,h)")+
      p("N es la cantidad de unidades, W la potencia eléctrica nominal y f la fracción de uso en la hora h. Un consumo anual declarado prevalece sobre la potencia. El perfil debe tener uso positivo. Las cargas sin asignación se reparten según área útil. Las potencias se integran en horas y se dividen por 1000 para obtener kWh. La ventilación mecánica consume la potencia de ventilador por su perfil, distribuida según conductancia mecánica en múltiples zonas.")+
      h("Agua caliente sanitaria (ACS)")+
      formula("Q ACS = N personas × días × litros por persona y día × 4,186<br>　× máx(0, T uso − T entrada) / 3600<br>E ACS = Q ACS (1 − fracción solar) / η")+
      p("Se aproxima un litro a un kilogramo de agua. El calor específico es 4,186 kJ/(kg·K). η es el rendimiento o COP de respaldo. Se usan los usuarios declarados o, en su ausencia, la ocupación total. La fracción solar es un dato de entrada. No se simula el colector.")+
      h("Agregación y economía")+
      formula("E = Σ meses Σ usos E uso　·　I = E / A construida<br>ΔE = E convencional − E propuesta　·　Reducción (%) = 100 ΔE / E convencional")+
      p("E incluye electricidad, gas licuado de petróleo, biomasa y otras fuentes en kWh finales. La intensidad I se expresa en kWh/(m²·año). Para base nula no se informa porcentaje. La reducción eléctrica mensual por la tarifa eléctrica fija da el ahorro bruto mensual. El neto anual es la suma menos el mantenimiento incremental. Solo para neto positivo e inversión declarada se informa el retorno simple en años, inversión dividida por neto.")+
      nota("En [5], §11, la energía virtual representa servicios requeridos sin equipo. Su eventual incorporación exigiría un indicador de desempeño separado, con horarios y consignas normalizados. La estimación de consumo actual excluye esa imputación."))+
    sistemas()+perfiles()+convencional()+servicio()+
    pag("Verificación y casos históricos",
      h("Vivienda didáctica de 80 m²")+
      p("Con clima [2], cuatro personas y modalidad estándar se obtienen 97,20 m² brutos de fachada, 12,80 de ventanas, 3,80 de puertas y 80,60 opacos. El volumen es 216 m³, la cobertura de climatización 64 m² y el perímetro 36 m. Solo en el ejercicio sin espesores se igualan las superficies construida y útil.")+
      tab("Energía final de la vivienda didáctica, kWh/año","Uso|Convencional|Propuesta",["Refrigeración|2571,25|1804,17","Calefacción|77,01|36,85","Iluminación|433,62|289,08","Aparatos|1455,84|1455,84","Agua caliente|814,87|407,44","Ventiladores|0,00|0,00","Total sin redondeos intermedios|5352,60|3993,37"])+
      p("La reducción es 1359,22 kWh/año, 25,39 %. La intensidad propuesta es 49,92 kWh/(m²·año). Las diferencias de servicio impiden atribuir todo el cambio a la eficiencia.")+
      h("Vivienda urbana histórica de Luque")+
      tab("Contraste de energía final, kWh/año","Procedimiento|Convencional|Propuesta|Reducción",["Publicación [1], tabla 4.3|5318,00|3311,00|37,74 %","Zona única|3908,61|3016,71|22,82 %","Reconstrucción por ambientes|3787,91|2982,49|21,26 %"])+
      p("La vivienda de 50,42 m² construidos y 45 m² útiles no corresponde al ejemplo de 80 m². La versión de zona única difiere de la tabla publicada en −26,50 % y −8,89 %. Los usos de la figura 4.6 suman 4745,26 y 3280,60 kWh/año, distintos de los totales de la tabla. No se forzó una conciliación.")+
      nota("La reconstrucción por ambientes modifica distribución, suelo, exposición y operación. Su diferencia respecto de zona única no permite aislar exclusivamente el efecto de la zonificación."))+
    pag("Contraste con EnergyPlus",
      h("Verificación analítica")+
      p("Dos recintos adiabáticos separados por 12 m², resistencia de 0,5 m²·K/W y dos coeficientes interiores de 3 W/(m²·K) dan H = 12/(0,5 + 2/3) = 10,2857 W/K. Con temperaturas de 24 y 28 °C se intercambian 41,14 W. Con 400 W internos por recinto durante 744 h se esperan 328,2103 y 266,9897 kWh de frío. EnergyPlus [4] obtiene 328,2404 y 266,9596 kWh. El contraste comprueba signos y magnitud en régimen estable.")+
      tab("Luque en zona única. Cálculo local / EnergyPlus, kWh/año","Escenario|Frío útil|Calor útil|Total final¹",[
        "Convencional|3449,95 / 1245,46|389,50 / 394,84|3908,61 / 3123,08",
        "Propuesta|2896,12 / 1174,31|215,56 / 258,28|3016,71 / 2550,30",
        "Cubierta con 100 mm|2748,10 / 1239,52|161,16 / 181,95|2960,48 / 2547,21",
        "Factor solar 0,60|2767,50 / 1135,31|222,70 / 263,85|2982,97 / 2541,01"])+
      p("¹ El total externo es híbrido. Se aplican los rendimientos de la calculadora a las cargas sensibles ideales del simulador y se añade la misma energía de agua caliente. Se incluyen iluminación y aparatos. El caso usa geometría equivalente y clima [2], con cuatro intervalos por hora. No es una réplica del archivo de simulación que originó [1].")+
      p("Las cuatro simulaciones históricas finalizaron sin errores severos. Se documentaron avisos por temperatura de terreno, volumen de zona y actividad de ocupantes. La coincidencia en consumos compartidos no compensa la discrepancia de refrigeración. Al aumentar el aislamiento de cubierta, el frío calculado disminuye y el del simulador aumenta.")+
      h("Investigación del arranque")+
      p("Un estudio independiente de 69 simulaciones y 404 280 registros comparó cargas sin el prorrateo 39/45. Para la propuesta se obtuvieron aproximadamente 3342 frente a 1355 kWh útiles de frío. Las primeras dos horas tras cada encendido explicaron el 98,9 % de la diferencia. Un prototipo que separa aire y masa redujo el error local un 74 %, sin generalizar la mejora ni corregir el signo de la sensibilidad a la cubierta.")+
      nota("El prototipo de dos nodos no se incorporó. La evidencia justifica investigar la inercia, las temperaturas superficiales y el control antes de modificar la formulación."))+
    pag("Sensibilidad y estado de la evidencia",
      tab("Variaciones aisladas de la propuesta de Luque en zona única","Variación|Cambio de energía final anual",["Aislamiento de cubierta de 50 a 100 mm|−56,23 kWh (−1,86 %)","Aislamiento de muro de 50 a 100 mm|−33,92 kWh (−1,12 %)","U de piso de 0,65 a 0,45 W/(m²·K)|+21,18 kWh (+0,70 %)","Giro de 90°|+45,64 kWh (+1,51 %)"])+
      p("En la reconstrucción por ambientes, al pasar de cuatro a ocho intervalos por hora, la propuesta varía de 2982,49 a 2980,12 kWh/año. La estabilidad numérica no establece exactitud física. Al variar la capacidad efectiva de 50 a 150 kJ/(m²·K), la reducción en modalidad estándar varía de 18,97 % a 22,47 %.")+
      h("Particiones y servicio parcial")+
      p("Se analizaron 16 combinaciones en dos recintos de 16 m² cada uno, con refrigeración ideal, muro común de 12 m² y mejora de cubierta de 50 mm. Al desacoplar y conservar media masa de pared en cada lado, el consumo de frío convencional varía −4,63 % con uso parcial y +1,69 % con horarios alternos. La reducción de frío cambia −0,83 y +0,17 puntos porcentuales. Con uso parcial y sin masa, cambia de +1,67 % a −5,05 %.")+
      p("Con intercambio de aire de 30 L/s el consumo acoplado aumenta. No existe un umbral de aceptación universal derivado de estos ensayos. Las tablas A.6 y A.7 de [5] seleccionan zonas desacopladas. A.8 y A.12 no proporcionan un valor de masa para el procedimiento horario local.")+
      tab("Alcance de las comprobaciones","Nivel|Situación",["Funcionamiento informático|Pruebas y reproducción de resultados anteriores.","Ecuaciones|Casos analíticos, conservación y sensibilidad temporal.","Simulador externo|Contrastes parciales con discrepancias relevantes.","Calibración|Sin series medidas de consumo y temperatura.","Validación del método|Pendiente en diferentes tipologías y climas.","Reconocimiento|Sin certificación institucional ni acreditación normativa."])+
      nota("Quedan pendientes la caracterización nacional de la referencia, el intercambio de aire, la humedad y los horarios reales, la comparación bajo servicio equivalente y una muestra independiente de mediciones. El antecedente [6] no acredita cumplimiento."))+
    glosario()+referencias()+"</div>";
  const docs={"manual-usuario":manual,"guia-aplicacion":guia,"memoria-validacion":memoria};
  const estilo=`.guia{font:14px/1.48 Montserrat,Arial,sans-serif;color:#061b15;counter-reset:hoja}
.guia .hoja{counter-increment:hoja;position:relative;margin:18px auto;padding:26px;background:white;border:1px solid #d8dece;border-radius:14px;max-width:850px;box-sizing:border-box}
.guia .hoja:after{content:"Calculadora Energética   /   " counter(hoja,decimal-leading-zero);display:block;text-align:right;font-size:11px;color:#52673b;margin-top:14px}
.guia .rubro{border-bottom:3px solid #94bf26;padding-bottom:8px;color:#35470d;font-size:12px;font-weight:650}
.guia h2{font-size:26px;letter-spacing:-.6px;margin:16px 0;color:#061b15;line-height:1.2}
.guia h3{font-size:17px;margin:18px 0 6px;color:#35470d}
.guia .control{padding:9px 13px;background:#f6f7f1;border-left:4px solid #94bf26}
.guia p{margin:7px 0}.guia figure{margin:14px 0}.guia figure img{display:block;width:100%;border-radius:7px}
.guia figcaption{font-size:11px;margin-top:5px;color:#435b52}.guia .reducida img{max-width:79%;margin:auto}
.guia table{font:inherit;width:100%;border-collapse:collapse}.guia .tabla{margin:14px 0;overflow:auto}
.guia td,.guia th{font-size:12px;padding:6px;border-bottom:1px solid #dee5dc;text-align:left}
.guia th{color:white;background:#153f30}.guia .sello{display:flex;align-items:center;gap:12px;font-weight:650;font-size:20px;margin:12px 0 38px}
.guia .sello img{width:65px}.guia .tapa{background:#061b15;color:white}
.guia .tapa h2{font-size:43px;color:white}.guia .tapa figure{margin:36px 0}.guia .tapa figcaption{color:#d3e997}
@media(max-width:600px){.guia .hoja{padding:12px}.guia .tapa h2{font-size:28px}.guia h2{font-size:22px}.guia .reducida img{max-width:100%}}
@page{size:A4;margin:0}
@media print{
html,body{margin:0!important;background:white!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.guia{font:12.8px/1.42 Montserrat,Arial,sans-serif}
.guia .hoja{width:210mm;height:296.5mm;padding:14mm;border:0;margin:0;border-radius:0;break-after:page;break-inside:avoid}
.guia .hoja:last-child{break-after:auto}.guia .hoja:after{position:absolute;right:14mm;bottom:8mm}
.guia .rubro{font-size:11px}.guia .tabla{overflow:visible}.guia .reducida img{max-width:75%}.guia figure{margin:12px 0}
.guia .tapa .reducida img{max-width:96%}.guia .tapa figure{margin:42px 0}.guia h3{font-size:16px}
.guia td,.guia th{padding:5px;font-size:11.6px}
.guia .hoja:after{color:#466044}.guia .tapa:after{color:#b7d77b}
.guia .tapa .indice{margin:64px 0 90px}
}
.guia .tapa .indice{border-block:1px solid #678364;padding:24px 0;margin:60px 0;font-size:17px;color:#dcecb4}
.guia .tapa h2{max-width:680px;margin:40px 0}
.guia .tapa .indice p{margin:10px 0}
.guia .ecuacion{font:600 1.06em/1.58 "Cambria Math",Georgia,serif;background:#f0f5ed;color:#153d30;padding:11px 15px;margin:10px 0;border-radius:6px;overflow-wrap:anywhere}
.guia caption{text-align:left;font-size:12px;font-weight:bold;color:#35470d;padding:5px 0}
.guia th{white-space:normal}.guia a{color:#375b0b}.guia td{vertical-align:top}
.guia .hoja{scroll-margin:75px}.guia h3{scroll-margin:85px}
.guia .tabla{margin:10px 0}.guia .control{margin:10px 0}
`;
  const html=(id="guia-aplicacion")=>`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${titulos[id]}</title><style>@font-face{font-family:Montserrat;src:url("recursos/montserrat.woff2");font-weight:100 900}body{background:#f6f7f1;margin:0}button{display:block;margin:14px auto;background:#94bf26;padding:12px 18px;color:#061b15;border:0;border-radius:8px;font-weight:bold;cursor:pointer}@media print{button{display:none}}${estilo}</style><body><button onclick="window.print()">Imprimir o guardar PDF</button>${docs[id]}</body></html>`;
  return {html,docs,titulos,estilo};
})();
