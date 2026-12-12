# Calculadora Energética Paraguay

**V0.3.1 experimental.** Evaluación de energía final de viviendas paraguayas. Incluye un balance sensible de zona única y una extensión por ambientes con intercambio entre zonas, horarios independientes y límite de capacidad.

## Abrir y evaluar

1. Extraé el ZIP y abrí **Calculadora.html** con Edge, Chrome o Firefox. En el ZIP de código, abrí **index.html** conservando las carpetas de datos y código.
2. En **Datos generales**, creá un proyecto, elegí Pettirossi, Encarnación, Mariscal Estigarribia o tu estación importada y seleccioná el modelo térmico.
3. En **Ambientes y envolvente**, registrá ambientes y vinculá muros, cubiertas y particiones. Asociá ventanas y puertas al muro exterior.
4. En **Ventilación y climatización**, indicá el caudal exterior y la infiltración. Asigná equipos, turnos y consignas en la tarjeta del ambiente correspondiente. Los ambientes comunicados pueden compartir una zona térmica. Cargá luz, aparatos, ventiladores interiores y agua caliente en **Otros consumos**.
5. En **Resultados y comparativa**, revisá energía, estrategias y, si corresponde, capacidad y horas en déficit. En **Casos de estudio**, abrí el Modelo U histórico o su reconstrucción experimental.
6. Guardá en el navegador o exportá un respaldo JSON. La exportación de memoria mensual y resultados por zona usa CSV UTF‑8.

La operación es local con JavaScript activado. [Manual imprimible](manual-usuario.html) · [Memoria metodológica](METODOLOGIA.md) · [Informe de validación](VALIDACION.md) · [Paquete de revisión V0.3](revision-tecnica/REVISION_V0.3.md)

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
