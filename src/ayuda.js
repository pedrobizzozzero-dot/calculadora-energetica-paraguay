"use strict";
globalThis.ManualUsuario = (() => {
  const contenido = `
  <h2>1. Abrir y empezar</h2>
  <p>Extraé el ZIP y abrí <strong>Calculadora.html</strong> en Edge, Chrome o Firefox. También podés abrir <strong>index.html</strong> desde la carpeta de código. La evaluación y los datos climáticos funcionan sin internet. Usá <strong>Nuevo proyecto</strong> para empezar o <strong>Casos de estudio</strong> para practicar con Luque.</p>
  <p>Este ejemplo es una vivienda ilustrativa de una planta en Luque. Se usa para aprender el flujo y sus cifras son hipótesis de ejercicio.</p>

  <h2>2. Datos generales y estación</h2>
  <p>Ingresá nombre, Luque como ubicación, tipología unifamiliar, 65 m² construidos, una planta, tres ocupantes y 2,70 m de altura. Elegí <strong>Asunción–Pettirossi</strong> y confirmá la estación. La superficie construida es el denominador de la intensidad energética. La útil es el espacio interior sin muros, y la climatizada es la parte atendida por equipos con horario activo. El piso sobre terreno es la huella interior en contacto con el suelo.</p>
  <p>El <strong>EPW</strong> contiene registros horarios. Un <strong>TMYx</strong> combina meses típicos de varios años. Cambiar de ciudad conserva el clima seleccionado; verificá su representatividad. La vista climática separa radiación horizontal de la que incide sobre fachadas. Humedad y viento se muestran como contexto.</p>
  <p>Elegí <strong>Por ambientes · experimental</strong> para este ejemplo. En modalidad simplificada se ingresan área útil y área climatizada globales. El motor de zona única estima la energía con capacidad ideal y prorratea la climatización parcial.</p>

  <h2>3. Registrar ambientes</h2>
  <p>En <strong>Ambientes y envolvente</strong> agregá Estar (30 m²), Dormitorio interior (12 m²) y Servicios (10 m²). Registrá sus ocupantes o dejá que el modelo distribuya los restantes por área. Conservá planta 1 y altura general. La superficie útil registrada es 52 m² y el volumen 140,4 m³. Para unir ambientes que operan juntos, escribí el mismo nombre de grupo térmico. El ejemplo conserva tres zonas independientes.</p>
  <p>Con piso sobre terreno vacío, los ambientes de planta baja usan su área útil y los superiores usan cero. Para un espacio elevado, ingresá cero. Excluí galerías abiertas del área interior y verificá cualquier entrepiso.</p>

  <h2>4. Vincular envolvente y particiones</h2>
  <p>Agregá al Estar dos muros exteriores de ejemplo, Norte con 20 m² brutos y Este con 12 m², y elegí sus sistemas constructivos. Asociá al muro Norte una ventana de 2 m². La tabla muestra 18 m² opacos netos. Podés agregar una puerta exterior opaca al Este de 1,75 m². Cada abertura hereda ambiente y orientación del muro. Si una fachada toca dos ambientes, ingresá cada tramo una sola vez y asociá las aberturas a su tramo.</p>
  <p>Agregá una cubierta plana de 30 m² sobre el Estar. Para el Dormitorio, un faldón de 12 m² proyectados a 22° da aproximadamente 12,94 m² reales, con la orientación hacia donde baja la pendiente. En Servicios podés agregar 10 m² planos. Dividí una losa común por áreas asignadas. Si existe entretecho, documentá la U y el factor solar equivalentes del conjunto.</p>
  <p>Dejá el Dormitorio sin muros ni aberturas exteriores. Su cubierta, piso, cargas internas y contactos aportan al balance. Agregá una partición Dormitorio–Estar de 9 m² con U directa ilustrativa de 2 W/m²·K y un contacto Estar–Servicios de 6 m² con la misma U. Registrá cada contacto una vez. Dejá el intercambio interior de aire en cero si no tenés un valor justificable.</p>
  <p><strong>U</strong> mide calor por m² y grado de diferencia. Una U menor reduce la transmisión. El <strong>factor solar</strong> cuantifica el paso de calor solar por el vidrio o por el conjunto. Elegí el alcance de la ficha para aplicar la fracción vidriada solo cuando corresponde. El <strong>factor de sombreado</strong> multiplica esa ganancia; 0,60 deja pasar el 60 %. Podés crear un sistema por capas o U directa desde el elemento y conservar su procedencia en la <strong>Biblioteca técnica</strong>.</p>

  <h2>5. Ventilar y climatizar</h2>
  <p>En <strong>Ventilación y climatización</strong> distinguí el aire exterior suministrado de la infiltración por juntas. Ejemplo de conversión: 10 L/s equivalen a 36 m³/h y a 1 ren/h para un recinto de 36 m³. El mínimo de diseño que ingreses se muestra como referencia y el motor usa el caudal suministrado. La apertura de ventanas como enfriamiento pasivo queda pendiente. Un ventilador de techo se registra como consumo interior.</p>
  <p>Asociá al Dormitorio un split de ejemplo de 9.000 BTU/h (2,64 kW térmicos), COP 3,6, consigna 25 °C y horario 21:00–05:00. Para Estar usá otro equipo, por ejemplo 12.000 BTU/h (3,52 kW), durante cinco horas desde las 18:00. Servicios participa en el balance sin climatización. En total quedan 42 m² climatizados de 52 m², aproximadamente 81 %. Si dos equipos atienden el mismo grupo, su área se cuenta una vez.</p>
  <p>La <strong>capacidad térmica</strong> es calor que puede mover el equipo. La <strong>potencia eléctrica</strong> es lo que demanda a la red. Con COP 3, un equipo que entrega 3 kW térmicos demanda 1 kW eléctrico bajo ese supuesto. La tabla reporta carga sensible calculada, consumo y horas fuera de consigna en horario activo. Esos indicadores dependen del paso de cálculo, la masa y la temperatura al arranque.</p>

  <h2>6. Otros consumos</h2>
  <p>Para el Estar podés registrar tres luminarias LED de 12 W durante cinco horas. Consumen 0,18 kWh por día. Seleccioná una heladera con etiqueta anual y asignala al Estar. El consumo anual declarado prevalece sobre potencia por horas. Los usos generales se cuentan una vez y sus ganancias se distribuyen por área útil.</p>
  <p>En <strong>Agua caliente sanitaria</strong> elegí ducha eléctrica y cargá usuarios, litros diarios y temperaturas del agua. Si son tres usuarios a 30 L/día y 18 °C de salto, la demanda útil ronda 1,88 kWh por día. Al elegir solar térmica, completá la fracción útil respaldada. Una fracción de 0,50 cubre el 50 % de la demanda útil. Esta versión no simula el colector.</p>

  <h2>7. Comparar e interpretar</h2>
  <p>Elegí <strong>Base convencional automática</strong> para copiar geometría, horarios y uso e incorporar materiales y eficiencias provisionales de biblioteca. Usá <strong>Dos escenarios personalizados</strong> para editar ambos, o <strong>Una estrategia individual</strong> para variar un parámetro. Revisá la tabla de medidas y el servicio atendido antes de interpretar el ahorro.</p>
  <p>Consultá energía anual, intensidad en kWh/m², consumo mensual, categorías y memoria desplegable. Ingresá una tarifa eléctrica para estimar ahorro económico. Revisá por zona los picos de carga sensible, capacidad instalada y horas fuera de consigna. Dos consumos con distintos niveles de servicio requieren una comparación adicional.</p>
  <p>La <strong>masa efectiva</strong> representa el calor que puede almacenar la zona. Los <strong>puentes térmicos</strong> conducen calor adicional y se omiten con 0 W/K. El <strong>albedo</strong> es la fracción de sol que refleja el entorno. Revisá estos valores con datos justificables; los del caso Luque son hipótesis de ensayo. El balance sensible excluye humedad, control detallado y dimensionamiento normativo.</p>

  <h2>8. Guardar, duplicar y exportar</h2>
  <p>Usá <strong>Guardar</strong> para guardar en el navegador y <strong>Abrir → Duplicar proyecto actual</strong> para explorar otra alternativa. <strong>Exportar → Proyecto JSON</strong> conserva el proyecto y su biblioteca; abrilo con <strong>Importar JSON</strong>. Los CSV incluyen memoria mensual y una exportación por zona desde Resultados. El informe de validación separa las pruebas de software y la evidencia térmica.</p>`;
  const html=()=>`<!doctype html><html lang="es-PY"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
    <title>Manual de usuario · Calculadora Energética Paraguay</title><style>
    body{max-width:760px;margin:38px auto;padding:0 20px;color:#172b2b;font:16px/1.6 system-ui,sans-serif}
    h1,h2{color:#086a53;line-height:1.24} h2{font-size:1.2em;margin-top:1.55em;break-after:avoid}
    button{font:inherit;padding:.4em .8em} @media print{button{display:none}body{margin:0;padding:0}}
    </style><body><button onclick="window.print()">Imprimir o guardar PDF</button><h1>Manual de usuario</h1>
    <p>Calculadora Energética Paraguay · V0.3</p><main>${contenido}</main></body></html>`;
  return {contenido,html};
})();
