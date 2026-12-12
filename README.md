# Calculadora Energética Paraguay

**Interfaz 0.4 experimental · motor 0.3.1.** Evaluación de energía final de viviendas paraguayas. Incluye un balance sensible de zona única y una extensión por ambientes con intercambio entre zonas, horarios independientes y límite de capacidad.

## Abrir y evaluar

Abrí [Calculadora-GBC.html](Calculadora-GBC.html) localmente o index.html conservando las carpetas. No se necesita servidor ni internet. En una sesión nueva se muestra el caso de 80 m². Guardá el trabajo antes de cargar otro caso.

1. **Datos generales** · Elegí Cargar vivienda de ejemplo o Nuevo proyecto. Confirmá ubicación, estación, ocupación y modalidad.
2. **Sistemas constructivos** · Definí predeterminados para los elementos nuevos. En Biblioteca técnica se editan materiales y fichas.
3. **Ambientes y envolvente** · Registrá áreas útiles y grupos. Completá la matriz por orientación, primero muros y luego huecos. Revisá cubierta y piso.
4. **Sistemas activos** · Asigná equipos y turnos. Comprobá ventilación, iluminación, electrodomésticos y ACS.
5. **Resultados** · Compará energía final, demanda por zona y horas fuera de consigna. Exportá el proyecto JSON y la memoria CSV.

[Proyecto de 80 m²](casos/vivienda-80.json) · [Manual HTML](manual-usuario.html) · [PDF](Manual-Casa-80.pdf) · [Pruebas y límites](revision-tecnica/INTERFAZ-04.md) · [Memoria](METODOLOGIA.md) · [Validación](VALIDACION.md)

### Reproducir la edición

El navegador ejecuta solamente HTML, CSS y JS locales. La generación usa Node 20 o posterior. Las comprobaciones visuales opcionales necesitan Python, Playwright, Chrome y, para el PDF, PyMuPDF y Pillow. Ejecutá desde la raíz. Usá --capturas solo si querés regenerar las imágenes de la guía.

    node --test tests/*.test.cjs
    node scripts/ilustraciones.cjs
    node scripts/empaquetar.cjs Calculadora-GBC.html
    python scripts/probar-interfaz.py --capturas
    node scripts/empaquetar.cjs Calculadora-GBC.html
    python scripts/imprimir-manual.py

El segundo empaquetado incorpora las capturas nuevas. Para probar sin cambiar recursos, ejecutá python scripts/probar-interfaz.py sin argumentos. La guía se mantiene en src/ayuda.js y los gráficos en scripts/ilustraciones.cjs.

## Datos y resultados

| Indicador del Modelo U | Manual | Calculadora |
|---|---:|---:|
| Consumo convencional (kWh/año) | 5.318 | 3.908,61 |
| Consumo propuesto (kWh/año) | 3.311 | 3.016,71 |
| Reducción (kWh/año) | 2.007 | 891,90 |
| Ahorro | 37,74 % | 22,82 % |

La tabla corresponde al motor global y se reprodujo con igualdad exacta. La diferencia relativa de la base es −26,50 % y la de la propuesta −8,89 %. La comparación del caso reconstruido y las corridas externas están en [VALIDACION.md](VALIDACION.md). El balance es sensible y horario, con masa agregada de una zona, datos Pettirossi TMYx 2007–2021 y resultados mensuales y anuales. La reconstrucción por ambientes arroja 3.787,91 y 2.982,49 kWh/año (21,26 % de ahorro) y registra horas con demanda sensible no satisfecha. Su uso es exploratorio. [Metodología](METODOLOGIA.md) · [Paquete para revisión](revision-tecnica/PAQUETE_REVISION.md)

## Mantener y volver a ejecutar

- `src/` contiene las unidades, la proyección solar, el motor, la persistencia y la interfaz. `data/` y `casos/` contienen las entradas y las referencias externas.
- `node --test tests/*.test.cjs` ejecuta los chequeos numéricos y de proyectos (Node.js 20+).
- `node scripts/generar-resultados.cjs` regenera la comparación, la sensibilidad, la irradiación y la memoria mensual.
- `node scripts/empaquetar.cjs Calculadora.html` genera un archivo portátil con los mismos datos y cálculos. La sección de ayuda y el [manual independiente](manual-usuario.html) se generan desde `src/ayuda.js`.
- `python scripts/procesar_epw.py archivo.epw --fuente URL --periodo PERIODO --salida rutas-clima --json clima.json` prepara un EPW horario. Importá el JSON en **Administración técnica → Importar clima JSON**. Si omitís `--salida`, el script actualiza los datos climáticos incorporados a la aplicación. Elegí `--estacion pettirossi|encarnacion|mariscal` según el archivo que estés regenerando.
- `node scripts/revisar-multizona.cjs` regenera la comparación, las diez sensibilidades y el contraste de tamaños de paso de V0.3.
- El [banco de dos zonas](casos/banco-dos-zonas/README.md) describe la corrida estacionaria en EnergyPlus y cómo reproducirla.
- La carpeta [EnergyPlus](casos/vivienda-urbana-luque/energyplus/README.md) contiene los archivos y comandos de comprobación independiente.
- [Diccionario](DICCIONARIO_DATOS.md) · [Factibilidad](FACTIBILIDAD.md) · [Fuentes](FUENTES.md) · [Cambios](CHANGELOG.md)

## Particiones experimentales

En Datos generales → Por ambientes, elegí Estándar o Avanzada. [Ensayos, límites y reproducción](revision-tecnica/PARTICIONES.md).
