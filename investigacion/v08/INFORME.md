# Evaluación residencial de energía en Paraguay

**Informe técnico consolidado · V0.8 experimental · 13 de diciembre de 2026**

## 1. Dictamen técnico

Recomiendo cerrar la investigación general del balance sensible para la comparación preliminar de alternativas residenciales. Selecciono C2 para ese uso experimental. La prioridad siguiente es determinar qué servicio se compara, cuánta potencia sensible queda disponible en aire húmedo y qué vivienda representa el caso convencional. La rama distribuida debe conservar su motor actual hasta contar con revisión y autorización técnica.

### Respuestas para el responsable técnico

| Pregunta | Dictamen |
|---|---|
| 1. ¿Es suficiente la precisión? | Sí, para orientar decisiones de consumo anual y ahorro en las tipologías ensayadas, con servicio comparable y advertencias. En ocho estados nuevos el error absoluto medio relativo de climatización fue 4,69 % y el de ahorro 0,50 puntos. La aceptación conjunta original sigue incumplida. |
| 2. ¿Qué discrepancias importan? | El límite de potencia en aire húmedo altera el servicio y puede ocultar demanda. Ampliar el vidrio puede producir diferencias importantes en kWh. El cambio de signo de algunos techos livianos corresponde a saldos pequeños de refrigeración, aun cuando el ahorro eléctrico sea positivo. |
| 3. ¿Qué formulación conviene? | C2 por su respuesta a medidas y temperaturas interiores con un coste moderado. C1 es ligeramente mejor en consumo medio de ambas reservas recientes. Se conserva para control. |
| 4. ¿Qué debe saber el usuario? | Son estimaciones sensibles bajo horarios y clima de archivo. No permiten certificar, prever una factura exacta, dimensionar equipos ni garantizar confort. La cobertura parcial y las propiedades equivalentes pueden alterar el consumo. |
| 5. ¿Qué requiere continuidad? | Ensayar potencia sensible y total con equipos locales, desempeño a carga parcial y humedad. Revisar el vidrio de alta proporción y el reparto solar con datos ópticos cuando determinen la decisión. |
| 6. ¿Qué puede esperar? | Otra formulación integral del balance, refinamiento general de mallas, sombras tridimensionales, cómputo obligatorio de tabiques y simulación detallada del suelo en viviendas sin singularidades. Una medida dominada por esos efectos exige comprobación específica. |
| 7. ¿Qué falta para uso profesional? | Definir perímetro y servicio común, respaldar la referencia nacional, comprobar propiedades de materiales, equipos y perfiles, contrastar viviendas medidas independientes, fijar criterios y tolerancias antes de comprobarlos, actualizar la guía y obtener revisión externa. |

No se modificaron la versión distribuida, la referencia nacional ni los COP. Se mantienen separadas las formulaciones de V0.5, V0.6 y V0.7. La aplicación V0.8 usa C2 en Resultados. El botón de referencia conserva los resultados históricos. Configuración permite contrastar motores sin alterar el proyecto.

## 2. Diseño del estudio y elección de la formulación

La herramienta calcula la energía final anual de dos escenarios con geometría, clima y servicio declarados. La demanda térmica se expresa en kWh térmicos. La electricidad sensible del banco es frío dividido por 3,2 más calor dividido por 3. El total de ensayo añade luz y aparatos en ambos lados. La aplicación añade los restantes usos declarados, entre ellos ventiladores y agua caliente sanitaria (ACS). El porcentaje de ahorro se refiere a la energía final inicial de cada par. Una variación de demanda positiva representa un aumento. Un ahorro positivo representa una reducción.

La rama investigacion/consolidacion-residencial-v08 parte de 2bc39c5. Se fijaron matriz, protocolo y regla prospectiva en 7e256f2 antes de la campaña. Se cerró la selección en 9da39f2 antes de ejecutar la nueva reserva. No se ajustaron las ecuaciones de C1 o C2. Ambos usan la red V0.7 con sólidos por capas, aire por zona, superficies interiores y exterior expuesto, temperatura de terreno impuesta, aportes internos horarios, cielo anisótropo y aproximación angular. C2 recalcula la posición solar cada cuarto de hora y linealiza el intercambio entre superficies grises. C1 conserva la posición horaria y coeficientes interiores derivados de la resistencia de película.

### Evidencia que sustentó la elección

| Comparación | C1 | C2 |
|---|---:|---:|
| Electricidad de climatización, 21 viviendas conocidas V0.6 | 1,73 % | 1,35 % |
| Electricidad en 18 estados V0.7 | 2,02 % | 2,19 % |
| Ahorro en 12 pares V0.7, puntos | 0,058 | 0,034 |
| Electricidad en 11 diagnósticos V0.8 | 3,27 % | 3,01 % |
| Perfil mensual de refrigeración en esos diagnósticos | 3,85 % | 3,43 % |
| Aire interior, error absoluto medio en K | 0,133 | 0,128 |
| Fracción de frío de arranque, error en puntos | 1,90 | 1,86 |
| Ahorro, error en puntos para cuatro pares diagnósticos | 0,750 | 0,536 |
| Mediana de ejecución instrumentada, ms | 360 | 381 |

Los errores se promedian en valor absoluto por caso. Las pruebas diagnósticas repiten ciertos edificios y carecen de independencia estadística. C2 requiere alguna operación adicional por intervalo y comparte red y datos con C1. No incorpora incógnitas geométricas nuevas. En el patrón V0.7 la variación de electricidad de ambos al duplicar la frecuencia fue 0,63 %. El mayor residuo instantáneo de las 50 trayectorias de JavaScript de V0.8 fue 6,10 × 10⁻¹⁰ W. Las cifras de tiempo incluyen instrumentación y dependen del equipo.

### Muestra y controles

Se ejecutaron 39 referencias distintas de EnergyPlus 25.1.0 con 8760 horas y cuatro pasos de zona por hora. Once corresponden a diagnóstico y ocho al control de humedad de los cuatro niveles de potencia. La reserva incluye ocho estados en cuatro familias y se acompaña de seis réplicas ideales y seis de aire seco. Se comparan siempre pares del mismo grupo. Las series de C son comunes a los controles que solo cambian EP. El nombre EP designa EnergyPlus en todo el informe.

| Familia | Condición original | Cambio aislado |
|---|---|---|
| R1 · Mariscal Estigarribia | Dos zonas de 29,25 m², cubierta metálica, servicio nocturno parcial, mezcla de 15 L/s, fachada NE | EPS de 50 a 100 mm |
| R2 · Pettirossi | Losa, 24,75 m², oeste, noche, 1650 W | Vidrio del 23 al 42 % de la fachada |
| R3 · Encarnación | Dos zonas de 37,5 m², cubierta cerámica, turnos distintos, 25 y 26 °C, 2000 W por zona | Absortancia de techo de 0,55 a 0,28 |
| R4 · Mariscal Estigarribia | Liviana, 26 m², suroeste, noche, 1200 W | Factor solar de 0,65 a 0,38 |

Los prototipos incluyen recintos sencillos destinados a aislar efectos. Las estaciones TMYx 2007–2021 se utilizan en su propia hora. No son un relevamiento nacional. Se conservaron la geometría, termostatos, horarios, cargas, radiación meteorológica y propiedades por ensayo. El terreno del banco está a 23 °C. La aplicación utiliza doce temperaturas del archivo.

## 3. Capacidad instalada y condiciones de servicio

### Qué limita cada motor

El patrón de Pettirossi tiene 20 m², una ventana norte de 3 m², losa, 0,65 renovaciones por hora y servicio de 21 a 07 con consignas de 25 y 18 °C. Se verificaron 35.040 intervalos por zona, órdenes de encendido, consignas activas, ausencia de suministro fuera de horario y coincidencia de integrales con la salida horaria. Se cotejaron 3650 horas programadas al año. El aire de C es el estado resuelto al finalizar el paso. EP informa temperatura media de zona para el mismo intervalo con posible subdivisión del sistema. Esta diferencia de representación permanece.

La potencia se limita en ambos sentidos. En C el límite de frío es sensible. En el [sistema ideal de EnergyPlus 25.1](https://energyplus.net/assets/nrel_custom/pdfs/pdfs_v25.1.0/EngineeringReference.pdf#page=1356) el límite de refrigeración es total y el de calefacción sensible. En el [código de la versión 25.1, líneas 2180–2250](https://github.com/NatLabRockies/EnergyPlus/blob/v25.1.0/src/EnergyPlus/PurchasedAirManager.cc#L2180-L2250) la razón de humedad de impulsión se restringe por saturación a la temperatura de salida antes de contrastar entalpía y capacidad. Incluso con control de deshumidificación desactivado puede haber extracción de humedad. La impulsión mínima es 13 °C. Declarar la misma potencia en ambas entradas deja una diferencia de servicio efectiva.

### Comparación a 1500 W

| Magnitud anual | EP original | C1 | C2 | EP seco de control |
|---|---:|---:|---:|---:|
| Demanda ideal de frío, kWh térmicos | 1687,75 | 1669,07 | 1666,68 | 1687,80 |
| Frío entregado, kWh térmicos | 1532,43 | 1613,68 | 1611,04 | 1619,45 |
| Calor entregado, kWh térmicos | 130,19 | 130,04 | 132,55 | 130,01 |
| Electricidad a COP fijo, kWh | 522,28 | 547,62 | 547,63 | 549,41 |
| Aire durante el servicio, °C | 23,72 | 23,59 | 23,58 | 23,60 |
| Horas fuera, inicio | 277,00 | 172,25 | 171,75 | 194,00 |
| Horas fuera, resto | 198,50 | 71,00 | 72,75 | 84,00 |
| Horas fuera, total | 475,50 | 243,25 | 244,50 | 278,00 |
| Desviación, K·h | 825,56 | 312,54 | 313,60 | 378,64 |
| Primera recuperación media, h | 1,55 | 0,92 | 0,92 | 1,01 |

![Horas fuera de consigna](Servicio.svg)

El error medio de temperatura de C2 durante el servicio pasa de 0,163 K frente a EP original a 0,041 K frente al control seco. De los 825,56 K·h de EP original, 587,01 corresponden al arranque y 238,54 al resto. En C2 son 253,87 y 59,73. El arranque se incluye en el indicador completo. EP recupera en 364 turnos observables y queda un turno abierto al terminar el año. C2 recupera en 365. El tiempo incluye el primer intervalo alcanzado, incluso si el recinto ya estaba dentro de banda. La recuperación no asegura permanencia.

En la lectura horaria de V0.7 se habían observado 523 frente a 274 horas. Aplicar el umbral a cada cuarto de hora reduce la diferencia de 249 a 231 horas. Fijar un mínimo de sistema de 15 minutos en EP da 503,75 horas fuera. Cambiar su integrador de aire a Euler da 519,75. Imponer una relación sensible declarada igual a uno da 522,25 y conserva una diferencia entre el suministro total y el sensible. La mera elección del integrador o del ajuste de humedad no explica el conjunto.

En el archivo original de 1500 W se registraron 1917,48 kWh térmicos de suministro total frente a 1532,43 sensibles en zona. La salida total superó 1500,2 W durante 13,5 horas, con pico medio de intervalo de 2448,08 W. Es una anomalía de la referencia que impide tomar esa serie como potencia estrictamente limitada. Se conserva íntegra. En el control seco ambas integrales coinciden a dos decimales. El 100 % de las 475,5 horas fuera ocurrió en el estrato con punto de rocío exterior superior a 13 °C. También es el estrato más cálido y exigente en muchos intervalos. La clasificación sola no establece causalidad.

El control seco limita el rocío a 0 °C o al bulbo seco si fuese menor. Se recalcula la humedad relativa sin cambiar radiación, bulbo seco ni calendario. Es un experimento artificial. La diferencia de 231 h se reduce a 33,5 h y la diferencia de refrigeración de 78,61 a 8,41 kWh en valor absoluto. El cambio incluye propiedades del aire y respuesta del sistema. La humedad explica una parte sustancial del problema, sin identificar por sí sola todos los mecanismos. No se corrige C2 con un multiplicador empírico.

### Procedimiento para comparar servicios

Se informa primero el consumo operativo con los equipos instalados. Ante ambientes sin climatizar, capacidad insuficiente o distinta cobertura se comunica el riesgo. La propuesta y la base deben compartir inventario físico y climático, horarios, superficie atendida, consignas por intervalo, ocupación y criterios de ventilación para acreditar una mejora. Si los equipos cubren horarios o modos distintos, la vista evita presentar el contraste auxiliar como comparable.

El botón de servicio común retira el límite de potencia en las zonas y horas coincidentes, conservando los COP equivalentes. Es una sensibilidad de potencia. En una habitación sin equipo en ambos casos no inventa climatización. En R4, EP estima un ahorro de 6,11 % con límite y de 8,82 % sin él. El confort deteriorado oculta parte del beneficio. Para evaluación profesional hará falta fijar externamente un perfil de servicio por tipología, garantizar una misma superficie elegible aunque el proyecto quite equipos, comparar ambos edificios con igual prestación y rechazar créditos por déficit no compensado. La aplicación carece de una referencia normativa que permita hacer esto automáticamente. La energía virtual queda fuera de las sumas.

## 4. Resultados de la reserva y registro de límites

| Indicador | C1 | C2 |
|---|---:|---:|
| Error absoluto medio de electricidad de climatización | 4,62 % | 4,69 % |
| Error absoluto medio de energía final | 2,00 % | 2,17 % |
| Desvío de perfil mensual de frío | 4,94 % | 4,83 % |
| Error de aire en todas las zonas, K | 0,226 | 0,178 |
| Error en zona libre, K | 0,296 | 0,197 |
| Fracción de arranque, diferencia absoluta en puntos | 1,68 | 1,78 |
| Ahorro, diferencia absoluta en puntos | 0,580 | 0,502 |
| Sesgo de ahorro en puntos | −0,268 | −0,191 |
| Mediana instrumentada de los ocho ensayos, ms | 517 | 530 |

C1 alcanzó mejor media de consumo y arranque. C2 reprodujo mejor las temperaturas y el ahorro, y mantuvo el signo de refrigeración en R1. Los ocho estados cumplieron las tolerancias individuales de electricidad, energía final, perfil, arranque e infrarrojo. Los cuatro pares cumplieron la tolerancia porcentual, tres cumplieron la de kWh. No procede calcular una correlación de orden en la nueva reserva porque cada familia varía una sola medida. Se conserva el resultado previo de C2 de 0,964 para las siete medidas de un único patrón.

![Ahorro en la nueva reserva](Reserva.svg)

| Medida | Ahorro EP, kWh | Ahorro C2, kWh | EP | C1 | C2 | C2 menos EP, puntos |
|---|---:|---:|---:|---:|---:|---:|
| R1 · Más aislamiento | 7,30 | 5,59 | 0,27 % | 0,14 % | 0,20 % | −0,06 |
| R2 · Más vidrio oeste | −74,86 | −93,19 | −6,50 % | −8,07 % | −7,82 % | −1,33 |
| R3 · Cubierta clara | 69,82 | 79,65 | 2,17 % | 2,45 % | 2,44 % | +0,27 |
| R4 · Menor factor solar | 65,64 | 71,60 | 6,11 % | 6,45 % | 6,46 % | +0,35 |

En las seis réplicas sin límite, los errores medios de climatización de C1 y C2 fueron 1,41 % y 0,44 %. En las seis réplicas secas con límite fueron 1,20 % y 0,51 %. En R2b se observaron 869,25 horas fuera en EP, 610,50 en EP seco y 602,50 en C2. En R3, sumando ambos ambientes, fueron 602,00, 232,75 y 197,75 horas-zona. En R4 fueron 1149,00, 866,25 y 837,25. La reserva seca no sustituye la evidencia principal.

### Aplicación de las reglas originales

Se conserva el protocolo de V0.6. La suma de residuos absolutos debe ser menor o igual al mayor de 0,001 kWh y 0,01 % de la carga. La duplicación de resolución admite 2 % o 10 kWh. En electricidad anual se admite el mayor de 15 % y 10 kWh y una media absoluta relativa de hasta 10 % con referencias de al menos 10 kWh. En energía final rige el mayor de 10 % y 10 kWh. En perfil de frío se suman magnitudes mensuales con límite de 15 % del frío anual o 10 kWh. Se admiten 1,5 K en libre, 10 puntos de fracción de arranque y 20 % o 10 kWh en infrarrojo.

Para ahorro se exige diferencia de hasta 3 puntos, sesgo medio absoluto del conjunto inferior a 1 punto y desviación en kWh de hasta el mayor entre 20 % del ahorro y 10 kWh. En frío y energía final rigen signo por encima del 2 % de la base y magnitud dentro del mayor entre 30 % del cambio y 1 % de la base. Para aislamiento la condición adicional de signo del frío se aplica por encima de 1 kWh anual incluso con cambios pequeños. Los demás criterios, entre ellos pruebas analíticas y semanales previas, permanecen en el protocolo original. No se asigna una tolerancia de confort a posteriori.

**Incumplimientos.** En N35 ambos modelos excedieron la tolerancia de ahorro absoluto y C1 también falló la magnitud final. R1b falló el signo de frío en C1. R2b excedió la tolerancia de ahorro absoluto en ambos. La lectura inicial del verificador se detuvo al detectar en EP 1650,016 W en R2b, 1200,160 W en R4 y 1200,166 W en R4b sobre límites horarios de 1650 y 1200 W con margen de 0,01 W. Se cambió el registro para conservar esas tres infracciones y seguir midiendo. No se recortó ningún dato. Son efectos muy pequeños, distintos de los excesos de suministro total en intervalos de 15 minutos.

La verificación de pares auxiliares detectó una referencia cruzada al procesar el control seco. Se corrigieron las claves para enfrentar seco con seco e ideal con ideal y se recalcularon las tablas desde las mismas simulaciones. La auditoría exige que ambos extremos de cada par pertenezcan al mismo grupo.

## 5. Cubiertas y relevancia energética

Al pasar de 50 a 100 mm de EPS en D2 con operación nocturna, el frío anual varió −6,36 kWh según EP y +0,58 en C2. En la cubierta con chapa ML resultó −3,88 frente a +3,86 kWh. Se registran las inversiones. Incluyendo calefacción y COP, los ahorros eléctricos D2 fueron 6,45 y 4,66 kWh y los de ML, 6,59 y 4,55. No corresponde promocionar un incremento de ahorro de frío sobre la base de estas cifras.

En D2 de 50 mm, durante el servicio, EP y C2 integraron 471,9 y 324,7 kWh de radiación solar absorbida, −4280,2 y −4265,2 de onda larga, −184,9 y −237,0 de almacenamiento y −263,3 y −247,8 de conducción interior. A 100 mm la conducción nocturna fue −93,4 y −80,8. Durante el período libre la entrada de calor en EP bajó de 237,7 a 78,2 kWh. La menor entrada diurna compite con la menor descarga nocturna. La distribución del sol al amanecer y el desfase de la descarga influyen en el saldo.

Aumentar solo la resolución espacial de C0 produjo +8,03 kWh frente a +10,44 originalmente. En C1 el efecto fue +4,32 y pasó a −1,42 al cambiar únicamente el intercambio radiante interior. En C2 a 4, 8 y 20 pasos por hora resultó +0,58, +0,11 y −0,18 kWh. EP con dos métodos a 20 pasos dio −2,84 y −2,05. El ensayo previo con temperaturas de ambas caras impuestas encontró un error de solo −0,016 kWh en el cambio integrado, con diferencias horarias todavía presentes.

La nueva prueba de 12 a 20 h, en un único recinto de 30 m², dio −153,30 kWh de frío en EP, −167,43 en C1 y −158,07 en C2. El ahorro de energía final fue 3,95 %, 4,24 % y 4,04 %. Cambian también las condiciones laterales respecto de D2. Este par comprueba la medida bajo uso diurno sin atribuir toda la diferencia al horario. No se justifica reabrir el balance radiante completo para resolver un cambio nocturno de pocos kWh.

### Criterio adicional registrado antes de simular

Para un cambio estimado por ambas formulaciones se toma el intervalo entre los dos resultados y se extiende en cada extremo por el mayor de 10 kWh y el 1 % del consumo inicial C2 de la magnitud. Si contiene cero se marca como marginal. En R1, el cambio de frío varía entre −2,16 y +3,93 kWh y la señal es marginal. El cambio de energía final también queda marcado. Las otras tres medidas no se marcan como marginales.

La banda de energía final contiene la respuesta de EP en tres de los cuatro pares de reserva. En frío solo la contiene en dos. La regla detecta cancelaciones pero no abarca todos los errores, en particular los sesgos solares compartidos. Es un aviso prospectivo, sin nivel de confianza estadístico. No sustituye las reglas de aprobación.

## 6. Ventanas y particiones

En el patrón norte, elevar la relación ventana-muro (WWR) de 20 a 35 % equivale a pasar de 3 a 5,25 m². En EP el frío subió 162,52 kWh, en C1 200,56 y en C2 191,51. La penalización final EP fue 40,46 kWh y la de C2 50,88. La diferencia sin redondeo de 10,43 kWh supera el umbral de 10. La diferencia en ahorro es −1,04 puntos, aceptable según la regla porcentual, relevante si se comparan alternativas cercanas.

| N35 anual | EP | C2 |
|---|---:|---:|
| Haz incidente, kWh | 3033,67 | 3047,39 |
| Difusa y reflejada, kWh | 2572,10 | 2302,25 |
| Ángulo medio ponderado por haz | 59,09° | 58,87° |
| Transmisión solar, kWh | 2636,99 | 2755,49 |
| Transmitancia solar efectiva | 0,470 | 0,515 |
| Factor solar efectivo aproximado | 0,542 | 0,579 |
| Ganancia de onda corta en piso, kWh | 1160,16 | 1754,81 |
| Ganancia en muros, kWh | 734,65 | 549,67 |
| Ganancia en techo, kWh | 343,61 | 225,51 |

La aproximación angular combina incidencia directa con respuesta óptica media para la difusa. El factor efectivo de EP estima la fracción secundaria según la resistencia del vidrio. El reparto de C2 dirige la transmisión directa al piso y el resto se distribuye por área. Las columnas de superficies no agotan todas las ganancias. La similitud angular del haz no garantiza un reparto interior correcto.

N28 representa el 80 % del hueco N35 como vidrio y el resto como muro. Es una sensibilidad de área efectiva, sin perfilería detallada. El desvío de ahorro C2 es −0,54 puntos. N35s reduce el factor solar de 0,65 a 0,3575 como aproximación uniforme de una protección, con 5,15 % de ahorro EP y 5,63 % C2. En R2b el error de 18,33 kWh supera los 14,97 admisibles. La geometría real de sombra y los sistemas de gran superficie vidriada requieren datos del producto y modelado específico si determinan la decisión.

### Contacto entre ambientes

En la vivienda parcial de V0.7, añadir un tabique de 16,8 m² y mezcla de 25 L/s elevó la electricidad de climatización de EP de 674,61 a 803,64 kWh. La omisión subestimó el valor acoplado en 16,06 %. El ahorro por aislamiento pasó de 1,250 a 1,333 %. Con turnos distintos el cambio fue de 2,007 a 2,188 %. El pequeño efecto en ahorro se refiere a esa medida y a esos dos casos.

Se conserva la modalidad estándar para comparaciones iniciales cuando los horarios y temperaturas son próximos, hay poca comunicación o la medida afecta de forma parecida a ambas zonas. Se recomienda la avanzada con puertas habitualmente abiertas, grandes tabiques, cambios de ocupación térmica, consignas muy distintas o interés en el consumo absoluto. El aviso de climatización parcial muestra la mayor conductancia individual declarada cuando hay contacto. La ausencia de datos no demuestra ausencia de intercambio.

## 7. Proyectos, alcance y trazabilidad

| Proyecto | Base C2, kWh | Propuesta C2, kWh | Ahorro V0.5 | Ahorro C2 |
|---|---:|---:|---:|---:|
| Didáctica de 80 m² | 4498,40 | 3429,81 | 25,39 % | 23,75 % |
| Luque, zona única | 3693,05 | 2859,29 | 22,82 % | 22,58 % |
| Luque por ambientes | 3542,85 | 2794,59 | 21,26 % | 21,12 % |

Se conservan las comparaciones V0.7. La zona única de Luque utiliza potencia ideal y prorrateo de superficie 39/45. Los tres casos son pruebas de integración. No se les asigna una precisión respecto de una vivienda medida. Los CSV de Resultados identifican versión, modelo, escenario y período. La vista histórica y sus exportaciones conservan V0.5. Los documentos incluidos en el menú de ayuda pertenecen al antecedente V0.5. La guía de esta edición acompaña al informe.

Pasaron 61 pruebas de JavaScript, incluidas seis específicas. Chrome 158 y Edge 159 abrieron la aplicación sin conexión en Windows. Se comprobaron los totales anuales y mensuales de ambos escenarios de cada proyecto, cambio de mes, consulta histórica, comparación sin límite, biblioteca y exportación de investigación. El acceso a resultados, incluida la importación de los dos Luque, tardó entre 0,89 y 2,75 s. El ancho de 390 píxeles fue emulado. No se ensayaron dispositivos móviles físicos, Safari ni Firefox.

Las 39 simulaciones terminaron sin avisos ni errores severos del ejecutable. La auditoría comprobó 117 balances anuales y 1404 meses de la matriz. La repetición en un directorio independiente cotejó 17 tablas con 3108 filas, los archivos de entrada y cinco series de 15 minutos. Se excluyeron los tiempos y la memoria. Una reproducción local verifica la trazabilidad informática, sin establecer por sí misma la exactitud física. La carpeta de revisión incluye los incumplimientos originales de C1 y C2, las series y las fuentes para su evaluación.
