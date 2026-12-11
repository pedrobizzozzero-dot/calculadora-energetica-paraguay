# Banco de investigación térmica · Calculadora Energética Paraguay

El banco compara el balance sensible de la V0.3 con EnergyPlus 25.1 y un prototipo JavaScript independiente de dos nodos. El [informe](INFORME.md) contiene los resultados y la decisión técnica. El motor y los casos de producción se usan como referencia.

## Reproducción

Se requieren Python 3.9 o posterior, Node.js, EnergyPlus 25.1 y el EPW original de Asunción–Pettirossi OMM 862180, TMYx 2007–2021. El archivo original se obtiene del proveedor. Su SHA-256 figura en `resultados/manifiesto.json`. [Climate.OneBuilding](https://climate.onebuilding.org/WMO_Region_3_South_America/PRY_Paraguay/index.html)

Desde la raíz de esta rama:

```bash
node --test tests/*.test.cjs investigacion/motor-energyplus/controles.test.cjs
python investigacion/motor-energyplus/ejecutar.py \
  --energyplus /ruta/a/energyplus \
  --epw /ruta/a/pettirossi.epw \
  --trabajo /ruta/a/corridas \
  --salida /ruta/a/resultados \
  --procesos 4
```

`experimentos.py` genera la matriz, los climas de laboratorio y los IDF. `calcular.cjs` llama las primitivas V0.3 y calcula la alternativa. `dos-nodos.js` también puede cargarse con `<script src="dos-nodos.js"></script>` como `BancoDosNodos`, sin paquetes ni red. `ejecutar.py` ejecuta todos los IDF, valida el estado de EnergyPlus, lee sus resultados SQLite y alinea 8.760 o 336 horas por caso. Comprueba siete pruebas en régimen con un umbral de 0,5 % o 0,02 kWh, el mayor, y dos controles anuales prescritos con tolerancia conjunta de 0,10 kWh. Comprueba la igualdad horaria de la disponibilidad y de la consigna de frío. El caso histórico verifica cada mes contra `Motor.comparar` antes de producir la comparación.

## Datos de salida

| Archivo | Contenido |
|---|---|
| `resultados/manifiesto.json` | Versión, parámetros, archivos climáticos e IDF identificados por SHA-256, avisos y totales históricos |
| `resultados/resumen.csv` | Resultados anuales y ventanas de 14 y 7 días de laboratorio |
| `resultados/mensual.csv` | Sumas y errores por cada mes simulado. Para el laboratorio, el primer mes cubre 14 días |
| `horario.csv.gz` | Serie completa en el ZIP de resultados. `hora_fin` va de 1 a 24. Columnas `js_` y `ep_` identifican el motor, `js_rc_` el modelo con sensor de aire, `js_rad_` el R-C con carga radiante histórica y `js_sensor_frio` el contrafactual de sensor ponderado |

`frio` y `calor` horarios son kWh sensibles positivos. Los flujos en W se orientan hacia el aire en la comparación. `ep_ir_techo` es radiación de onda larga neta exterior, positiva hacia la superficie. `techo_ep_ir_cielo_aprox_kWh` multiplica las medias horarias de película radiativa y salto térmico por área. Las columnas vacías corresponden a variables que ese ensayo no genera. En archivos CSV el separador es coma y el decimal es punto. Para comparar con el indicador histórico global de la aplicación hay que aplicar el factor 39/45 a las cargas sensibles de ambos motores.

Para regenerar la figura se puede ejecutar `python investigacion/motor-energyplus/graficar.py` con Matplotlib.
