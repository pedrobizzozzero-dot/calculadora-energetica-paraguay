# Investigación térmica V0.6 · Viviendas en Paraguay

**Informe comparativo del 13 de diciembre de 2026**

[Rama de investigación](https://github.com/pedrobizzozzero-dot/calculadora-energetica-paraguay/tree/investigacion/modelo-termico-v06/investigacion/v06) · [Informe interactivo para abrir localmente](informe.html) · [Fundamentos y matriz de ecuaciones](FUNDAMENTOS.md) · [Diccionario y horarios](DICCIONARIO.md)

**Decisión. Conservar el cálculo distribuido de la V0.5.** Se recomienda continuar la investigación con C, que representa el almacenamiento por capas y entrega el menor error en las viviendas de desarrollo y de reserva. La mejora de precisión no basta para aprobar su incorporación. En una vivienda liviana C invierte la dirección del cambio de frío por aislamiento. También subestima el incremento de carga al trasladar una ventana al oeste. Ninguna de las cuatro formulaciones satisface el conjunto de criterios previos.

La aplicación, su interfaz, las ecuaciones originales, los archivos guardados, la biblioteca, las hipótesis nacionales y los proyectos de comparación permanecen en la edición e6db4f8. Todo el desarrollo nuevo está confinado a investigacion/v06. No se incorpora humedad, energía virtual, corrección empírica de cargas ni cambio de eficiencias. Las referencias son otras simulaciones. No se dispone de medición de consumo, temperatura ni humedad para calcular un error de predicción en edificios reales.

## 1. Evidencia y secuencia

| Registro de trabajo | Hito comprobable |
|---|---|
| 5352b52 | [Revisión crítica del dictamen](REVISION.md) y [respuesta a las 25 observaciones](respuesta-25.csv). Ocho conformidades totales y diecisiete parciales. Se conservan el identificador, el matiz y la prueba propuesta de cada una. |
| 784f48f | [Protocolo previo](PROTOCOLO.md) con métodos, hipótesis, [43 casos](matriz.csv), reglas de aceptación y reserva. |
| 66cd669 | [Soluciones analíticas](exactos.py) antes del contraste. |
| e15e788 | Primera serie de referencias de EnergyPlus. Se distinguen tres ensayos de resistencia equivalente y 28 de capas antes de la reserva. |
| a5f7b99 | Se congelan los modelos, su comparación y los resultados de los primeros 31 ensayos. |
| 25efd72 | Apertura y cálculo de los doce escenarios reservados. No se modifican los candidatos ni los criterios. |
| 00781fd | Comprobación adicional de orientación a área constante, refinamiento temporal D2, auditoría y fundamentos. |
| Edición de entrega | Informe, gráficas y repetición completa en directorio separado. |

Los cambios de C-01 y A-07 se ensayan en A, B y C. C-02 y M-01 se tratan con balances y análisis de películas. A-03 se examina con áreas, factor solar, protección y orientación. A-04 se atiende con dos clases de referencia modeladas explícitamente. A-08 se resuelve como decisión de investigación. M-09 deja pruebas ejecutables. Las acciones P1 y P2 de la matriz permanecen registradas. Se documentan en particular las erratas de la memoria histórica sin editarla.

### Diseño del banco

Los ensayos se realizaron con EnergyPlus 25.1.0-68a4a7c774, Node.js 26.15.0 y Python 3.11.0. La envolvente y las cargas son prototipos sintéticos. No se ha convertido el caso de Luque en referencia de ajuste. Las viviendas tienen 60 m² con dos recintos de 30 m² y contacto adiabático. Se conserva el vínculo de cada ambiente con su vidrio, muros, cubierta, piso, equipo y horario. No se evalúa todavía la modalidad de intercambio interzonal.

| Grupo | Casos | Finalidad |
|---|---:|---|
| Control | 7 | Dos semanas por caso, solo la segunda se puntúa. Conducción y ganancia prescritas, operación nocturna con y sin aumento de aislamiento, libre y continua. |
| Recinto de Pettirossi | 15 | Patrón de 20 m², once variantes directas, factor solar en oeste, evolución libre y equipo limitado. |
| Viviendas de Pettirossi | 9 | D1 losa y dos turnos, D2 liviana y servicio parcial, D3 cerámica y servicio continuo. |
| Reserva de Encarnación | 6 | R1 cerámica y servicio parcial. R2 liviana y dos turnos. |
| Reserva de Mariscal Estigarribia | 6 | R3 losa y servicio continuo. R4 cerámica y dos turnos. |
| Posterior al cierre | 1 | Oeste con igual área de vidrio. No participa en las tasas de cumplimiento. |

Cada familia D1–R4 tiene un inicial con EPS de 50 mm y absortancia de 0,55, una variante de 100 mm y otra con absortancia de 0,25. Las 21 variantes proceden de **siete familias** y sus resultados están relacionados. Las dos estaciones de reserva se mantuvieron separadas del desarrollo, aunque comparten los generadores, perfiles y tipologías. La extrapolación nacional requerirá una muestra distinta.

### Qué se comparó y qué queda sin igualar

Se contrastaron los 44 archivos de entrada con los [registros horarios](horarios/). Se comprobó cantidad y orden de intervalos, programación de cada zona, consignas activas, potencias internas, ausencia de entrega fuera de horario, techo a hc = 20 W/(m²·K) en los casos físicos y potencia horaria máxima de 1,50 kW en el caso limitado. Las cargas ideales sensibles se convierten externamente con idénticos rendimientos. El equipo no impone temperatura fuera de servicio. La energía final compartida incluye climatización sensible, iluminación y aparatos. Una comparación con la factura total sería improcedente.

Los modelos usan cuatro intervalos por hora. EnergyPlus aplica su balance superficial, conducción transitoria por funciones de transferencia, solución analítica del aire y calentamiento inicial propio. Los candidatos emplean Euler implícito, el diciembre previo como preparación en simulaciones anuales y 14 días previos en laboratorio. El calentamiento inicial no se incluye en indicadores. EnergyPlus interpola meteorología y calcula radiación subhoraria. Los candidatos mantienen la media horaria y dirección solar de mitad de hora. El error medio absoluto entre temperatura exterior horaria de EP y archivo fue 0,366 K en AS, 0,335 K en IT y 0,387 K en BQ. Persisten diferencias en óptica, distribución interior de la radiación, propiedades del aire, temperatura local del exterior y partición adiabática. Por ello los errores no se asignan íntegramente a un único mecanismo.

**Registros del simulador.** Cuarenta y cuatro terminaciones correctas, sin errores severos. Tres avisos en los contadores finales corresponden a controles diseñados sin masa de pared. Los archivos de calor y frío estacionario también muestran dos mensajes de salida no generada para la potencia de equipos. No existen objetos de equipo interno en esos dos ensayos. Se comprobó su ausencia en ambos IDF y se utilizó la ganancia prescrita de cero. Se conservan los [informes ERR íntegros](avisos/). Los 41 ensayos con capas físicas, incluido el adicional, terminaron sin avisos del contador.

## 2. Comparación cuantitativa

Se da el error absoluto medio porcentual por escenario de electricidad de climatización. El cálculo excluye referencias inferiores a 10 kWh únicamente para esta media. Los objetivos porcentuales y absolutos, así como los de ahorro y signo, son reglas de investigación fijadas en el [protocolo](PROTOCOLO.md). Los factores de conversión se mantienen constantes.

| Modelo | Recinto de desarrollo, 14 con demanda | Viviendas de desarrollo, 9 | Reserva, 12 | Viviendas juntas, 21 | Tiempo mediano por vivienda |
|---|---:|---:|---:|---:|---:|
| R · un nodo | 4,69 % | 68,99 % | 63,15 % | 65,65 % | 145 ms |
| A · aire y masa | 27,52 % | 46,86 % | 39,18 % | 42,47 % | 100 ms |
| B · aire, masa y balance exterior | 9,37 % | 26,69 % | 19,42 % | 22,53 % | 106 ms |
| C · almacenamiento por capas | **3,13 %** | **4,13 %** | **2,84 %** | **3,39 %** | **265 ms** |

![Electricidad en viviendas de desarrollo y reserva](graficos/01-electricidad.svg)

En reserva, C tuvo un sesgo de +1,09 % y errores absolutos medios de 98,76 kWh térmicos de frío y 10,89 de calor. Los errores eléctricos de C por escenario variaron entre −3,42 % y +5,45 %. El mayor valor absoluto apareció en R2_color. Los nueve casos de reserva con horarios intermitentes tuvieron 0,45 puntos de diferencia absoluta media de arranque. Los tres con una zona libre tuvieron errores medios horarios de 0,19 a 0,20 K. Los campos por escenario están en [periodos.csv](resultados/periodos.csv), con detalle [mensual](resultados/mensual.csv) y [por zona](resultados/zonas.csv).

### Cumplimiento sin alterar umbrales

| Regla | R | A | B | C |
|---|---:|---:|---:|---:|
| Energía de frío semanal nocturna | 0/2 | 0/2 | 1/2 | 2/2 |
| Error medio de temperatura libre ≤ 1,5 K | 2/8 | 7/8 | 7/8 | 8/8 |
| Fracción de arranque, diferencia ≤ 10 puntos | 0/31 | 29/31 | 31/31 | 31/31 |
| Electricidad anual de climatización por caso | 15/36 | 1/36 | 17/36 | 36/36 |
| Error medio porcentual absoluto anual, 35 casos | 41,27 % | 36,49 % | 17,27 % | 3,29 % |
| Energía final anual | 21/36 | 7/36 | 27/36 | 36/36 |
| Perfil mensual de frío | 1/36 | 1/36 | 17/36 | 36/36 |
| Infrarrojo neto de la cubierta | Sin salida | Sin salida | 36/36 | 36/36 |
| Ahorro dentro de 3 puntos | 22/22 | 21/22 | 21/22 | 22/22 |
| Ahorro en kWh dentro de tolerancia | 3/22 | 4/22 | 6/22 | 21/22 |
| Signo del cambio anual de frío | 21/22 | 21/22 | 22/22 | 21/22 |
| Signo del cambio semanal de frío por aislamiento | 0/1 | 1/1 | 0/1 | 1/1 |
| Magnitud del cambio de frío anual | 2/22 | 3/22 | 7/22 | 20/22 |
| Magnitud del cambio de energía final | 4/22 | 6/22 | 11/22 | 21/22 |
| Signo de energía final cuando procede | 13/13 | 13/13 | 13/13 | 13/13 |
| Orden de siete medidas del patrón, Spearman | 0,893 | 0,964 | 0,964 | 0,964 |

Las tablas [criterios.csv](resultados/criterios.csv) y [sintesis.csv](resultados/sintesis.csv) muestran los indicadores conjuntos y separados. La condición de orden solo tiene sentido en el recinto con siete cambios. El signo del aislamiento tiene un umbral específico más estricto que el del resto de las medidas. Las sensibilidades de lluvia, posición de capas y fracciones no se cuentan como estrategias de ahorro. La tasa de energía final incluye el caso libre con demanda eléctrica de climatización nula. El denominador de 35 corresponde a las restantes simulaciones anuales.

## 3. Qué cambia físicamente

### Conducción, arranque y carga continua

En los controles estacionarios las soluciones de 20,16 kWh de frío, 30,24 de calor y 50,40 de ganancia se reproducen en las cuatro formulaciones. EnergyPlus arroja 20,1618, 30,2427 y 50,4000 kWh. Estos modelos con resistencia equivalente verifican signos y dimensiones. En los ensayos físicos siguientes los materiales tienen espesor, densidad, conductividad y calor específico.

| Segunda semana de laboratorio | EnergyPlus | R | A | B | C |
|---|---:|---:|---:|---:|---:|
| Frío nocturno, kWh | 55,10 | 24,78 | 79,22 | 62,78 | 55,33 |
| Parte entregada en las dos primeras horas | 38,21 % | 100,00 % | 27,40 % | 28,38 % | 36,52 % |
| Frío nocturno con más aislamiento, kWh | 54,60 | 25,29 | 77,96 | 63,07 | 55,12 |
| Frío continuo, kWh | 106,29 | 191,74 | 176,77 | 149,22 | 116,92 |
| Diferencia media absoluta en libre, K | — | 3,98 | 2,10 | 1,81 | 0,37 |

![Evolución horaria del frío](graficos/02-arranque.svg)

**C-01.** Separar aire y masa reduce el pico de arranque en este banco. El arranque solo no permite elegir. B cumple los 31 controles de fracción, pero falla en la respuesta semanal del aislamiento y en 19 de los 36 perfiles mensuales. C conserva una sobreestimación de casi 10 % en el control continuo. En el ensayo anual de potencia limitada, el tope horario es idéntico y el frío pasa de 1687,75 a 1532,43 kWh en EP y de 1616,10 a 1564,53 en C. El efecto de la limitación aún se subestima. La coincidencia de potencia nominal no garantiza igual prestación.

**Riesgo de compensación.** En el recinto anual patrón, R obtiene 547,89 kWh eléctricos de climatización y EP 570,83, una diferencia de −4,02 %. Sin embargo, R obtiene 1233,83 kWh de frío frente a 1687,75 en EP y 486,95 de calor frente a 130,24. El total eléctrico oculta deficiencias opuestas. C obtiene 1616,10 de frío, 149,54 de calor y 554,88 de electricidad. Su fracción inicial de 36,44 % se aproxima al 37,23 % de EP. R entrega 81,69 %.

### Radiación exterior, lluvia y capacidad

**C-02 y M-01.** En el recinto patrón seco, el intercambio infrarrojo neto de cubierta es −11 765,58 kWh en EP, −11 872,18 en B y −11 865,00 en C. Es energía cedida por toda la cara exterior. El flujo que alcanza el ambiente está mediado por la convección, la absorción solar, la resistencia y el almacenamiento. El error medio de temperatura superficial es 0,58 K en B y 0,50 K en C. Reducir la emisividad de 0,90 a 0,35 eleva el frío en 62,57 kWh en EP y 60,83 en C. R y A carecen de este mecanismo. El ensayo histórico de divisor 20 frente a 25 se informa por separado en [REVISION.md](REVISION.md).

Con lluvia activada, EP registra 1549 horas equivalentes y el indicador de B/C suma 1546,75. El coeficiente convectivo del techo permaneció prescrito en 20. Los intercambios de EP y C fueron −11 374,71 y −11 474,64 kWh. Respecto al patrón seco, el frío disminuyó 193,25 y 164,99 kWh. Es una sensibilidad relevante y no autoriza una regla general de humectación. Se debe revisar la calidad horaria de precipitación y validar la temperatura superficial bajo agua.

**A-07.** Para el patrón, R concentra 2,000 MJ/K en un nodo. A y B tienen 0,0724 MJ/K de aire y 16,333 MJ/K de masa efectiva. C tiene el mismo aire y 19,175 MJ/K distribuidos en sólidos. La capacidad calculada depende de la ruta de transferencia que la conecta con el aire. Colocar el aislante por el lado interior de la losa manteniendo la U reduce el frío en 76,51 kWh en EP y 124,00 en C. Esta sensibilidad, excluida de la clasificación de medidas, también requiere examen. Una U por sí sola no determina la respuesta transitoria.

### Ventanas y reparto radiante

**A-03.** En el patrón los siguientes cambios conservan las condiciones de uso. Los números positivos significan incremento de frío respecto del inicial. Las reducciones de factor y sombra se introducen por el mismo factor solar efectivo. No representan dos validaciones independientes de óptica.

| Cambio | Δ frío EP, kWh/año | Δ frío C, kWh/año |
|---|---:|---:|
| Aislamiento de 50 a 100 mm | −41,53 | −37,60 |
| Absortancia de 0,55 a 0,25 | −86,06 | −84,60 |
| WWR de la fachada norte de 20 a 35 % | +162,52 | +171,58 |
| Factor solar de 0,65 a 0,40 al norte | −102,43 | −100,33 |
| Protección equivalente con multiplicador 0,60 | −106,41 | −104,26 |
| Norte a oeste a WWR constante | +83,54 | +41,70 |
| Factor solar de 0,65 a 0,40 al oeste | −132,99 | −115,21 |
| Norte a oeste con 3 m² de vidrio, diagnóstico posterior | +155,72 | +107,23 |

La intervención de orientación original conserva el 20 % de la fachada elegida. Esta tiene 15 m² al norte y 12 al oeste. El área de vidrio cambia de 3 a 2,4 m². Se mantuvo el par en la evaluación registrada y se agregó [un control a 3 m² constantes](resultados/giro-pares.csv). El error de incremento de frío en ese control es 48,49 kWh. La penalización eléctrica es 55,52 kWh en EP y 39,33 en C. Hacen falta salidas de radiación incidente y transmitida para distinguir proyección, reparto difuso, óptica y conducción del vidrio.

**Sensibilidades.** Con 70, 90 y 100 % de ganancia de vidrio dirigida a superficies, C da 554,42, 554,88 y 555,11 kWh de climatización. En A da 712,11, 722,44 y 727,68. Retirar la corrección angular aumenta la ganancia anual calculada de 1783,56 a 2000,31 kWh y la electricidad de C a 566,73 kWh. Una coincidencia anual mejor en esta última variante aislada no justifica adoptarla. Al reducir conjuntamente 20 puntos las fracciones radiantes de personas, luz y aparatos, el frío aumenta 42,69 kWh en EP y 39,66 en C. Al aumentarlas, cae 42,26 y 39,25 kWh. Estos extremos no identifican la contribución individual de cada uso.

## 4. Qué puede concluirse sobre el ahorro

Los [pares de medida](resultados/pares.csv) usan como denominador la electricidad inicial de cada modelo. En los 22 pares anuales elegibles el error absoluto medio de ahorro de C fue 0,153 puntos porcentuales y el sesgo −0,007. En los 14 pares de viviendas fueron 0,054 y −0,042 puntos. En los ocho de reserva fueron 0,037 y −0,028. La diferencia de ahorrar un porcentaje pequeño puede quedar oculta por una tolerancia en puntos porcentuales. R cumple los 22 límites de tres puntos pero solo tres límites en kWh. Se necesitan ambos criterios.

![Ahorros en los ocho pares reservados](graficos/04-ahorro.svg)

**Excepción D2.** En la vivienda liviana con dormitorio nocturno, pasar a 100 mm cambia el frío en −6,36 kWh en EP y +10,44 en C. Aunque son variaciones pequeñas, la referencia supera el umbral específico de 1 kWh/año. La calefacción cae 13,38 y 19,36 kWh, respectivamente. Ambos dan ahorro eléctrico, 6,45 kWh (0,259 %) y 3,19 kWh (0,130 %). El acuerdo del signo de la electricidad no resuelve la discrepancia del frío.

![Cambios mensuales de la demanda de frío en D2](graficos/03-aislamiento.svg)

En enero, febrero y diciembre C subestima las reducciones de carga. De abril a septiembre ambos muestran aumentos mensuales. La suma anual es la diferencia de efectos contrarios. En el [refinamiento posterior](resultados/D2-refinamiento.csv) se obtuvieron +10,44, +10,47 y +10,48 kWh de frío con 4, 8 y 16 intervalos por hora. El error persiste en ese rango. Su causa física precisa sigue abierta.

## 5. Estabilidad, coste y elección

Los 185 cálculos numéricos del protocolo, incluidos los auxiliares de resolución y óptica, tienen un máximo acumulado inferior a 7 × 10⁻¹⁰ kWh de residuo absoluto y menos de 4 × 10⁻¹⁰ W en cualquier paso. Esto comprueba conservación discreta interna. Al pasar de 15 a 7,5 minutos en el patrón, la electricidad varió −0,049 % en R, +0,218 % en A, +0,215 % en B y +0,376 % en C. Todos pasan la regla temporal. Las diferencias entre métodos superan estas variaciones.

R usa un estado por zona y A y B dos. C usa 24 en el recinto de losa y de 16 a 20 por zona de vivienda. Las instantáneas máximas de memoria residente de Node fueron 198,59, 204,40, 193,79 y 197,43 MiB para R, A, B y C. Es memoria de proceso con datos y filas en preparación. El mayor coste de C se observa en los tiempos, con mediana de 265 ms para una vivienda de dos zonas en esta computadora. No se midió aún la velocidad del motor en teléfonos. Véanse [mediciones numéricas](resultados/numerico.csv).

**A-08.** R queda como referencia reproducible. A deja el intercambio opaco estacionario y falla en el perfil. B es útil para separar la onda larga y ofrece menor coste, con errores anuales y de medidas demasiado altos. C mejora la distribución horaria, los balances de cubierta y la precisión en las viviendas de reserva. Su red se resuelve por ramas y no obliga a pedir un dato por nodo. Exige caracterizar los materiales y mantener un algoritmo más complejo. C es la primera opción para investigar si una representación de bajo orden resulta suficiente. Con la evidencia disponible aún no se acepta para decisiones sobre todas las medidas.

## 6. Problemas pendientes y propuesta de integración posterior

| Prioridad | Pendiente | Próxima comprobación y condición de salida |
|---|---|---|
| P0 | Inversión de aislamiento D2 | Separar flujos interior y exterior de techo por hora, convección, radiación, intercambio con mueble y almacenamiento. Variar discretización espacial, mantener vidrio y horario. Repetir con referencia de conducción por diferencias finitas y nuevos prototipos livianos. Exigir el signo y la magnitud previamente definidos. |
| P0 | Penalización oeste | Mantener 3 m² de vidrio y comparar directa, difusa y transmitida por hora en cada orientación. Separar cálculo solar y propiedades del vidrio. Repetir con protección geométrica y límites ópticos documentados. |
| P0 | Sensibilidad de capas y servicio | Examinar el orden del aislante, la descarga de la losa y la potencia limitada, con horas y grados-hora de incumplimiento por separado. Comparar el arranque por zona y el período estable. |
| P0 | Materiales incompletos | Incorporar fichas trazables o familias con rangos de incertidumbre. Verificar orden de capas, R nominal y capacidad por m². Nunca derivar ρ y c solo de la U. |
| P1 | Fronteras exteriores | Contrastar tiempo de archivo frente a hora civil, precipitación, cielo, temperatura de suelo y convección con datos independientes. |
| P1 | Alcance real | Registrar nuevos casos de reserva antes de corregir C. Extender a tipologías y ocupaciones diferentes, con mediciones de temperatura y uso eléctrico y análisis del error instrumental. Los doce casos abiertos ya son evidencia conocida. |
| P1/P2 | Integración y revisiones diferidas | Retomar la [matriz de respuesta](respuesta-25.csv). Estudiar con hipótesis separadas servicio, particiones, infiltración y humedad, rendimientos, referencia convencional, iluminación y ACS. No inferir validez de certificación de esta campaña. |

**Secuencia recomendada para otra versión.** Crear un adaptador de solo lectura entre el esquema vigente y la red, con modos de cálculo versionados. Mantener como predeterminado el cálculo histórico para archivos existentes. Reutilizar la asociación por zona y orientación, superficies netas, horarios, límites y eficiencias. Proponer familias de masa internas al catálogo con procedencia visible y sin campos obligatorios adicionales. Documentar cada sustitución y permitir que el técnico la revise.

Antes de habilitar una nueva modalidad, ejecutar ambos motores con copias de los proyectos de 80 m² y Luque, comprobar lectura y exportación sin pérdida y verificar los enlaces térmicos avanzados con flujos opuestos y cierre por paso. Cronometrar la comparación de dos escenarios en navegador de escritorio y móvil. Solo tras superar el protocolo en casos nuevos, analizar los errores residuales y obtener revisión del responsable técnico, proponer una integración independiente. Ninguna de esas migraciones se realizó aquí.

## 7. Reproducción y control documental

Para leer los resultados basta abrir **informe.html** en un navegador local. El [diccionario](DICCIONARIO.md) identifica las unidades, series, horarios y convenciones. Para un control de archivos desde la raíz del repositorio se usan los comandos siguientes en PowerShell. verificar.py regenera únicamente la tabla derivada de criterios.

```powershell
node --test tests/*.test.cjs
node --test investigacion/v06/fisica.test.cjs investigacion/v06/capas.test.cjs
python -B investigacion/v06/verificar.py
```

Se aprobaron 38 pruebas de la edición de referencia, ocho ensayos físicos iniciales y dos comprobaciones suplementarias sobre las capas de C. El perfil estacionario de tres capas conserva la caída de temperatura a través de las dos películas. El segundo ensayo utiliza una capacidad central de madera con dorso aislado y cara a 25 °C. Su constante de tiempo es 18 000 × 0,010 / 0,14 = 1285,71 s. Se verifican la relajación exponencial y el calor cedido en 1800 segundos. Estas comprobaciones numéricas no eliminan los incumplimientos de desempeño.

### Repetición desde cero en un espacio aislado

Se requieren Python 3.11, Node.js compatible con node:test y EnergyPlus 25.1.0 accesibles desde la terminal. Los scripts utilizan las bibliotecas estándar. Copiar los tres EPW originales descomprimidos del [índice de Paraguay de Climate.OneBuilding](https://climate.onebuilding.org/WMO_Region_3_South_America/PRY_Paraguay/index.html) a una carpeta clima situada junto a la carpeta del repositorio, o señalar otra ubicación con la opción --clima. El programa busca en subcarpetas y coteja SHA-256 con los manifiestos antes de ejecutar. El archivo CT se genera localmente.

- PRY_AS_Asuncion-Pettirossi.Intl.AP.862180_TMYx.2007-2021.epw
- PRY_IT_Encarnacion-Ayub.AP.862970_TMYx.2007-2021.epw
- PRY_BQ_Mariscal.Estigarribia-Argana.Intl.AP.860680_TMYx.2007-2021.epw

```powershell
python -B investigacion/v06/reproducir.py
```

[reproducir.py](reproducir.py) prepara una copia temporal solo con las fuentes necesarias, repite los controles, las viviendas, la reserva y el diagnóstico, recalcula todas las tablas y compara cada archivo horario descomprimido. Puede indicarse --destino con una carpeta nueva para conservar entradas, bases SQL, clima de ensayo y CSV horarios sin comprimir. En ese destino, las salidas completas se encuentran bajo ep06. Se aconseja disponer de 2 GB libres. La repetición no sobrescribe la campaña archivada. Para comprobar las dos pruebas complementarias se usa la orden node anterior.

**Resultado de la segunda ejecución local.** Se reprodujeron 20 tablas con 3333 filas, excluyendo las mediciones de tiempo y memoria. Se cotejaron 44 de 44 CSV horarios descomprimidos por SHA-256 y coincidieron exactamente. La auditoría leyó 510 432 registros de hora y zona y verificó los totales de frío y calor por mes y período. Se verifican también las huellas de IDF y EPW. Los sellos horarios de ejecución, los tiempos y la memoria dependen del entorno. Otra plataforma puede producir diferencias de redondeo que exijan inspección.

### Mapa de fuentes

[plan.py](plan.py) define casos y capas. [idf.py](idf.py) emite las descripciones de EnergyPlus. [simular.py](simular.py) prepara clima y extrae las salidas. [red.cjs](red.cjs) resuelve las redes y [ejecutar.cjs](ejecutar.cjs) gestiona pasos y casos. [comparar.py](comparar.py) integra las series sin redondear los resultados originales. [diagnostico.py](diagnostico.py) y [refinar.cjs](refinar.cjs) aíslan las comprobaciones posteriores. [verificar.py](verificar.py) audita la evidencia y [graficos.py](graficos.py) genera los gráficos y el visor. [FUNDAMENTOS.md](FUNDAMENTOS.md) identifica las referencias bibliográficas, fórmulas e hipótesis de cada sección.
