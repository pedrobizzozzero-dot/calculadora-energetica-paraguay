# Calculadora energética para viviendas en Paraguay

**Edición experimental 0.5 · modelo de cálculo 0.3.1.** Evaluación de energía final anual, climatización sensible y estrategias residenciales. La referencia convencional es provisional. No existe calibración con consumos medidos ni reconocimiento normativo.

## Uso local

Descargar [la calculadora portátil](Calculadora-GBC.html) y abrirla en un navegador. El archivo contiene datos, tipografía, imágenes, documentación y programas. Funciona sin servidor ni conexión. Guardar el proyecto antes de cambiar de caso. También se puede abrir `index.html` conservando sus carpetas.

1. **Datos generales**. Seleccionar un proyecto nuevo o la vivienda de ejemplo. Confirmar ubicación, estación, ocupación y modalidad.
2. **Sistemas constructivos**. Establecer los componentes que se utilizarán al registrar elementos.
3. **Ambientes y envolvente**. Completar áreas y fachadas por orientación. Descontar las aberturas una sola vez. Verificar cubiertas y pisos.
4. **Sistemas activos**. Asignar equipos, turnos y consignas. Documentar ventilación, iluminación, aparatos y agua caliente.
5. **Resultados**. Comparar consumo y condiciones de servicio. Exportar el proyecto y la memoria de cálculo.

## Publicaciones

- [Índice y resumen ejecutivo](LEER-PRIMERO.html)
- [Manual de usuario](manual-usuario.html) · [PDF](manual-usuario.pdf)
- [Guía práctica de evaluación energética de viviendas](guia-aplicacion.html) · [PDF](guia-aplicacion.pdf)
- [Memoria metodológica e informe de validación](memoria-validacion.html) · [PDF](memoria-validacion.pdf)
- [Glosario](documentacion/glosario.html) · [Referencias bibliográficas](documentacion/referencias.html) · [Diccionario](DICCIONARIO_DATOS.md) · [Matriz de ecuaciones](documentacion/ecuaciones.csv)
- [Proyecto de 80 m²](casos/vivienda-80.json) · [Entradas y resultados](documentacion/datos) · [Registro de revisión](revision-tecnica/CONTROL-05.md)

La vivienda de 80 m² arroja 5352,60 y 3993,37 kWh/año. La reducción estimada del 25,39 % corresponde a niveles de servicio diferentes. Los casos históricos de Luque arrojan 3908,61 y 3016,71 kWh/año en zona única, y 3787,91 y 2982,49 kWh/año en la reconstrucción por ambientes. Los valores publicados de 5318 y 3311 kWh/año son referencias externas.

## Reproducción y mantenimiento

Desde la raíz de la copia de desarrollo, con Node.js 26 y Python 3.11, utilizar lo siguiente. Para capturas y PDF se necesitan Chrome, Playwright, PyMuPDF y Pillow. La segunda generación del archivo portátil incorpora las capturas nuevas.

    node --test tests/*.test.cjs
    node scripts/reproducir-05.cjs
    node scripts/revisar-multizona.cjs
    node scripts/ilustraciones.cjs
    node scripts/empaquetar.cjs Calculadora-GBC.html
    python scripts/probar-interfaz.py --capturas --solo-capturas
    node scripts/empaquetar.cjs Calculadora-GBC.html
    python scripts/imprimir-manual.py --vista
    python scripts/probar-interfaz.py
    python scripts/paquete-revision.py ../Revision-tecnica-05.zip

La creación del paquete requiere Git y el objeto de investigación `667ee326cc457dce3a0c4d95be71e2a4c547b945`. En una copia con historial limitado, obtener la rama `investigacion/motor-energyplus` antes de generarlo. Indicar otro nombre si el ZIP ya existe. La lectura del paquete y el cálculo no requieren Git. En una copia extraída se incluyen las fuentes necesarias para la reproducción energética. Las herramientas editoriales permanecen en la copia de desarrollo.

Para verificar la regresión, extraer la edición `f73e424` en otra carpeta y ejecutar `node scripts/comparar-edicion.cjs ruta-de-la-edicion-04` después de regenerar los datos. El control compara cada valor numérico anterior de los tres proyectos, sin redondear.

## Archivo de desarrollo

La guía anterior [Manual-Casa-80.pdf](Manual-Casa-80.pdf) corresponde exclusivamente a 0.4. Se conserva como antecedente. La fuente común de las tres publicaciones es `src/ayuda.js`. Los documentos históricos de ingeniería y mantenimiento permanecen separados de la edición para revisión externa.

[Metodología interna](METODOLOGIA.md) · [Contrastes históricos](VALIDACION.md) · [Estudio de particiones](revision-tecnica/PARTICIONES.md) · [Fuentes](FUENTES.md) · [Historial](CHANGELOG.md) · [Factibilidad](FACTIBILIDAD.md) · [Banco de dos zonas](casos/banco-dos-zonas/README.md) · [Modelos de Luque](casos/vivienda-urbana-luque/energyplus/README.md)

Para incorporar otro clima sin sustituir los datos de origen, utilizar `python scripts/procesar_epw.py archivo.epw --fuente URL --periodo PERIODO --salida rutas-clima --json clima.json`. La ubicación escrita no cambia automáticamente la estación.
