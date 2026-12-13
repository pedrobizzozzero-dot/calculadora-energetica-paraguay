# Calculadora Energética para Viviendas en Paraguay · V0.8 experimental

13 de diciembre de 2026 · Rama investigacion/consolidacion-residencial-v08

## Guía de aplicación

Descargar el [archivo portátil](Calculadora-experimental-V08.html) y abrirlo con Chrome o Edge. No necesita conexión, servidor ni instalación. En Datos generales, Sistemas constructivos, Ambientes y envolvente y Sistemas activos se conserva la carga previa. La vivienda inicial es el ejemplo de 80 m². Para continuar un trabajo usar **Abrir → Importar JSON**. El guardado de esta edición emplea una clave propia en el navegador. Conviene exportar el proyecto JSON para trasladarlo entre máquinas.

En **Sistemas constructivos** se pueden añadir nueve sistemas de ensayo. La acción incorpora fichas editables sin sustituir las selecciones guardadas. Elegir cada sistema en sus superficies y revisar el acabado. En modo estándar se pueden omitir las particiones. En climatización parcial, si hay puertas abiertas o una separación importante de temperaturas, comparar una copia con contactos y mezcla de aire en el modo avanzado.

**Resultados** abre C2 sin elegir variantes. El primer cuadro resume el balance anual y los gráficos muestran meses y usos. Los kWh térmicos de la zona difieren de la electricidad que consume el equipo. Las horas de dos zonas simultáneas se suman. Si se señala diferencia operativa, revisar cobertura, potencia, horarios, consignas y desvíos antes de atribuir un ahorro. **Comparar sin límite de potencia** solo se ofrece con programación común. No agrega equipos a ambientes libres. La vista de referencia recupera el cálculo V0.5 y su memoria. El historial de validación y los documentos integrados de la edición anterior describen V0.5.

**Configuración → Comparación térmica** permite contrastar V0.5 con C0, C1 o C2 sobre una copia. El CSV de comparación se distingue del CSV operativo V08-C2. Período 0 corresponde al año. Los demás períodos identifican meses. El JSON preserva datos de entrada. Usar una de las tres estaciones originales compatibles para reconocer el infrarrojo por huella. Si falta una propiedad o una huella, se explica la causa en pantalla sin sustituir en silencio el cálculo solicitado.

## Lectura para revisión

| Recurso | Contenido |
|---|---|
| [Informe técnico autónomo](Informe-tecnico-V08.html) y [texto](INFORME.md) | Dictamen, elección de motor, alcance, gráficos, límites y resultados. El HTML incluye los anexos y puede imprimirse. |
| [Protocolo](PROTOCOLO.md), [matriz](matriz.csv) y [selección](SELECCION.md) | Base 2bc39c5, registro previo 7e256f2 y decisión 9da39f2. Se conservan los [criterios V0.6](../v06/PROTOCOLO.md). |
| [Humedad](HUMEDAD.md) y [referencia](CONVENCIONAL.md) | Ensayo auxiliar y plan de investigación local con [matriz de parámetros](referencia.csv). |
| [Diccionario y ecuaciones](DICCIONARIO.md), [fichas](resultados/materiales.csv) y [biblioteca](biblioteca08.js) | Unidades, hipótesis y propiedades dinámicas. |
| [25 observaciones](respuesta-25.csv) | Historia V0.6 y V0.7, respuesta V0.8, fuente y próxima acción. Rutas de cada edición relativas a su propia carpeta. |
| [Entradas](entradas/), [avisos](avisos/), [series](series/) y cinco manifiestos | Identificación de referencias, comprobaciones de hora y control de potencia. La matriz previa no incluye los controles adicionales S y K registrados en la selección. |
| [Anual](resultados/anual.csv), [mensual](resultados/mensual.csv), [pares](resultados/pares.csv) e [incumplimientos](resultados/incumplimientos.csv) | Evidencia original, reserva, pares ideales, fases diagnósticas y controles. |
| [Servicio](resultados/servicio15.csv), [rocío](resultados/estratos.csv), [humedad](resultados/humedad.csv), [flujos](resultados/flujos.csv) | Diagnóstico por intervalo, ambiente y mes. |
| [Proyectos](resultados/proyectos.csv) y [navegadores](resultados/navegadores.csv) | Regresiones frente a V0.7 y prueba de importación y descarga. |
| [Integración](residencial.js) y [vista](vista.js) | Adaptador V0.8 basado en V0.7. C1 y C2 se ejecutan con el código físico intacto de [red07.js](../v07/red07.js). |

## Comprobación en una copia

Desde la raíz calculadora, con Node.js 26.15 y Python 3.11. Ejecutar Python sin optimización. La auditoría rápida usa las tablas y los archivos publicados. Las pruebas y el generador no necesitan paquetes de npm.

~~~powershell
python -B investigacion/v08/auditar.py
node --test tests/*.test.cjs investigacion/v06/*.test.cjs investigacion/v07/*.test.cjs investigacion/v08/*.test.cjs
~~~

El ZIP de revisión completa incluye series de salida de EP y JS en la carpeta ep08 junto a calculadora. Para repetir la agregación sin instalar EnergyPlus, ejecutar en una copia la siguiente orden. Regenera las tablas de comparación en esa copia.

~~~powershell
python -B investigacion/v08/analizar.py
~~~

## Repetición física desde los datos meteorológicos

Para simular de nuevo se necesita EnergyPlus 25.1.0 en PATH. Reservar unos 5 GB temporales. Colocar una copia de cada archivo original, sin comprimir, en la carpeta clima junto a calculadora o en subcarpetas. [Índice de estaciones de Paraguay](https://climate.onebuilding.org/WMO_Region_3_South_America/PRY_Paraguay/index.html). Los EPW originales se mantienen fuera de la distribución para revisión.

- PRY_AS_Asuncion-Pettirossi.Intl.AP.862180_TMYx.2007-2021.epw
- PRY_IT_Encarnacion-Ayub.AP.862970_TMYx.2007-2021.epw
- PRY_BQ_Mariscal.Estigarribia-Argana.Intl.AP.860680_TMYx.2007-2021.epw

~~~powershell
python -B investigacion/v08/repetir.py
~~~

Se genera una copia temporal independiente que ejecuta las 39 referencias, los dos modelos y el ensayo de humedad. Se cotejan 17 tablas (3108 filas), entradas y cinco series de 15 minutos. Los valores numéricos admiten tolerancia absoluta 10⁻⁷ o relativa 10⁻⁸. Se excluyen tiempos y memoria. Las huellas horarias de contenido descomprimido se cotejan exactamente. Para conservar la copia se admite --destino ../repeticion08 con un nombre nuevo. Para otra ubicación meteorológica usar --clima. El comando auditar.py --estratos requiere el archivo meteo/AS.json obtenido durante la campaña bajo ep08.

## Regenerar complementos

Las órdenes siguientes reescriben los productos derivados de V0.8 en la copia. La última requiere Playwright para Python con Chrome y Edge de escritorio. Los ejemplos de proyecto de la prueba se generan en ../ep08/proyectos. El programa de comprobación de navegadores guarda una captura de control fuera del repositorio.

~~~powershell
node investigacion/v08/proyectos.cjs
node investigacion/v08/construir.cjs
python -B investigacion/v08/revision.py
python -B investigacion/v08/publicar.py
python -B investigacion/v08/navegadores.py
~~~

## Historial de la edición

V0.8 incorpora balance operativo C2, consulta V0.5, alertas por zona y servicio, análisis sin límite, exportación de ambos escenarios, biblioteca opcional por capas y estudio independiente de humedad. La aplicación mantiene el esquema de proyectos y los demás usos originales. La comparación de proyectos no modifica las ecuaciones de V0.5 ni los CSV históricos. El registro técnico distingue la anomalía del límite de suministro total, las tres infracciones horarias del control de EP y la corrección de claves de pares secos. Se recomienda cerrar la investigación térmica general para uso preliminar y trabajar sobre servicio, humedad y evidencia local antes de proponer la adopción profesional.
