# Consolidación del modelo térmico para viviendas en Paraguay

**Informe de investigación para revisión independiente · V0.7 experimental · 13 de diciembre de 2026**

## 1. Dictamen de incorporación

Recomiendo mantener C2 en la sección técnica experimental y conservar V0.5 como cálculo distribuido. La incorporación definitiva sigue pendiente. C2 reproduce mucho mejor el cambio de orientación de una ventana y mejora las estimaciones de consumo de las viviendas ensayadas. Todavía falla el signo del ahorro térmico de algunos techos livianos y subestima el tiempo fuera de consigna cuando falta potencia.

La pregunta de diseño es si se puede estimar el consumo anual y el ahorro de viviendas sencillas sin pedir al proyectista todas las capas ni todas las particiones. Se ensayó una red de baja complejidad con capacidad por material, control horario por zona y contactos opcionales. El contraste mide diferencias frente a EnergyPlus 25.1.0. Sin registros de campo, estos resultados no establecen precisión frente a la factura real, cumplimiento normativo ni aptitud para dimensionar equipos.

**Acceso al prototipo**

Abrir Calculadora-experimental-V07.html, entrar en Configuración, elegir el proyecto abierto o un caso incluido, seleccionar la variante y pulsar Comparar motores. La vista presenta los dos escenarios, los consumos mensuales, las diferencias y un CSV propio. La pestaña habitual de resultados y la exportación general conservan V0.5. El guardado del prototipo usa una clave separada. Para trabajar con un proyecto anterior se puede importar su JSON desde Abrir. La comparación se hace en copias y no cambia las entradas guardadas.

## 2. Diseño de la investigación

Se partió del commit a755702 de investigacion/modelo-termico-v06. El protocolo y la matriz se registraron en 3bcd5cb antes de desarrollar las variantes. El código de contraste se congeló en af5c9c7 antes de simular la nueva reserva. El desarrollo está separado en investigacion/consolidacion-termica-v07. La decisión previa de ensayar C2 en la interfaz se basó en el tratamiento físico del intercambio radiante y en las 21 viviendas ya conocidas. Sus errores medios absolutos de electricidad de climatización fueron 3,39 % con C0, 1,73 % con C1 y 1,35 % con C2.

Se realizaron 59 simulaciones nuevas de EnergyPlus. De ellas, 36 fueron de diagnóstico y 18 de reserva. Se añadieron dos controles de paso temporal, dos estados de Luque en geometría común y un control que mueve solo la ventana al oeste. También se reutilizaron las referencias físicas de 40 casos V0.6 para medir regresiones. Estos últimos incluyen 36 simulaciones anuales y cuatro controles semanales. Los tres ensayos estacionarios sin masa permanecen como evidencia previa.

Se utilizaron tres años meteorológicos típicos TMYx 2007–2021 de [Climate.OneBuilding](https://climate.onebuilding.org/WMO_Region_3_South_America/PRY_Paraguay/index.html), con las estaciones Pettirossi, Encarnación y Mariscal Estigarribia. Se conserva el eje UTC−4 de los archivos. La aplicación carga el infrarrojo horario por identidad del EPW de cada estación. Se mantuvieron las consignas y rendimientos de los proyectos. Para la matriz se usa 25 °C en refrigeración y 18 °C en calefacción salvo cambios declarados de la segunda zona. Los COP son 3,2 y 3. El alcance energético del banco incluye climatización sensible, luz y aparatos. El del proyecto incorpora además los usos originalmente especificados, incluida el agua caliente.

### Modelos contrastados

| Modelo | Formulación | Para qué se utiliza |
|---|---|---|
| V0.5 | Un nodo de capacidad efectiva por zona | Referencia de la aplicación, con sus turnos, cargas y eficiencias originales |
| C0 | Capacidad central por capa, dos centros para capas pesadas de más de 8 cm, temperatura del aire separada y balance exterior | Reproducción de C de V0.6. Los contactos se añaden solo si están especificados |
| C1 | Refinamiento según profundidad térmica diaria, clima interpolado, cielo anisótropo y separación óptica de la ganancia solar | Identificación del efecto conjunto de cambios físicos |
| C2 | C1 con posición solar subhoraria, recomposición de la horizontal y linealización del intercambio interior de onda larga | Variante preseleccionada para el panel experimental |

Los cambios individuales Malla, Tiempo, Cielo y Reparto se aplican a C0 por separado. SolarSub e Interior se aplican a C1. No se multiplicó la demanda final por un coeficiente empírico. La malla mantiene la suma de capacidades y resistencias de cada elemento. La temperatura de suelo del banco se fijó en 23 °C. Se usó diciembre como precalentamiento en los modelos simplificados. La preparación y las interpolaciones de EnergyPlus son propias del simulador. En ambos lados del banco los valores de convección opaca son 20 W/(m²·K) al exterior y 3 W/(m²·K) al interior. No se activó lluvia en los nuevos contrastes. C2 conserva el balance seco de cubierta y la opción húmeda previa en el ensayo histórico correspondiente.

### Criterios anteriores a los resultados

Las bandas son objetivos de investigación adoptados en V0.6. No constituyen tolerancias normativas. Se compara cada resultado con su referencia y se exige el conjunto aplicable, sin compensar fallos con un promedio favorable.

| Indicador | Regla |
|---|---|
| Conservación y estabilidad | Residuo integrado absoluto ≤ 0,01 % de la carga o 0,001 kWh, el mayor. Al duplicar la resolución, variación de climatización ≤ 2 % o 10 kWh |
| Electricidad de climatización | Error por caso ≤ 15 % o 10 kWh. Media porcentual absoluta ≤ 10 % para referencias desde 10 kWh |
| Energía final, temperatura libre y perfil | Error final ≤ 10 % o 10 kWh. Error absoluto horario medio libre ≤ 1,5 K. Desviaciones mensuales absolutas de frío sumadas ≤ 15 % o 10 kWh |
| Arranque y onda larga | Ventana de dos horas, diferencia ≤ 10 puntos porcentuales. Frío semanal nocturno dentro de 15 % o 0,2 kWh. IR de cubierta dentro de 20 % o 10 kWh |
| Ahorro | Error ≤ 3 puntos porcentuales por par, sesgo medio en valor absoluto menor que 1 punto y error absoluto de ahorro ≤ 20 % o 10 kWh |
| Respuesta a medidas | Signo correcto si el cambio supera el 2 % del inicial. Para aislamiento se exige además el signo del frío por encima de 1 kWh/año o 0,1 kWh/semana. Error de magnitud ≤ 30 % de la variación o 1 % del inicial. Orden de las medidas registradas con Spearman ≥ 0,8 |

## 3. Cubierta liviana y cambio de signo

D2 es una vivienda de dos zonas de 30 m². Solo se enfría o calienta el dormitorio de 21 a 07. El muro está formado por tablero, lana y yeso. La cubierta tiene tablero exterior de 15 mm, EPS y placa de yeso de 12 mm. El cambio ensayado aumenta únicamente el EPS de 50 a 100 mm. La masa añadida por el EPS también está representada. Un cambio de frío positivo indica mayor necesidad de refrigeración.

| Método o cambio aislado | Δ frío D2, kWh térmicos/año |
|---|---:|
| EnergyPlus, funciones de transferencia, 4 intervalos/h | −6,36 |
| EnergyPlus, funciones de transferencia, 20 intervalos/h | −2,84 |
| EnergyPlus, diferencias finitas, 20 intervalos/h | −2,05 |
| C0, 4 intervalos/h | +10,44 |
| C0 con malla más fina | +8,03 |
| C0 con interpolación temporal de clima | +8,27 |
| C0 con cielo anisótropo | +9,58 |
| C0 con reparto de ganancias | +9,70 |
| C1 | +4,32 |
| C1 con Sol subhorario y horizontal recompuesta | +6,26 |
| C1 con intercambio radiante interior revisado | −1,42 |
| C2 a 4, 8 y 20 intervalos/h | +0,58 / +0,11 / −0,18 |

**Interpretación**

Refinar la malla por sí solo no resuelve la inversión. El cambio individual de mayor efecto entre los ensayados sobre C1 es el intercambio radiante interior. La influencia de la resolución también es apreciable. Con métodos de conducción distintos, EnergyPlus mantiene el signo a igual paso. En C2 el cambio de signo al refinar el tiempo ocurre muy cerca de cero. No es una solución robusta ni autoriza elegir una resolución por el signo que arroja. La comparación mantiene las mismas propiedades nominales entre motores. Persisten diferencias de interpolación, distribución solar, resistencias operativas y control. No se puede identificar una causa física única.

### Conducción con temperaturas superficiales impuestas

Para separar la conducción de las condiciones de borde, se impusieron en ambas caras de la cubierta del dormitorio las temperaturas horarias de EP. Se interpolaron linealmente entre centros de horas con cuatro pasos implícitos y se repitió diciembre para inicializar la red. La integral de flujo hacia el ambiente durante las 8760 horas fue −25,52 y −15,25 kWh en EP para 50 y 100 mm, respectivamente. Se obtuvieron −25,39 y −15,14 kWh en la red. El error del cambio entre espesores fue −0,016 kWh. La malla original, la refinada y una tercera con el doble de centros conservaron las integrales a dos decimales.

La coincidencia de la integral no garantiza la coincidencia de la hora de descarga. El error absoluto medio horario del flujo en la malla refinada fue 7,60 y 6,40 W, y el de almacenamiento 34,25 y 34,42 W. El ensayo, archivado en resultados/bordes.csv, usa medias horarias e incluye condiciones impuestas también en horas libres. Reduce la plausibilidad de un error en la resistencia estática como explicación principal. La distribución horaria, el intercambio superficial y el control siguen requiriendo comprobación conjunta.

### Balance del dormitorio durante el servicio nocturno

Los flujos siguientes son integrales en kWh térmicos en las horas habilitadas de todo el año. La conducción positiva entra al ambiente. El almacenamiento negativo indica descarga. Las temperaturas de la última columna son medias anuales de las dos caras.

| Modelo y EPS | Solar absorbida | Onda larga | Convección | Almacenamiento | Conducción interior | Exterior / interior, °C |
|---|---:|---:|---:|---:|---:|---:|
| EP 50 | 471,9 | −4280,2 | 3360,2 | −184,9 | −263,3 | 25,82 / 25,95 |
| EP 100 | 471,9 | −4248,3 | 3489,6 | −193,3 | −93,4 | 25,81 / 25,97 |
| C2 50 | 324,7 | −4265,2 | 3455,6 | −237,0 | −247,8 | 25,84 / 26,00 |
| C2 100 | 324,7 | −4234,4 | 3580,7 | −248,2 | −80,8 | 25,84 / 26,01 |

La ventana de uso incluye la primera luz de la mañana. La diferencia de solar absorbida se concentra en parte en esas horas. En C2, la descarga del tablero, EPS y yeso es de 97,9, 14,1 y 125,0 kWh con 50 mm, y de 97,3, 28,9 y 122,1 kWh con 100 mm. EnergyPlus informa aquí la acumulación conjunta del cerramiento. Durante el período libre la transmisión hacia el ambiente con 50 y 100 mm pasa de 237,7 a 78,2 kWh en EP y de 218,0 a 63,8 kWh en C2. El aislamiento reduce tanto la entrada diurna como la salida nocturna. El resultado anual es pequeño frente a esos dos términos.

![Efecto mensual del aislamiento](D2.svg)

C2 reduce el frío en enero en 8,59 kWh frente a 9,90 en EP, y en diciembre en 6,35 frente a 7,83. Entre abril y septiembre ambos calculan incrementos. El saldo queda en lados distintos de cero. La calefacción se reduce en ambos motores. El ahorro eléctrico de D2 es 6,45 kWh en EP y 4,66 en C2.

Al sustituir el tablero exterior por chapa, ML conserva el problema con −3,88 kWh de frío en EP frente a +3,86 en C2. Con la losa de hormigón y EPS por fuera del hormigón se obtienen −78,28 y −77,85. Con el EPS por dentro, −62,76 y −61,11. La inversión se manifiesta en las dos variantes livianas examinadas en este horario. No procede generalizarla a todas las cubiertas metálicas.

## 4. Ventanas, orientación y ganancias solares

Se repitió el contraste original con 3 m² de vidrio, pasando del norte al oeste sin rotar la planta. El incremento anual de frío fue 155,72 kWh en EP, 107,23 en C0, 155,68 en C1 y 154,03 en C2. La penalización de energía final de 55,52 kWh en EP se compara con 55,49 en C2. La diferencia de frío de C2 baja a 1,69 kWh frente a los 48,49 de C0. Este control se guarda por separado en la carpeta fijo.

Como ensayo diferente, se giró el recinto completo de 20 m² cada 45 grados, manteniendo hueco, posición relativa y materiales. El giro de todo el recinto también rota las paredes opacas y por ello su efecto difiere del ensayo anterior.

| Orientación del hueco | EP, frío anual kWh | C2, frío anual kWh |
|---|---:|---:|
| Norte | 1687,75 | 1666,68 |
| Noreste | 1760,00 | 1733,77 |
| Este | 1758,91 | 1729,35 |
| Sureste | 1688,18 | 1655,05 |
| Sur | 1577,61 | 1542,83 |
| Suroeste | 1751,48 | 1721,34 |
| Oeste | 1869,29 | 1843,84 |
| Noroeste | 1845,07 | 1825,10 |

| Incidencia sobre 3 m² | Directa, kWh | Difusa, kWh | Ángulo medio | Transmitida, kWh | τ efectiva | g efectivo aproximado | Absorción del piso, kWh |
|---|---:|---:|---:|---:|---:|---:|---:|
| EP norte | 1733,5 | 1469,8 | 59,1° | 1506,8 | 0,470 | 0,542 | 663,2 |
| C2 norte | 1741,4 | 1315,6 | 58,9° | 1574,6 | 0,515 | 0,579 | 1000,1 |
| EP oeste | 1690,1 | 1534,7 | 43,6° | 1627,3 | 0,505 | 0,576 | 728,6 |
| C2 oeste | 1695,0 | 1373,7 | 43,4° | 1649,2 | 0,537 | 0,605 | 1049,4 |

La dirección del haz resulta próxima, mientras la difusa se subestima y la fracción de transmisión se sobreestima. La asignación del haz al piso concentra más ganancia allí que en EP. El acuerdo en el cambio de consumo puede contener compensaciones. El g efectivo de EP se aproxima a partir de transmisión y absorción, con resistencias convencionales. Su definición queda en el diccionario.

En oeste, al aumentar el hueco de 3 a 4,5 m², el frío anual llega a 2050,88 kWh en EP y 2043,60 en C2. Al bajar g de 0,65 a 0,40 llega a 1702,00 y 1667,03. Con multiplicador 0,55 de protección equivalente resulta 1674,23 y 1637,52. La protección es una reducción uniforme de ganancia. No demuestra que se calculen correctamente aleros de dimensiones específicas.

En la matriz anterior el aumento de WWR norte al 35 % sigue excediendo la banda de ahorro absoluto. La penalización de C2 es de 50,88 kWh frente a 40,46. El error de 10,42 kWh supera el límite de 10 kWh. El resultado se conserva entre los incumplimientos.

## 5. Capacidad instalada y condiciones de servicio

La referencia ideal y los tres equipos limitados comparten el recinto V0, clima, turnos y consignas. El ideal se calcula en una trayectoria completa con capacidad ilimitada. La potencia se limita en cada paso en las demás trayectorias. La diferencia entre los totales no equivale directamente a carga no atendida porque después de un arranque cambia el almacenamiento.

| Caso y motor | Frío entregado, kWh | Electricidad de climatización, kWh | Horas fuera | Inicio / resto, h | Desviación, K·h | Recuperación media, h |
|---|---:|---:|---:|---:|---:|---:|
| Ideal EP | 1687,75 | 570,83 | 0 | 0 / 0 | 3,50 | 1,00 |
| Ideal C2 | 1666,68 | 565,02 | 0 | 0 / 0 | 0,00 | 1,00 |
| 750 W EP | 1113,86 | 389,10 | 1465 | 420 / 1045 | 3050,56 | 3,18 |
| 750 W C2 | 1246,34 | 431,06 | 1179 | 391 / 788 | 2265,58 | 3,10 |
| 1500 W EP | 1532,43 | 522,28 | 523 | 316 / 207 | 825,56 | 2,40 |
| 1500 W C2 | 1611,04 | 547,63 | 274 | 199 / 75 | 313,60 | 1,75 |
| 2250 W EP | 1629,47 | 552,62 | 229 | 221 / 8 | 279,39 | 1,63 |
| 2250 W C2 | 1661,58 | 563,43 | 58 | 58 / 0 | 29,27 | 1,16 |

El umbral de tiempo fuera es 0,1 K sobre la banda. La integral de desviación suma todas las diferencias positivas, incluidas las menores que la tolerancia. Por eso son posibles algunos K·h con cero horas fuera. El arranque, las dos primeras horas de cada turno, forma parte de las cifras globales. Se trabaja con temperaturas medias horarias. Recuperar en la primera muestra aparece como 1 h y no permite distinguir los primeros minutos. Se informa el promedio entre las recuperaciones observadas. A 750 W, de los turnos completos no recuperan 80 en EP y 46 en C2. Al final del año queda otro turno abierto en cada caso.

**Implicación**

A 1500 W, C2 obtiene casi 250 horas fuera de consigna menos que EP. También subestima la desviación después del arranque. La diferencia de energía eléctrica puede cumplir su banda mientras el servicio prestado es distinto. Se debe contrastar la temperatura subhoraria y el tratamiento de cargas ideales y límites del sistema antes de emplear el resultado para evaluar suficiencia. Menor uso por restricción de potencia no equivale a eficiencia.

## 6. Viviendas reservadas

Se definieron seis viviendas con dos ambientes de igual área, tres estados por vivienda y estaciones distintas. Cada cambio se compara con su propio inicial. El primero aumenta el EPS de 50 a 100 mm y el segundo reduce la absortancia de cubierta de 0,55 a 0,25. Los 18 escenarios están relacionados dentro de su familia. No constituyen una muestra probabilística de todo el país.

| Familia | Estación | Área útil | Construcción y servicio | WWR de la fachada | Error C2 inicial en climatización |
|---|---|---:|---|---:|---:|
| H1 | Pettirossi | 48 m² | Teja y tejuelón, parcial | 14 % | −2,90 % |
| H2 | Encarnación | 98 m² | Dos niveles, losa, turnos y consignas distintos | 32 % | +1,27 % |
| H3 | Mariscal Estigarribia | 96 m² | Chapa, climatización continua | 22 % | +3,87 % |
| H4 | Pettirossi | 84 m² | Losa con aislante interior, horarios mixtos y mezcla | 27 % | +0,88 % |
| H5 | Encarnación | 70 m² | Chapa y contacto interior, parcial | 36 % | +2,16 % |
| H6 | Mariscal Estigarribia | 112 m² | Teja y tejuelón, planta girada, turnos mixtos | 18 % | −1,18 % |

| Indicador en reserva | C0 | C1 | C2 |
|---|---:|---:|---:|
| Error medio absoluto de climatización | 4,23 % | 2,02 % | 2,19 % |
| Error absoluto medio del ahorro, puntos | 0,062 | 0,058 | 0,034 |
| Consumo de climatización y energía final | 18/18 | 18/18 | 18/18 |
| Perfil mensual de frío | 18/18 | 18/18 | 18/18 |
| Arranque intermitente | 15/15 | 15/15 | 15/15 |
| Temperatura de zonas libres | 6/6 | 6/6 | 6/6 |
| Ahorro porcentual y en kWh | 12/12 | 12/12 | 12/12 |
| Magnitud del cambio de frío | 11/12 | 12/12 | 12/12 |
| Mediana por escenario en Node local | 610 ms | 617 ms | 640 ms |

C1 ofrece la menor diferencia eléctrica media en reserva. C2 ofrece menor error de ahorro y un sesgo de −0,013 puntos. Se conserva la preselección experimental sin declarar superioridad universal. Por ejemplo, en H5 el incremento de aislamiento **aumenta** la electricidad de climatización en 8,63 kWh según EP y 11,14 en C2. El signo coincide aunque sea desfavorable a la medida.

En la matriz anterior, C2 cumplió los 36 límites de consumo anual y de perfil mensual, los 31 de arranque y las ocho pruebas de temperatura libre. El orden de las siete medidas del patrón conservó un coeficiente de Spearman de 0,964. Fallaron el signo de aislamiento de D2 y el ahorro absoluto de la variante norte de mayor vidrio. Los criterios originales exigen considerar también esos resultados.

## 7. Particiones y simplificación para el usuario

Se evaluaron dos viviendas de 72 m². AP combina una zona nocturna y otra libre. AM combina los turnos de 21 a 07 y 12 a 20, con refrigeración a 25 y 26 °C. Los tres estados de contacto son adiabático, tabique de 16,8 m² con resistencia sólida de 0,25 m²·K/W y el mismo tabique con mezcla bidireccional de 25 L/s. Se contrastó el aumento de aislamiento de techo en cada estado.

| Operación y contacto | EP, electricidad de climatización | EP, ahorro absoluto | EP, ahorro | C2, cambio de ahorro al omitir contacto |
|---|---:|---:|---:|---:|
| AP estándar | 674,61 kWh | 35,92 kWh | 1,250 % | — |
| AP tabique | 741,06 kWh | 37,55 kWh | 1,277 % | −0,044 puntos |
| AP tabique y mezcla | 803,64 kWh | 40,01 kWh | 1,333 % | −0,093 puntos |
| AM estándar | 1270,34 kWh | 69,63 kWh | 2,007 % | — |
| AM tabique | 1316,59 kWh | 73,90 kWh | 2,102 % | −0,111 puntos |
| AM tabique y mezcla | 1362,50 kWh | 77,93 kWh | 2,188 % | −0,194 puntos |

En AP, omitir el tabique con mezcla reduce la estimación de electricidad de climatización en 16,06 % en EP y 16,94 % en C2. En AM la diferencia de EP es 6,76 %. El mayor cambio en el ahorro de EP es 0,181 puntos o 8,30 kWh. Los cuatro contrastes de omisión satisfacen las dos tolerancias de ahorro por par en EP y C2. En AP con mezcla no se satisface el límite de electricidad por caso.

**Recomendación operativa**

Conservar las particiones como opcionales para el análisis inicial del ahorro. Cuando se acondicione solo parte de la casa y haya puertas abiertas o intercambios apreciables, conviene comparar ambas modalidades y advertir que puede subestimarse el consumo. La evidencia cubre una medida de aislamiento en dos combinaciones de uso. No se ha establecido equivalencia general para puertas abiertas, ocupación muy desigual o entrepisos de gran masa. Los contactos actuales son resistivos y el aire transporta solo calor sensible.

## 8. Transferencia a proyectos V0.5

Las copias conservan los registros de ambientes, áreas netas, fachadas, aberturas, puertas, inclinación de techos, pisos, puentes térmicos, horarios, equipos, límites y rendimientos. Los equipos simultáneos conservan la ponderación por capacidad de V0.5. Se reutiliza la preparación de zonas y la comparación automática base/propuesta. Los consumos no climáticos, incluida la energía de ACS, se conservan por mes. El cálculo nuevo añade supuestos identificados de material sin solicitar que el usuario reconstruya el proyecto.

| Proyecto | Base V0.5 / C2, kWh | Propuesta V0.5 / C2, kWh | Ahorro V0.5 / C2, kWh | Ahorro V0.5 / C2 | Diferencia |
|---|---:|---:|---:|---:|---:|
| Didáctica 80 m² | 5352,60 / 4498,40 | 3993,37 / 3429,81 | 1359,22 / 1068,59 | 25,39 % / 23,75 % | −1,64 puntos |
| Luque, zona única | 3908,61 / 3693,05 | 3016,71 / 2859,29 | 891,90 / 833,76 | 22,82 % / 22,58 % | −0,24 puntos |
| Luque por ambientes | 3787,91 / 3542,85 | 2982,49 / 2794,59 | 805,41 / 748,25 | 21,26 % / 21,12 % | −0,14 puntos |

La vivienda didáctica propuesta cambia de 6495,00 a 4578,05 kWh de frío y de 132,65 a 20,76 de calefacción. En el modelo de ambientes de Luque la propuesta cambia de 2885,39 a 2288,77 de frío y de 103,11 a 23,28 de calor. El cambio en nivel de consumo puede ser mucho mayor que la diferencia en porcentaje de ahorro. La salida de cero horas fuera de consigna de C2 en estos proyectos no acredita capacidad suficiente. En la versión histórica de zona única se aplica potencia ideal y se conserva el prorrateo 39/45. El anexo incluye las comparaciones completas.

Se generaron dos nuevas referencias de Luque sobre una planta rectangular equivalente de piso 50,42 m². Para este contraste únicamente se ajustaron las dos áreas cortas al rectángulo, se sustituyeron los faldones por un techo horizontal de la misma planta en ambos cálculos, se mantuvo el volumen útil y se utilizaron las mismas capas equivalentes. La parte no climática es común y el frío y calor de EP se prorratean como en el proyecto. Se obtuvieron 3671,30 y 2849,81 kWh finales en EP, y 3681,02 y 2853,44 en C2. El ahorro fue 22,38 % y 22,48 %, respectivamente. Son controles de la geometría equivalente. No reemplazan el cálculo histórico de los faldones. Las áreas por orientación de los dos proyectos multizona no fijan por sí solas un conjunto único de superficies tridimensionales, contactos y sombras. No se inventaron planos para atribuirles una referencia exacta.

## 9. Verificaciones, límites y siguiente decisión

Pasaron las 38 pruebas de V0.5, las diez de V0.6 y siete pruebas nuevas. Estas últimas comprueban resistencia, óptica, solución analítica de intercambio entre dos capacidades, capacidad limitada, equilibrio y enfriamiento de suelo, modos de contacto, reapertura de proyectos, consumos ajenos al clima y control del archivo de cielo. Para dos nodos de igual capacidad C conectados por H sin fuentes, el salto tras un paso implícito se divide por 1 + 2 H Δt/C y el promedio se conserva. Se verifican ambos invariantes.

En las 283 ejecuciones numéricas registradas el mayor residuo por intervalo fue 1,26 × 10⁻⁹ W. En el patrón, pasar de cuatro a ocho intervalos por hora cambió la electricidad de C0, C1 y C2 en 0,38 %, 0,63 % y 0,63 %. Una diferencia pequeña de electricidad anual puede ser mayor que el propio efecto de una medida marginal.

Las 59 simulaciones de EnergyPlus terminaron sin errores severos. Hubo dos avisos por el paso de tiempo en FD y tres en cada estado de Luque, por temperatura de suelo, volumen útil distinto del geométrico y baja actividad metabólica durante el sueño. Los archivos ERR se conservan íntegros.

Se probaron sin conexión Chrome 158 y Edge 159 en Windows con los tres casos y sus CSV. Las comparaciones completas de los dos escenarios tardaron entre 0,64 y 2,37 segundos en la máquina de prueba. La comprobación de ancho a 390 píxeles fue una emulación de pantalla. No se ha probado hardware móvil, Firefox o Safari. El cálculo del panel se ejecuta localmente en el hilo de la página y puede pausar la interacción unos segundos.

**Reproducción en un directorio independiente**

La primera copia omitió una tabla histórica requerida en el control final. Se incorporó la tabla de V0.6 al procedimiento de copia y se ejecutó nuevamente la campaña completa, incluido el giro de ventana con planta fija. Se cotejaron 9119 filas de 29 tablas con tolerancias numéricas absoluta de 10⁻⁷ y relativa de 10⁻⁸. Coincidieron las 28 huellas SHA-256 del contenido horario descomprimido. Quedaron fuera del cotejo las tablas de rendimiento informático. El ensayo auxiliar de conducción impuesta se documenta por separado.

**Decisión posterior**

Antes de sustituir el núcleo distribuido se recomienda comprobar nuevas cubiertas livianas con medición superficial y más condiciones de ventilación, separar los intercambios radiantes del vidrio y repetir las restricciones de potencia con consignas y temperaturas por subintervalo. Se requieren fichas locales y una nueva reserva aún no utilizada. No se añadieron humedad, energía virtual ni cambios del caso convencional nacional. La eventual incorporación requiere autorización técnica.

## 10. Trazabilidad y fuentes de cálculo

Las ecuaciones, propiedades y archivos se detallan en los anexos. Los fundamentos de V0.6 permanecen disponibles en el repositorio. Para el cielo se consultó el [modelo de Hay y Davies de Sandia](https://pvpmc.sandia.gov/modeling-guide/1-weather-design-inputs/plane-of-array-poa-irradiance/calculating-poa-irradiance/poa-sky-diffuse/hay-and-davies-sky-diffuse-model/). Para la transmitancia normal se consultó [EnergyPlus Engineering Reference 25.1, sección 7.7.4.4](https://energyplus.net/assets/nrel_custom/pdfs/pdfs_v25.1.0/EngineeringReference.pdf#page=304). La aproximación óptica y la simplificación del balance interior son responsabilidad del estudio. El uso de estas referencias no implica certificación del método.
