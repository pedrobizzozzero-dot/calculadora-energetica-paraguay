"use strict";
globalThis.ManualUsuario = (() => {
  const contenido = `
    <h2>1. Qué evalúa la herramienta</h2>
    <p>Estima la energía final de una vivienda y compara dos escenarios bajo el mismo clima y condiciones de uso. En cada mes calcula ganancias solares, intercambio de calor y refrigeración o calefacción sensible. Suma luz, equipos, ventiladores y agua caliente.</p>
    <p>Su alcance es una zona térmica. Quedan fuera la humedad de climatización, el cálculo del enfriamiento por abrir ventanas, las sombras geométricas, el dimensionamiento HVAC y la certificación energética.</p>
    <h2>2. Abrir la aplicación y empezar</h2>
    <p>Extraé el ZIP y abrí <strong>Calculadora.html</strong> en tu navegador. También podés abrir <strong>index.html</strong> desde la carpeta del proyecto. Usá <strong>Nuevo proyecto</strong> para ingresar tus propias superficies. Para aprender con datos ya cargados, elegí <strong>Casos de estudio → Abrir copia editable</strong>.</p>
    <h2>3. Datos del proyecto y caso base</h2>
    <p>Ingresá nombre, ubicación, tipología, ocupantes, niveles y altura. Ejemplo: 60 m² construidos, 53 m² útiles interiores y 40 m² climatizados. Con altura 2,70 m y sin un volumen ingresado, se estiman 143,10 m³. Usá la superficie útil para el recinto interior y la climatizada para las áreas atendidas por los equipos.</p>
    <ul>
    <li><strong>Base convencional automática.</strong> Usa la geometría de la propuesta y la misma ocupación y horarios. Aplica valores convencionales provisionales derivados del ejercicio de Luque, con dispositivos de uso final equivalentes. Revisá la tabla de estrategias.</li>
    <li><strong>Dos escenarios personalizados.</strong> Usá las pestañas Base y Propuesta en Envolvente o Sistemas activos. Permite editar los valores de ambos escenarios. Desde Configuración avanzada podés convertir la base actual en un escenario editable.</li>
    <li><strong>Una estrategia individual.</strong> Elige un parámetro y un elemento de la base. Por ejemplo, cambiá el factor de sombreado de una ventana de 1 a 0,60. La propuesta se genera con ese único cambio.</li>
    </ul>
    <p>Los perfiles incluidos distinguen presencia y sueño y repiten horarios por día. En Configuración avanzada podés ingresar las consignas o modificar perfiles hora por hora. Mantené servicios equivalentes para que el ahorro sea interpretable.</p>
    <h2>4. Muros, cubiertas, ventanas y pasivas</h2>
    <p>En <strong>Envolvente y diseño pasivo</strong> agregá un muro, elegí Norte y escribí 18 m² brutos. Asociá una ventana de 2 m² al mismo muro. El área opaca neta queda en 16 m². Seleccioná el sistema constructivo o crealo ahí mismo con U conocida o capas de material. La U expresa el calor que atraviesa el conjunto por m² y por grado de diferencia.</p>
    <p>Ingresá el área real y la pendiente de cada cubierta. En ventanas elegí tipo, vidrio, protección y factor solar según ficha. El factor de sombra de 1 deja pasar toda la radiación calculada; 0,60 deja pasar el 60 %. La protección ingresada es descriptiva. Elegí azimut personalizado si la orientación no coincide con un punto cardinal.</p>
    <p>La ventilación higiénica es el aire exterior previsto. La infiltración es aire que entra por juntas. Ingresá caudales separados para evitar contarlos dos veces. Los coeficientes exteriores, emisividad informativa, masa térmica y puentes están en los desplegables avanzados.</p>
    <h2>5. Sistemas activos y biblioteca</h2>
    <p>Elegí un split, una luminaria, un electrodoméstico o un calentador de la biblioteca, o creá una ficha. Podés corregir los datos copiados dentro del proyecto. En iluminación, una lámpara de 12 W durante 5 horas consume 0,06 kWh. La potencia eléctrica es instantánea; la capacidad térmica es el calor que el equipo puede mover. La eficiencia convierte demanda térmica a electricidad. Potencia y capacidad de placa en climatización son informativas.</p>
    <p>Si una heladera declara 238 kWh/año por unidad, ingresá ese consumo. El perfil distribuye esa energía a lo largo del año. Al editar horas en una luminaria o equipo se crea un horario continuo desde la primera hora activa. Retocá el perfil en Datos del proyecto. Para ACS compará el mismo volumen y temperatura de uso.</p>
    <p>En <strong>Biblioteca técnica</strong> agregá materiales individuales, combiná capas o anotá una transmitancia declarada. Fuentes y estados de revisión se encuentran en el detalle. Editar un sistema afecta los elementos del proyecto que lo usan.</p>
    <h2>6. Clima, resultados y Luque</h2>
    <p>La vista climática identifica estación y período del año típico. Verificá que Pettirossi represente el sitio antes de evaluar otra localidad. La radiación en el plano horizontal y la incidente en una fachada son valores distintos.</p>
    <p>En <strong>Resultados y comparativa</strong> leé energía final, ahorro, intensidad por m² construido y desglose mensual. Un ahorro negativo indica que la propuesta consume más. Ingresá una tarifa para estimar ahorro económico. Esta cifra usa una tarifa plana. Abrí la memoria desplegable para conocer cargas y ganancias intermedias.</p>
    <p><strong>Casos de estudio</strong> separa el Modelo U original de tu proyecto actual. Compara cálculos reales con el manual de Paraguay y conserva los valores históricos de V0.1. La base difiere más del 15 % del valor publicado y queda abierta la diferencia de refrigeración con EnergyPlus. Usá el informe de validación para interpretar el contraste.</p>
    <h2>7. Guardar, compartir e interpretar</h2>
    <p><strong>Guardar</strong> conserva el proyecto en el navegador. <strong>Exportar → Proyecto JSON</strong> genera un respaldo con entradas y biblioteca; recuperalo mediante <strong>Abrir → Importar JSON</strong>. Exportá la memoria en CSV para revisar el balance. En <strong>Abrir → Configuración general</strong> se gestionan los predeterminados y respaldos. Las ecuaciones y la evidencia de verificación están en la Memoria metodológica y el Informe de validación del repositorio.</p>
  `;
  const html = () => `<!doctype html><html lang="es-PY"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
    <title>Manual de usuario · Calculadora Energética Paraguay</title><style>
    body{max-width:760px;margin:38px auto;padding:0 20px;color:#172b2b;font:16px/1.6 system-ui,sans-serif}
    h1,h2{color:#086a53;line-height:1.24} h2{font-size:1.2em;margin-top:1.55em;break-after:avoid}
    button{font:inherit;padding:.4em .8em} @media print{button{display:none}body{margin:0;padding:0}}
    </style><body><button onclick="window.print()">Imprimir</button><h1>Manual de usuario</h1>
    <p>Calculadora Energética Paraguay · V0.2</p><main>${contenido}</main></body></html>`;
  return { contenido, html };
})();
