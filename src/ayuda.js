"use strict";
globalThis.ManualUsuario=(()=>{
  const img=(url,alt,small=false)=>`<figure${small?' class="reducida"':""}><img src="${globalThis.ImagenesGuia?.[url]??"recursos/"+url}" alt="${alt}"><figcaption>${alt}</figcaption></figure>`;
  const cap=(i,t,plano,paso,salida)=>`<h3 id="guia${i}">${String(i).padStart(2,"0")}　${t}</h3><p>${plano}</p><p><b>En la calculadora</b>　${paso}</p><p class="control"><b>Comprobación</b>　${salida}</p>`;
  const pagina=(t,contenido)=>`<section class="hoja"><div class="rubro">Paraguay GBC　 /　 Evaluación residencial · 0.4</div><h2>${t}</h2>${contenido}</section>`;
  const tabla=(cab,filas)=>`<div class="tabla"><table><thead><tr>${cab.split("|").map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${filas.map(f=>`<tr>${f.split("|").map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const contenido=`<div class="guia">
    <section class="hoja tapa"><div class="sello"><img src="recursos/LOGO-PGBC.png" alt=""> Paraguay GBC</div>
    <p>GUÍA DE APLICACIÓN　 /　 0.4　 ·　 DICIEMBRE 2026</p>
    <h2>Del plano al consumo energético</h2><p>Vivienda de 80 m² en Luque, Paraguay</p>
    ${img("planta.svg","Casa Patio · Planta didáctica sin espesores. Los huecos se indican por ubicación, sin escala de carpintería.",true)}
    <p>Calculadora Energética para Viviendas · Versión experimental para revisión técnica. No acredita certificación.</p></section>`+
    pagina("Preparar el proyecto",
      cap(1,"Objetivo y alcance","Partimos de una vivienda unifamiliar de una planta. Queremos estimar cuánto cambia la energía final al mejorar la envolvente, la iluminación, el agua caliente y los equipos.",
      "En Datos generales pulsá <b>Cargar vivienda de ejemplo</b> para seguir la guía con todo cargado. Para reconstruirla, usá Nuevo proyecto y copiá los datos de las páginas siguientes. Guardá antes cualquier trabajo en curso.",
      "El encabezado muestra Casa Patio · 80 m². Las cinco etapas de la izquierda tienen una marca cuando hay datos cargados. Esto no garantiza su validez.")+
      cap(2,"Documentación y clima","Reuní planta acotada, norte, corte, planilla de aberturas, composición de cerramientos, fichas de equipos y horarios. Si falta un dato, registrá qué supuesto usaste.",
      "Ingresá Luque, Paraguay, 80 m² construidos, una planta, altura 2,70 m y cuatro personas. Elegí Asunción–Pettirossi 2007–2021 y confirmá la estación. Seleccioná Por ambientes y Estándar.",
      "En esta idealización las superficies útil y construida coinciden. En una obra real la construida incluye áreas que no necesariamente se climatizan. Cambiar ubicación no sustituye la estación.")+
      img("paso1.png","1　Datos generales → identificación y estación. Los indicadores superiores se completan al cargar los ambientes."))+
    pagina("Leer la planta",
      cap(3,"Distribución y dimensiones","El rectángulo exterior mide 10 × 8 m. Tomá la esquina noroeste como origen. La franja oeste tiene dos dormitorios de 4 × 4 m. El baño ocupa 2 × 2 m al este del principal. El lavadero mide 6 × 2 m y ocupa la esquina sureste.",
      "Contá el recinto integrado una sola vez. Su planta en L mide 6 × 6 menos los 4 m² del baño. No dibujes el plano en la herramienta.",
      "16 + 4 + 16 + 32 + 12 = 80 m². El contorno mide 2 × (10 + 8) = 36 m.")+
      img("planta.svg","2　El contorno coloreado representa fachadas. Las líneas interiores solo delimitan ambientes. Las puertas señaladas son exteriores.",true)+
      cap(4,"Orientar los muros","La flecha apunta al norte. Para cada muro imaginá una perpendicular que sale de la vivienda.",
      "Usá norte 0°, este 90°, sur 180° y oeste 270°. Dejá el giro en 0°. En otras obras podés elegir 8 rumbos o editar el azimut de un tramo.",
      "Las fachadas norte y sur suman 10 m cada una. Este y oeste suman 8 m cada una. No vuelvas a rotar orientaciones ya corregidas."))+
    pagina("Pasar de recintos a zonas",
      cap(5,"Registro de ambientes","Cada recinto tiene una superficie útil y un volumen. Los ambientes integrados comparten temperatura. Los dormitorios funcionan por separado.",
      "En Ambientes y envolvente agregá los cinco ambientes. Dejá altura vacía para heredar 2,70 m. En Editar asigná nivel 1, perfil residencial y ocupantes 2, 0, 2, 0 y 0 respectivamente. Es una hipótesis de distribución fija. Dejá el grupo vacío porque la sala integrada ya es una sola fila.",
      "80 × 2,70 = 216 m³. El dormitorio principal aporta 43,2 m³. Si separás cocina y sala en dos filas, asignales el mismo grupo y repartí su área.")+
      img("paso3.png","3　Registro central. El área climatizada se deriva de los equipos instalados en el paso 4.")+
      img("vinculo.svg","4　La ventana hereda el muro. El equipo pertenece al dormitorio y atiende su zona."))+
    pagina("Elegir las soluciones constructivas",
      cap(6,"Biblioteca y valores comunes","El detalle de obra debe indicar capas y espesores. El ejemplo adopta los sistemas Modelo U de la biblioteca, con EPS de 5 cm, y representa la cubierta como una superficie plana equivalente.",
      "En Sistemas constructivos → Caso propuesto seleccioná Muro Modelo U y Cubierta Modelo U con EPS. Definí ventana simple y puerta opaca. El piso usa U efectiva 0,65 W/(m²·K). Elegí antes de cargar los tramos. Si ya existen, editá las excepciones en la etapa 3.",
      "U de muro 0,529 y cubierta 0,687 W/(m²·K), provenientes de MAN tabla 3.4. Las resistencias residuales son inferidas. Una U menor significa menor transmisión para igual área y salto térmico.")+
      img("capas.svg","5　Muro equivalente, sin escala ni orden constructivo prescrito. Rsi y Rse son resistencias superficiales.")+
      img("paso2.png","6　Los códigos de rol identifican predeterminados. La biblioteca conserva los sistemas y las fuentes."))+
    pagina("Computar fachadas",
      cap(7,"De la longitud a la superficie bruta","Medí cada tramo de fachada entre límites de ambientes, sin restar aberturas. En el dormitorio principal el frente norte tiene 4 m.",
      "En Fachadas por ambiente → Muros pulsá Usar longitudes. Ingresá los metros del cuadro siguiente. También podés introducir directamente m². Cada valor crea un muro asociado al ambiente. Al editar luego la altura, volvé a medir el área, que queda guardada en m².",
      "El frente norte del dormitorio mide 10,80 m². Toda la envolvente vertical suma 36 × 2,70 = 97,20 m².")+
      tabla("Ambiente|N (m)|E (m)|S (m)|O (m)",["Principal|4|0|0|4","Baño|2|0|0|0","Secundario|0|0|4|4","Integrado|4|6|0|0","Lavadero|0|2|6|0"])+
      img("fachada.svg","7　Elevación del dormitorio. El ancho y alto dibujados de la ventana son ilustrativos."))+
    pagina("Trabajar con la matriz",
      img("matriz.png","8　Volvé a Usar áreas para comprobar las superficies generadas.")+
      "<h3>Control por orientación</h3><p>Comprobá los totales de cada rumbo después de ingresar las aberturas de la página siguiente. El balance combina todos los ambientes, incluso cuando existen varios tramos del mismo muro.</p>"+
      tabla("Rumbo|Bruta m²|Ventanas m²|WWR",["Norte|27,00|4,40|16,30 %","Este|21,60|5,00|23,15 %","Sur|27,00|2,40|8,89 %","Oeste|21,60|1,00|4,63 %"])+
      "<p class='control'>La fachada más vidriada en proporción es el este. Comprobá que la puerta de 2 m² del ambiente integrado esté en Puertas y no en Ventanas.</p>")+
    pagina("Descontar los huecos",
      cap(8,"Ventanas, puertas y WWR","Sumá las superficies de cada clase de abertura con igual sistema, orientación, ambiente y sombra. El área incluye el marco.",
      "Cambiá de Muros a Ventanas y luego a Puertas. Cargá los m² de la tabla. Usá ↗ para ver el detalle. Si hay dos sombras distintas, repartí el área entre dos aberturas asociadas al mismo muro. La matriz muestra su suma.",
      "No restes los huecos dos veces. La superficie opaca neta es 97,20 − 12,80 − 3,80 = 80,60 m². Una abertura mayor que el muro requiere corregir el cómputo.")+
      tabla("Ambiente|Rumbo|Bruta m²|Ventana m²|Puerta m²",["Principal|Norte|10,80|2,00|0","Principal|Oeste|10,80|1,00|0","Baño|Norte|5,40|0,40|0","Secundario|Oeste|10,80|0|0","Secundario|Sur|10,80|1,80|0","Integrado|Norte|10,80|2,00|0","Integrado|Este|16,20|4,00|2,00","Lavadero|Este|5,40|1,00|0","Lavadero|Sur|16,20|0,60|1,80","Total|Todos|97,20|12,80|3,80"])+
      img("wwr.svg","9　La relación ventana/fachada excluye las puertas del numerador. Incluye todas las aberturas en el denominador.")+
      "<p>Usá la ficha de ventana simple con U 5,7 W/(m²·K), factor solar del vidrio 0,80 y fracción vidriada 0,80. Con sombra 1, los 12,80 m² de ventanas contienen 10,24 m² de vidrio. La puerta opaca tiene U 3. Son hipótesis del ejemplo, no fichas comerciales verificadas.</p>")+
    pagina("Distinguir superficies y servicio",
      cap(9,"Cubiertas y pisos","Esta geometría no incluye aleros ni espesores. Todos los recintos están debajo del techo plano y sobre terreno.",
      "En Una planta pulsá Crear cubiertas planas faltantes y Todo el piso sobre terreno solo si coincide con el plano. Para un faldón medí la superficie real o dividí su proyección por el coseno de la pendiente. En otros niveles registrá los contactos reales y el entretecho, si existe.",
      "80 m² de techo y 80 m² de piso. Las cubiertas existentes se conservan. Si cambia la planta, revisá cada tramo.")+
      img("clima.svg","10　Verde indica área climatizada y gris recinto libre. Las capacidades son supuestas, no un dimensionamiento.",true)+
      cap(10,"Equipos y zonas","Los dormitorios se usan de noche y el ambiente integrado de día. Baño y lavadero quedan libres.",
      "En Sistemas activos desplegá Editar climatización por ambiente. Asigná un split a cada zona verde. Seleccioná frío y calor, COP 3,60, consignas 25 y 18 °C. Usá todos los días.",
      "64 m² climatizados de 80 m², el 80 %. La capacidad térmica instalada suma 15,83 kW. La potencia eléctrica depende del rendimiento y de la carga."))+
    pagina("Configurar la operación",
      tabla("Zona|BTU/h|Inicio|Duración|Fin",["Principal|18.000|21 h|10 h|07 h","Secundario|12.000|21 h|10 h|07 h","Integrado|24.000|12 h|8 h|20 h"])+
      img("paso4.png","11　El horario habilita los equipos. Las horas efectivas de marcha se consultan por zona en Resultados.")+
      cap(11,"Aire, luz, equipos y agua caliente","Comprobá las tasas de aire y el inventario. El caso usa 0,30 renovaciones/h de aire higiénico y 0,45 de infiltración, sin ventilación mecánica. En 216 m³ equivalen a 64,8 y 97,2 m³/h.",
      "En Ventilación e infiltración revisá los caudales del proyecto original. Cargá 2, 1, 2, 3 y 1 lámparas interiores de 12 W con perfil luzInterior y cuatro exteriores de 12 W sin calor interior. Usá los perfiles de Luque. Asigná a la sala heladera 237,60, cocina de inducción 1080 y TV 138,24 kWh/año. Sin ventiladores.",
      "El consumo de aparatos suma 1455,84 kWh/año. En ACS usá 30 L por persona y día, de 22 a 38 °C, eficiencia 1 y fracción solar supuesta 0,50. Los valores de equipos provienen del caso Luque, MAN tabla 4.4 y anexo 13."))+
    pagina("Comparar en igualdad de condiciones",
      cap(12,"Caso convencional","Para estimar el efecto de una mejora conservá áreas, orientación, ocupación, disponibilidad y consignas.",
      "En Datos generales elegí Base convencional automática. Editá Caso propuesto. Consultá la base desde sus pestañas. Si cambia la fachada, elegí Dos escenarios personalizados, documentá la diferencia y comprobá el servicio.",
      "La base reutiliza la geometría. Sus valores provienen de la reconstrucción de Luque y son provisionales. No equivalen a una referencia estadística nacional.")+
      tabla("Medida|Base|Propuesta",["Muros y cubierta|Referencia|EPS 50 mm","Absortancia de cubierta|0,55|0,30","COP frío / calor|2,80 / 3,00|3,60 / 3,60","Luz por punto|18 W|12 W","Fracción solar ACS|0 %|50 %"])+
      cap(13,"Estrategias de eficiencia","Una mejor cubierta modifica la carga que debe atender el equipo. Por eso los ahorros individuales pueden solaparse.",
      "En Resultados abrí Evaluar estrategias por separado y simulá cada medida. Para aislar un parámetro específico usá Una estrategia individual en Datos generales.",
      "En el ensayo por grupos, climatización ahorra 584,22 kWh/año, cubierta 195,91 y aberturas 0 porque no cambian. No sumes las barras para estimar el ahorro conjunto.")+
      "<p class='control'>El COP de 3,60 se toma del split ilustrativo de la biblioteca. Horarios, potencias instaladas, ocupación y ubicación de las aberturas son hipótesis didácticas. Reemplazalas por datos de la obra antes de recomendar una inversión.</p>")+
    pagina("Leer los resultados",
      cap(14,"Energía final y demanda térmica","Compará el mismo período y la misma superficie construida. La demanda útil es lo que requeriría un equipo ideal durante su horario. La energía entregada queda limitada por la capacidad disponible.",
      "Leé las barras mensuales y por uso. Desplegá Demanda, entrega, consumo y horas por zona para contrastar demanda ideal, entrega y consumo eléctrico. Revisá primero las horas fuera de consigna.",
      "5352,60 → 3993,37 kWh/año. Se ahorran 1359,22 kWh/año, un 25,39 %. Intensidad propuesta 49,92 kWh/(m²·año). Los cálculos usan cifras sin redondear.")+
      img("paso5.png","12　Resultados reales de la simulación del ejemplo. No son mediciones de una vivienda construida.")+
      "<p class='control'>La propuesta registra 158,50 h fuera de consigna en el dormitorio principal, 155,75 en el secundario y 292,25 en el ambiente integrado. El servicio no es idéntico. Verificá capacidades y horarios antes de atribuir toda la reducción a eficiencia.</p>")+
    pagina("Entregar una evaluación reproducible",
      cap(15,"Guardar y exportar","Conservá el plano y las fichas utilizadas, indicando qué entradas se midieron y cuáles fueron supuestas.",
      "Guardar conserva el proyecto en el navegador. Usá Exportar → Proyecto JSON para obtener una copia independiente. En Abrir → Importar JSON recuperá el archivo. Exportá también Resultados y memoria CSV y, en el detalle, el CSV por zona.",
      "Al reabrir el ejemplo verificá 216 m³, 64 m² climatizados y 25,39 % de ahorro. Si cambia un dato, revisá primero estación, versión, horarios y modo de comparación.")+
      cap(16,"Alcance y limitaciones","La geometría idealizada omite espesores. El modelo evalúa energía sensible con clima típico, sin resolver humedad, confort ni dimensionamiento de equipos.",
      "Estándar conserva una capacidad efectiva de 100 kJ/(m²·K) y omite el intercambio entre zonas. En Avanzada registrá cada pared una vez, con área, U o sistema y caudal interior justificado. Contrastá ambas modalidades si hay climatización parcial o puertas abiertas.",
      "Los ensayos preliminares con EnergyPlus requieren ampliación. El método no incluye energía virtual ni acredita cumplimiento EDGE. No confundas una menor entrega con una mejora.")+
      "<h3>Referencias para revisar</h3><p>Manual de Construcción Sostenible para la Vivienda Social en Paraguay, tablas 3.4 y 4.4, anexo 13. EDGE V3, parte 9.1, tablas A.6–A.8 y A.12 como referencia conceptual. En el repositorio consultá METODOLOGIA.md, FUENTES.md y revision-tecnica/PARTICIONES.md.</p><p>Identidad visual de referencia de Paraguay GBC. Montserrat bajo licencia SIL OFL. Documento experimental para revisión.</p>")+"</div>";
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
.guia td,.guia th{padding:5px}
}`;
  const html=()=>`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Del plano al consumo energético · Casa Patio</title><style>@font-face{font-family:Montserrat;src:url("recursos/montserrat.woff2");font-weight:100 900}body{background:#f6f7f1;margin:0}button{display:block;margin:14px auto;background:#94bf26;padding:12px 18px;color:#061b15;border:0;border-radius:8px;font-weight:bold;cursor:pointer}@media print{button{display:none}}${estilo}</style><body><button onclick="window.print()">Imprimir o guardar PDF</button>${contenido}</body></html>`;
  return {html,contenido,estilo};
})();
