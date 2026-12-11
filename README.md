# Calculadora Energética Paraguay

**V0.2 experimental.** Evaluación energética de viviendas unifamiliares con comparación convencional, personalizada o de una estrategia individual. Incluye el caso publicado de Luque y una copia editable para practicar.

## Abrir y evaluar

1. Descargá y extraé el ZIP. Abrí **Calculadora.html** con Edge, Chrome o Firefox. En el ZIP de código, abrí **index.html** y mantené las carpetas de datos y código junto a él.
2. En **Datos del proyecto**, elegí **Nuevo proyecto** y completá superficies, ocupación y altura. Definí la comparación. La base automática toma la geometría y los servicios del proyecto con supuestos convencionales provisionales.
3. En **Envolvente y diseño pasivo**, cargá muros, cubiertas y aberturas con sus sistemas constructivos. En **Sistemas activos**, seleccioná equipos de biblioteca o ingresá datos propios.
4. Consultá **Resultados y comparativa** para revisar los consumos, los cambios entre escenarios y la memoria desplegable. En **Datos climáticos**, comprobá qué estación representa el sitio.
5. Usá **Exportar → Proyecto JSON** como respaldo y **Abrir → Importar JSON** para recuperarlo. **Guardar** usa el almacenamiento del navegador. **Resultados y memoria CSV** se importa en Excel como UTF‑8, separador coma y punto decimal.

La operación es local con JavaScript activado. Node.js, Python y EnergyPlus son herramientas de desarrollo y ensayo. [Manual de usuario imprimible](manual-usuario.html) · [Memoria metodológica](METODOLOGIA.md) · [Informe de validación](VALIDACION.md)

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
- `node --test tests/*.test.cjs` ejecuta los chequeos numéricos y de proyectos (Node.js 20+).
- `node scripts/generar-resultados.cjs` regenera la comparación, la sensibilidad, la irradiación y la memoria mensual.
- `node scripts/empaquetar.cjs Calculadora.html` genera un archivo portátil con los mismos datos y cálculos. La sección de ayuda y el [manual independiente](manual-usuario.html) se generan desde `src/ayuda.js`.
- `python scripts/procesar_epw.py archivo.epw --fuente URL --periodo PERIODO --salida rutas-clima --json clima.json` prepara un EPW horario. Importá el JSON en **Administración técnica → Importar clima JSON**. Si omitís `--salida`, el script actualiza los datos climáticos incorporados a la aplicación.
- La carpeta [EnergyPlus](casos/vivienda-urbana-luque/energyplus/README.md) contiene los archivos y comandos de comprobación independiente.
- [Diccionario](DICCIONARIO_DATOS.md) · [Factibilidad](FACTIBILIDAD.md) · [Fuentes](FUENTES.md) · [Cambios](CHANGELOG.md)
