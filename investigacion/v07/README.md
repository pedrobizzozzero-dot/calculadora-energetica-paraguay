# Consolidación térmica · V0.7 experimental

13 de diciembre de 2026 · Rama investigacion/consolidacion-termica-v07

## Acceso directo

Descargar y abrir en el navegador el [informe técnico autónomo](Informe-tecnico-V07.html) o leer su [versión en texto](INFORME.md). El primero lleva incorporados el gráfico, las ecuaciones, la procedencia de los materiales, las tablas mensuales y la revisión de 25 observaciones. Se pueden desplegar los anexos en pantalla. Se expanden al imprimir.

Abrir [Calculadora-experimental-V07.html](Calculadora-experimental-V07.html) en Chrome o Edge. Funciona localmente sin servidor. En **Configuración → Comparación térmica · V0.7** seleccionar el proyecto y pulsar **Comparar motores**. Probar primero la vivienda de 80 m² con C2 y después los dos casos de Luque. Para un proyecto propio, usar Abrir con una copia del JSON y elegir Proyecto abierto. Los avisos del cuadro identifican las sustituciones de propiedades. El CSV del panel contiene la comparación. El cálculo habitual, la pestaña de resultados y la exportación general conservan V0.5.

C0 representa el modelo C de V0.6, C1 modifica la malla y el tratamiento solar, y C2 añade cambios al intercambio radiante y a la posición solar. En los 18 escenarios de la nueva reserva, los errores absolutos medios en electricidad de climatización fueron 4,23 %, 2,02 % y 2,19 %, respectivamente. C2 dio un error absoluto medio de 0,034 puntos de ahorro en los 12 pares. **Mantener el uso experimental**. Quedan pendientes la respuesta de cubiertas livianas, la falta de capacidad y la caracterización local de los materiales. La comparación con EnergyPlus no demuestra exactitud respecto a viviendas medidas.

## Guía de los archivos

| Archivo o carpeta | Función en esta edición |
|---|---|
| [Protocolo](PROTOCOLO.md) y [matriz](matriz.csv) | Selección previa de casos, commit 3bcd5cb. La base conocida es a755702 de V0.6. Se mantuvieron sus [criterios](../v06/PROTOCOLO.md). |
| [Congelación](CONGELACION.md) | Elección de C2 y cierre de las variantes en af5c9c7 antes de evaluar H1 a H6. |
| [Diccionario](DICCIONARIO.md) y [materiales](MATERIALES.md) | Ecuaciones, magnitudes y supuestos. [Inventario](materiales.csv) con procedencia e intervalos de sensibilidad. |
| [Observaciones](respuesta-25.csv) | Dictamen previo, evidencia nueva, estado y tarea pendiente por observación. |
| [Entradas](entradas/) y [avisos](avisos/) | Geometría, horarios, IDF y diagnósticos del banco. Los tres manifiestos de la carpeta raíz identifican versión, clima y huellas. |
| [Resultados](resultados/) y [series](horas/) | Valores de períodos, meses y zonas, pares, [incumplimientos](resultados/incumplimientos.csv), [servicio](resultados/servicio.csv), [particiones](resultados/particiones.csv) y [conducción impuesta](resultados/bordes.csv). La selección horaria se conserva comprimida. |
| [Ventana](fijo/) y [Luque equivalente](luque/) | Giro del hueco con planta fija y dos estados de referencia en geometría rectangular. |
| [Proyectos](resultados/historicos.csv) | 324 registros históricos. Período 0 anual, 1 a 12 mensual. Los tres JSON usados se conservan en resultados. |
| [Red](red07.js), [adaptador](adaptador.js), [propiedades](materiales.js), [panel](panel.js) | Implementación aislada, compatible con las estructuras V0.5. Se reutilizan funciones de [V0.6](../v06/red.cjs). |
| [Control de integración](integracion.test.cjs), [auditoría](verificar.py) y [navegadores](resultados/navegadores.csv) | Pruebas analíticas, numéricas, de archivos, importación y uso sin conexión. |

## Reproducción desde la raíz de la calculadora

Se usaron Python 3.11.0, Node.js 26.15.0 y EnergyPlus 25.1.0 accesibles desde la terminal. No se requieren paquetes de Python ni npm para repetir la campaña. Para las pruebas rápidas y la revisión de totales guardados, ejecutar en PowerShell las órdenes siguientes. La segunda regenera las tablas de síntesis e incumplimientos, por lo que se recomienda trabajar sobre una copia.

~~~powershell
node --test tests/*.test.cjs investigacion/v06/*.test.cjs investigacion/v07/*.test.cjs
python -B investigacion/v07/verificar.py
~~~

Para volver a ejecutar EnergyPlus, prever unos 4 GB libres. En una carpeta clima al mismo nivel que la carpeta calculadora, colocar una copia de cada EPW, directamente o dentro de subcarpetas. Se emplearon archivos TMYx 2007–2021.

- PRY_AS_Asuncion-Pettirossi.Intl.AP.862180_TMYx.2007-2021.epw
- PRY_IT_Encarnacion-Ayub.AP.862970_TMYx.2007-2021.epw
- PRY_BQ_Mariscal.Estigarribia-Argana.Intl.AP.860680_TMYx.2007-2021.epw

~~~powershell
python -B investigacion/v07/repetir.py
~~~

La orden prepara una copia temporal, usa las referencias conocidas de V0.6 y genera de nuevo los 59 ensayos de V0.7 y sus comparaciones. Puede indicarse otra raíz meteorológica con --clima. Para conservar los archivos auxiliares de la repetición, añadir --destino ../verificacion07 con un nombre de carpeta que aún no exista. Los archivos de trabajo quedan en ep07 bajo ese destino y los resúmenes en calculadora/investigacion/v07. La opción de destino evita reutilizar un directorio anterior.

La prueba completa local cotejó 29 tablas (9119 filas) y 28 series horarias descomprimidas por SHA-256. Se admitió una tolerancia absoluta de 10⁻⁷ o relativa de 10⁻⁸ en valores numéricos. Los tiempos y el consumo de memoria pueden variar entre equipos. Las 55 pruebas automáticas pasaron y se verificaron los tres proyectos sin conexión en Chrome y Edge. El informe describe los avisos de EnergyPlus, la primera copia incompleta y las limitaciones de comparación.

## Regeneración de los complementos

Estas órdenes escriben únicamente productos de V0.7. Se pueden ejecutar por separado en una copia. El primer ensayo usa las dos temperaturas superficiales horarias de EnergyPlus ya archivadas. El generador de la aplicación utiliza la copia portátil de V0.5 como fuente de solo lectura. Las series de cielo y la preparación de zonas se vuelven a crear mediante recursos.py durante la repetición completa.

~~~powershell
node investigacion/v07/bordes.cjs
node investigacion/v07/inventario.cjs
python -B investigacion/v07/revision.py
python -B investigacion/v07/publicar.py
node investigacion/v07/construir.cjs
~~~

La prueba opcional python -B investigacion/v07/navegadores.py requiere Playwright para Python y los canales locales de Chrome y Edge. Guarda imágenes de control en ../ep07 y tiempos de la máquina en resultados/navegadores.csv. La distribución V0.5, los datos del caso convencional y los proyectos originales se mantienen independientes de este trabajo.
