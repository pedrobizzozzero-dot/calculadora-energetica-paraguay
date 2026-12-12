# Informe de validación

> Archivo interno de desarrollo. Para revisión externa se dispone del [índice de la edición 0.5](LEER-PRIMERO.html) y la [memoria metodológica e informe de validación](memoria-validacion.pdf). Se conservaron los resultados de Luque. El ejercicio de 80 m² y las diferencias de servicio se presentan por separado en los capítulos 10 y 11.

## V0.3, comparación y verificación

| Serie | Base (kWh/año) | Propuesta (kWh/año) | Ahorro |
|---|---:|---:|---:|
| Manual | 5.318 | 3.311 | 37,74 % |
| V0.2 y V0.3 en zona única | 3.908,61 | 3.016,71 | 22,82 % |
| V0.3, reconstrucción por ambientes | 3.787,91 | 2.982,49 | 21,26 % |

La prueba de regresión verifica igualdad exacta con el caso global. La reconstrucción experimental conserva la suma de envolvente exterior y distribuye áreas, particiones, cargas y horarios con hipótesis adicionales. Su área de piso es 45 m² en lugar de 50,42 m². Las zonas registraron 656,50 y 509,50 horas-zona fuera de consigna durante funcionamiento; las diferencias de consumo entre modalidades incluyen diferencias de operación y energía no entregada. Al pasar de cuatro a ocho pasos por hora el consumo base experimental cambió −5,33 kWh/año. Los tamaños de paso usan el mismo clima y horarios. [Resultados y límites](revision-tecnica/REVISION_V0.3.md) · [Resultados numéricos](revision-tecnica/RESULTADOS_V0.3.csv) · [Sensibilidades](revision-tecnica/SENSIBILIDAD_V0.3.csv)

La suite ejecuta 30 pruebas. Los casos nuevos verifican conservación de energía, solución estacionaria, límite térmico, áreas netas y asignaciones, horarios independientes y ambientes interiores, suelo y persistencia. En un banco de dos recintos adiabáticos salvo la partición compartida, EnergyPlus 25.1.0 se aparta menos de 0,02 % del cálculo manual y el de JavaScript para cada recinto. Queda pendiente contrastar el transitorio del caso Luque en modelos equivalentes y con mediciones. [Banco](casos/banco-dos-zonas/README.md)

## Regresión de V0.2

Línea base registrada antes de modificar la interfaz, en el commit `0c6cda5` de V0.1: **3908,609720576931 kWh/año** convencionales, **3016,71240308836 kWh/año** propuestos y **22,81878676177785 %** de ahorro. La suite V0.2 verifica igualdad exacta con las entradas originales y comprueba la base automática en otra geometría, el aislamiento de un único parámetro y la selección de transmitancias de biblioteca. Los informes numéricos y las comparaciones EnergyPlus siguientes corresponden al caso original. [Matriz priorizada para revisión](revision-tecnica/PRIORIDADES_V0.2.md)

## Comparación con el manual

| Indicador | Manual | Calculado | Calculado menos manual |
|---|---:|---:|---:|
| Convencional (kWh/año) | 5.318 | 3.908,61 | −1.409,39 (−26,50 %) |
| Propuesto (kWh/año) | 3.311 | 3.016,71 | −294,29 (−8,89 %) |
| Reducción (kWh/año) | 2.007 | 891,90 | −1.115,10 |
| Ahorro (%) | 37,74 | 22,82 | −14,92 puntos porcentuales |
| Intensidad convencional (kWh/m²·año) | 105,47 | 77,52 | −27,95 |
| Intensidad propuesta (kWh/m²·año) | 65,67 | 59,83 | −5,84 |

Los resultados se reproducen con `node scripts/generar-resultados.cjs`. La propuesta queda dentro del 15 % orientativo y la base queda fuera. El manual redondea el ahorro al 38 % en la tabla 4.7. Para la cifra sin redondear se calculó con los totales de la tabla 4.3, corroborados en capítulo 7. El área procede de la tabla 4.8.

| Uso anual (kWh) | Manual base | Modelo base | Manual propuesta | Modelo propuesta |
|---|---:|---:|---:|---:|
| Climatización | 983,68 | 1.361,96 | 847,51 | 864,36 |
| Iluminación | 748,98 | 275,94 | 374,49 | 289,08 |
| Equipamiento interior | 2.402,60 | 1.455,84 | 1.317,60 | 1.455,84 |
| ACS | 610,00 | 814,87 | 741,00 | 407,44 |
| Suma de los cuatro usos | 4.745,26 | 3.908,61 | 3.280,60 | 3.016,71 |

Las etiquetas de la figura 4.6 (pp. 194–195) se verificaron visualmente. Sus sumas difieren de los totales de la tabla 4.3 en 572,74 y 30,40 kWh/año. Se conservan ambos juegos de referencias. Los subtotales urbanos 1.988 y 1.716 kWh/año de la tabla 4.5 se sitúan en el análisis de estrategias y tienen otro alcance. La tabla 4.6 fija un contexto de medidas pasivas y activas. Sus filas no proporcionan una partición completa de los 5.318 y 3.311 kWh/año.

La electricidad es el energético de todos los usos reconstruidos. Tabla 4.4 indica inducción y alternativas de agua caliente para vivienda urbana; el esquema exacto de respaldo de ACS, la programación de equipos, el nivel lumínico y la inclusión de otros consumos están por confirmar con ARKÉ. Para este cotejo, se usan totales de energía final y desagregaciones solo como diagnósticos. La figura, por ejemplo, muestra aumento de ACS en la propuesta, mientras que el caso modelado usa apoyo solar por hipótesis y reduce electricidad. La propuesta también usa mayor cantidad de tubos interiores en la columna deseada, por lo que la potencia, los horarios efectivos y la eficacia deben aclararse. El equipamiento explica gran parte del faltante en la base. [Hipótesis](revision-tecnica/HIPOTESIS.md) · [Resultados y diferencias](revision-tecnica/RESULTADOS_CASO_MANUAL.csv)

La memoria contiene 12 meses por escenario, energía final, útil, fuentes, ganancias, transferencias, temperaturas medias y ACS. La referencia externa carece de una serie mensual verificable para el Modelo U. [Memoria mensual](revision-tecnica/MEMORIA_CALCULO_MENSUAL.csv)

## Comprobación cruzada con EnergyPlus

Se ejecutaron **cuatro** IDF en EnergyPlus 25.1.0, con paso de simulación de 15 minutos y el mismo EPW Pettirossi. Cada corrida terminó con 0 errores severos y 3 advertencias de modelado registradas. Se compararon frío y calor sensibles, iluminación y equipo, y se compuso energía final aplicando COP y la misma ACS del caso. Este total híbrido mide consistencia del balance de clima y los usos directos disponibles.

| Escenario | Frío útil JS / EnergyPlus (kWh/año) | Calor útil JS / EnergyPlus (kWh/año) | Total JS / híbrido EnergyPlus (kWh/año) |
|---|---:|---:|---:|
| Base | 3.449,95 / 1.245,46 | 389,50 / 394,84 | 3.908,61 / 3.123,08 |
| Propuesta | 2.896,12 / 1.174,31 | 215,56 / 258,28 | 3.016,71 / 2.550,30 |
| Propuesta con EPS de cubierta de 100 mm | 2.748,10 / 1.239,52 | 161,16 / 181,95 | 2.960,48 / 2.547,21 |
| Propuesta con SHGC 0,60 | 2.767,50 / 1.135,31 | 222,70 / 263,85 | 2.982,97 / 2.541,01 |

El frío útil de EnergyPlus queda 63,90 % por debajo en la base y 59,45 % en la propuesta. Los equipos y la iluminación coinciden por construcción del servicio. El vidrio de menor SHGC reduce frío en ambos motores. La cubierta con más aislamiento reduce frío en JavaScript y lo aumenta en EnergyPlus, mientras el calor útil disminuye en ambos. La comparación deja abierta la influencia de C y su acoplamiento al aire, distribución radiante, tratamiento de la cubierta, condición del suelo y control subhorario. La diferencia de frío requiere un experimento de equivalencia por componentes antes de retocar parámetros. [CSV mensual EnergyPlus](revision-tecnica/COMPROBACION_ENERGYPLUS.csv) · [Reproducibilidad](casos/vivienda-urbana-luque/energyplus/README.md)

## Sensibilidad univariable

Se corrieron 12 perturbaciones de la propuesta sin ajustar otros parámetros. Más COP baja la energía final de frío manteniendo la carga. Más tiempo activo eleva el consumo en 538,93 kWh/año. Más sombra reduce frío con un pequeño aumento de calefacción. La U de suelo menor elevó el total 22,18 kWh/año al reducir la disipación desde el interior en horas de refrigeración. Más aislamiento en techo cambia el acoplamiento exterior de forma distinta en los dos simuladores; esta divergencia se deja como observación mayor. [Sensibilidad](revision-tecnica/PRUEBAS_SENSIBILIDAD.csv)

## Estado de evidencia

- **Pruebas informáticas y analíticas.** Node.js 24 ejecutó 17 pruebas. Incluyen unidades, geometría, cálculo de capas, transferencia de calor, radiación, resolución exacta del paso, eficiencia y usos, almacenamiento, agregación, faltantes y exportaciones. Chromium en Cloud verificó siete vistas, edición de COP, guardado y recuperación, importación y descarga de JSON/CSV, móvil a 390 px y ejecución del HTML portátil con red deshabilitada. La apertura de un URL `file://` estuvo bloqueada por la política del Chromium Cloud, por lo que la prueba portátil cargó el HTML autónomo directamente en memoria. Windows queda pendiente de prueba en un equipo físico.
- **Comparación contra el manual.** Una reconstrucción independiente, con diferencias explicitadas y referencias conservadas.
- **Comparación con simulador externo.** Cuatro simulaciones efectivas, geometría equivalente simplificada, con dificultades de equivalencia detalladas en el caso.
- **Calibración.** No realizada. El residuo de resistencia determina U publicado del conjunto, sin ajuste de consumo.
- **Verificación normativa, validación con casos reservados y mediciones reales.** Pendientes. Se requieren entradas reproducibles, mediciones y revisión técnica humana.

[Pruebas automáticas](tests/motor.test.cjs) · [Limitaciones](revision-tecnica/LIMITACIONES.md)

## Revisión 0.3.1 de climatización por ambientes

Se ejecutaron 32 pruebas de Node y un recorrido Chromium de la aplicación servida y del HTML portátil sin conexión. Las pruebas térmicas cubren dormitorios con áreas, capacidades y horarios distintos. También cubren recintos de igual área con distintas orientaciones y ventanas, una partición con un recinto contiguo libre, dos equipos en un recinto y la entrega limitada por capacidad. El cierre energético y los totales mensuales y anuales se comprobaron con la reconstrucción de Luque. Una prueba agrupa dos recintos y verifica que área, capacidad y electricidad se cuenten una vez.

En Chromium se eligió una ficha desde Dormitorio 2, se comprobó su destino frente a Dormitorio 1, se asignaron 18.000 BTU/h, se modificaron días, se copió el equipo, se recargó el guardado y se inspeccionó el JSON exportado. Se comprobó el sistema compartido y la presentación de demanda ideal, energía entregada y horas. La regresión en zona única conserva los totales históricos de Luque. La potencia eléctrica de placa queda registrada por equipo. El consumo eléctrico se estima con la carga sensible entregada y la eficiencia ingresada.

## Contraste de particiones

[16 simulaciones anuales y sensibilidad en Luque](revision-tecnica/PARTICIONES.md). Se conservan los resultados previos. Se verificaron 34 pruebas y el cambio reversible de modalidad en Chrome.

## Ensayo de interfaz 0.4

[Informe de pruebas, resultados y limitaciones](revision-tecnica/INTERFAZ-04.md). Los valores del ejemplo son controles de regresión y no constituyen validación externa.
