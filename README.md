# Calculadora Energética Paraguay

**V0.1 experimental.** Calculadora para comparar el consumo de dos escenarios de una vivienda unifamiliar urbana. Incluye una reconstrucción del Modelo U de Luque y los resultados externos del manual paraguayo para contrastarla.

## Abrir en Windows

1. Descargá el ZIP del proyecto y extraé todos los archivos en una carpeta.
2. Abrí **index.html** con Edge, Chrome o Firefox. Mantené las carpetas `src`, `data` y `casos` al lado del archivo. Si descargaste la versión portátil **Calculadora.html**, podés abrir ese archivo por sí solo.
3. El Modelo U aparece cargado. En **Datos del proyecto**, **Envolvente**, **Estrategias pasivas** y **Sistemas activos** podés editar los parámetros. Los indicadores se recalculan al confirmar un campo o cambiar de foco.
4. En **Administración técnica** podés editar materiales, sistemas, perfiles, equipos y clima o gestionar predeterminados. Los perfiles de operación están en **Datos del proyecto**. La biblioteca y el clima editados viajan con el proyecto.
5. Usá **Exportar → Proyecto JSON** para conservar un respaldo en disco y **Abrir → Importar JSON** para recuperarlo. **Guardar** usa el almacenamiento de ese navegador, que puede variar para archivos locales. **Resultados y memoria CSV** exporta los 24 registros mensuales y es compatible con la importación de texto en Excel (UTF‑8, separador coma, punto decimal).

La aplicación funciona con JavaScript activado y los datos incluidos. Node.js, Python y EnergyPlus se usan solo para desarrollo y comprobaciones. Para una vista local servida con Python, ejecutá `python -m http.server 3000` en la carpeta y abrí `http://localhost:3000/`.

## Datos y resultados

| Indicador del Modelo U | Manual | Calculadora |
|---|---:|---:|
| Consumo convencional (kWh/año) | 5.318 | 3.908,61 |
| Consumo propuesto (kWh/año) | 3.311 | 3.016,71 |
| Reducción (kWh/año) | 2.007 | 891,90 |
| Ahorro | 37,74 % | 22,82 % |

La diferencia relativa de la base es −26,50 % y la de la propuesta −8,89 %. La comparación del caso reconstruido y las corridas externas están en [VALIDACION.md](VALIDACION.md). El balance es sensible y horario, con masa agregada de una zona, datos Pettirossi TMYx 2007–2021 y resultados mensuales y anuales. Su uso actual es exploratorio. [Metodología](METODOLOGIA.md) · [Paquete para revisión](revision-tecnica/PAQUETE_REVISION.md)

## Mantener y volver a ejecutar

- `src/` contiene las unidades, la proyección solar, el motor, la persistencia y la interfaz. `data/` y `casos/` contienen las entradas y las referencias externas.
- `node --test tests/motor.test.cjs` ejecuta los chequeos numéricos y de proyectos (Node.js 20+).
- `node scripts/generar-resultados.cjs` regenera la comparación, la sensibilidad, la irradiación y la memoria mensual.
- `node scripts/empaquetar.cjs Calculadora.html` genera un archivo portátil con los mismos datos y cálculos.
- `python scripts/procesar_epw.py archivo.epw --fuente URL --periodo PERIODO --salida rutas-clima --json clima.json` prepara un EPW horario. Importá el JSON en **Administración técnica → Importar clima JSON**. Si omitís `--salida`, el script actualiza los datos climáticos incorporados a la aplicación.
- La carpeta [EnergyPlus](casos/vivienda-urbana-luque/energyplus/README.md) contiene los archivos y comandos de comprobación independiente.
- [Diccionario](DICCIONARIO_DATOS.md) · [Factibilidad](FACTIBILIDAD.md) · [Fuentes](FUENTES.md) · [Cambios](CHANGELOG.md)
