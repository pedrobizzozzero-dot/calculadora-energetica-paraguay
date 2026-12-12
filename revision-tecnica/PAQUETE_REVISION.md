# Paquete de revisión técnica independiente · V0.1

> Archivo interno de desarrollo. Para revisión externa se dispone del [índice de la edición 0.5](../LEER-PRIMERO.html) y la [memoria metodológica e informe de validación](../memoria-validacion.pdf). Para generar el expediente autónomo se utiliza el programa scripts/paquete-revision.py. Este archivo conserva la organización histórica.

## Objeto y estado

Evaluar la factibilidad de una calculadora paraguaya de energía final para viviendas unifamiliares. La prueba usa dos escenarios del Modelo U de Luque, publicados como caso de interés en el Manual de Construcción Sostenible para la Vivienda Social en Paraguay (MUVH/BID/ARKÉ, 2023). Se trata de una reconstrucción con datos faltantes y contraste con un motor físico externo.

La aplicación es HTML, CSS y JavaScript sin dependencias de ejecución. El directorio `src` contiene unidades, solar, motor, persistencia e interfaz. `data` contiene clima, biblioteca y resultados externos. `casos` contiene parámetros del caso. Cada archivo de proyecto JSON lleva los dos escenarios, la biblioteca, los perfiles, el clima y la versión de motor. El código de cálculo recibe entradas físicas y no recibe el consumo publicado. El resultado se agrega por uso, fuente y mes. La intensidad anual usa el área construida.

## Método y ecuaciones

Se eligió un balance sensible horario de una zona (1R1C) con respuesta analítica. Permite calcular solar por azimut, inercia agregada y aire condicionado intermitente con el mismo EPW horario en los dos escenarios. Se estudiaron un método mensual de corrección de ganancias, un modelo ajustado sobre simulaciones y EnergyPlus directo. El método mensual requeriría hipótesis adicionales de coincidencia entre sol, masa y horario; el modelo ajustado requeriría un banco validado; EnergyPlus directo se reservó como verificador externo.

| ID | Cálculo y unidades |
|---|---|
| U01 | Wh = W × h, kWh = Wh/1000, 1 kWh = 3,6 MJ. EER en Btu/Wh se divide por 3,412141633. |
| T01 | U = 1/(Rsi + Σd/λ + Rse), en W/(m²·K). Una ficha puede aportar R de capa o U directo. |
| T02 | Se descuentan ventanas y puertas una sola vez del muro bruto. WWR = área efectivamente vidriada / muro bruto. |
| T03 / V01 | H = ΣUA + H de puentes en W/K, con suelo como nodo de temperatura aparte. Hv = ρcp·ACH·V/3600 para aire sensible. |
| S01 / S02 | Geometría NOAA a mitad de hora EPW. La componente directa es DNI × max(0, cos incidencia). Difusa de cielo DHI × (1+cos β)/2. Reflejada GHI × albedo × (1−cos β)/2. GHI se lee directamente en planos horizontales. |
| S03 / S04 | Ganancia opaca = UA·α·I/h exterior. Ganancia por vidrio = área del hueco × fracción vidriada × SHGC × multiplicador de sombra × irradiancia. Ambas en W. |
| H01 / H02 | C·dT/dt = B−H·T+P, con C en J/K, H en W/K y B en W. En Δt segundos, k=(1−exp(−HΔt/C))/H; el caso H→0 usa Δt/C. T libre = T inicial + k(B−H·T inicial). Climatización activa fija una temperatura final dentro de la banda y P=(T final−T libre)/k. |
| H03 / J01 | La demanda útil toma por separado max(0,P) o max(0,−P) × h /1000, y se prorratea con área climatizada/útil. La electricidad usa Q/COP fijo. Las cargas de la memoria son sensibles. La zona térmica se inicializa con un diciembre previo. |
| L01 / Q01 | Iluminación: cantidad × potencia × perfil × controles. Etiqueta anual de equipos se reparte proporcionalmente al perfil y reemplaza potencia. Se incluye el calor sensible proporcional sin volver a sumar el consumo del equipo. |
| W01 | ACS útil = personas × días × litros/persona·día × 4,186 kJ/(kg·K) × ΔT positivo /3600. Electricidad = útil × (1−fracción solar) / rendimiento o COP de respaldo. |
| E01 / A01 / A02 / K01 | Ventilador W × h, totales e intensidad anual, ahorro 100(Ebase−Epropuesta)/Ebase y economía con tarifa plana y mantenimiento incremental. Ahorro porcentual indefinido para base cero; retorno solo con ahorro neto positivo. |

Ejemplos para auditar: U de un elemento con R total 0,50 m²·K/W es 2 W/(m²·K); un muro de 10 m² con ventana 2 y puerta 1,5 queda en 6,5 m²; UA=12 W/K con α=0,5, incidencia 500 W/m² y h=25 W/(m²·K) da 120 W de ganancia opaca; para T inicial 20 °C, B=3000 W, H=100 W/K, C=360.000 J/K, al cabo de una hora libre queda 30−10/e ≈ 26,32 °C. [Trazabilidad por ecuación](MATRIZ_ECUACIONES.csv)

## Parámetros auditables

| Grupo | Base | Propuesta o criterio compartido |
|---|---|---|
| Ubicación, clima y servicio | Luque, zona 3, 4 personas | Asunción–Pettirossi TMYx 2007–2021, edición 2026, 8760 horas, UTC−4, OMM 862180. Horarios contingentes y consignas frío 25 °C/calor 18 °C. |
| Geometría | 50,42 m² construidos, 45 útiles y 39 climatizados | Una planta, 2,70 m de altura y 121,50 m³ útiles; muros brutos N/E/S/O 19,2/20,25/19,2/20,25 m², aberturas totales 8,06 m², 2 paños de cubierta 26,5 m², 18°. Azimut y áreas estimados de plano. |
| U muro/cubierta | 1,22 / 0,719 W/(m²·K), sustitutos de la ficha zona 3 | 0,529 / 0,687, publicados en tabla 3.4 para ladrillos con EPS y tejuelón con EPS, ambos de 50 mm. U descompuesto algebraicamente con λ asumidas. |
| Ventanas y solar | U 5,70, SHGC 0,80, fracción de vidrio 0,80, sombra 1 | Factor de sombra 0,75; albedo 0,2; α de techo 0,55→0,30; h exterior 20 W/(m²·K). Supuestos editables. |
| Aire, suelo y masa | Infiltración 0,45 e higiene 0,30 ren/h | Caudales constantes; U efectiva suelo 0,65 W/(m²·K), temperatura EPW a 0,5 m, capacidad 100 kJ/(m²·K). Sin puentes agregados por falta de datos. |
| Perfiles | Actividad de tabla 4.2, presencia de sueño complementada | Clima 00–07 y 18–24; luz interior 6 h/día, exterior 3; modos y ganancias de actividad, sueño y usos asumidos. |
| Climatización | COP frío/calor 2,8 / 3,0 | COP 3,6 / 3,6, supuestos para split inverter. |
| Equipos | Heladera 237,60, inducción 1.080, TV 138,24 kWh/año | Etiquetas anualizadas de Anexo 13 para opciones alternativas, usadas en ambos escenarios como hipótesis. Se evita completar demanda con consumos publicados globales. |
| Iluminación | 5 interiores y 4 exteriores de 18 W | 9 interiores y 4 exteriores de 12 W, de columnas recomendada/deseada de tabla 4.4. Iluminancia pendiente. |
| ACS | 30 L/persona·día a 38 °C, entrada 22 °C, resistencia | Mismo servicio y aporte solar útil supuesto del 50 %. Alternativas según tabla 4.4; consumo real de la figura no coincide en tendencia. |
| Economía | Parámetros de tarifa e inversión vacíos | Solo energía eléctrica con tarifa plana editable y retorno simple si hay ahorro neto. |

[Hipótesis de entrada](HIPOTESIS.md)

## Fuentes principales

- MUVH/BID, **Manual paraguayo**, 2023. Fig. 2.28 y tabla 3.4 para geometría y U; pp. 174–175 para clima y consignas; tablas 4.1–4.8 y figura 4.6 para operación, estrategias y contraste; cap. 7 y Anexo 13 para indicadores históricos y equipos. La tabla 4.3 es la referencia externa anual. [Paraguay GBC](https://www.paraguaygbc.org/biblioteca/c6c4dcaa-df1a-4cb2-b4c3-12df93f49b9b/)
- IFC, **EDGE Part 9.1**, 2026. Referencias de metodología mensual, masa, entradas y agrupación de sistemas; tabla A.1 de relaciones ISO y EN. Motor 1R1C propio. INTN, **NP 55 001 14** y **NP 55 005 16**, diciembre de 2025, consultadas en el PDF educativo. La segunda exige análisis más detallado de demanda útil dinámica, equivalencia y otros criterios para declarar cumplimiento. [IFC](https://edgebuildings.com/resources/user-documents/) · [INTN](https://www.intn.gov.py/)
- Climate.OneBuilding, NOAA y ERA5 para clima y proyección de irradiación. El manual usó IWEC a GMT−4. UFSC, EPB y estudios paraguayos aportan contexto y procedimientos de verificación futuros. [Climate.OneBuilding](https://climate.onebuilding.org/WMO_Region_3_South_America/PRY_Paraguay/index.html) · [NOAA](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) · [Matriz de fuentes](MATRIZ_FUENTES.csv)

## Resultados y evidencia

| Métrica | Manual | V0.1 | Diferencia |
|---|---:|---:|---:|
| Base kWh/año | 5.318 | 3.908,61 | −26,50 % |
| Propuesta kWh/año | 3.311 | 3.016,71 | −8,89 % |
| Reducción kWh/año | 2.007 | 891,90 | −1.115,10 kWh/año |
| Ahorro | 37,74 % | 22,82 % | −14,92 pp |
| Intensidad base / propuesta kWh/m²·año | 105,47 / 65,67 | 77,52 / 59,83 | −27,95 / −5,84 |

El umbral exploratorio ±15 % se supera en magnitud para la base. Los cuatro usos de la figura 4.6 suman 4.745,26/3.280,60 kWh/año. La diferencia con tabla 4.3 es 572,74/30,40 kWh/año. La base reconstruida registra 1.455,84 kWh/año de equipos comparado con 2.402,60 publicados en la figura y 275,94 de luz comparado con 748,98. Se carece de series mensuales comparables del manual.

EnergyPlus 25.1.0 ejecutó base, propuesta, EPS de cubierta 100 mm y SHGC 0,60, con un rectángulo equivalente, masa interna, pared y ventanas simplificadas, cargas ideales y el EPW común. En base/propuesta dio demanda sensible de frío 1.245,46/1.174,31 kWh/año frente a 3.449,95/2.896,12 de JS. Demanda de calor 394,84/258,28 frente a 389,50/215,56 kWh/año. Los totales híbridos de EnergyPlus (COP externos y ACS común) fueron 3.123,08/2.550,30. El efecto del vidrio es concordante en signo, y el de espesor de techo en frío es divergente. La diferencia requiere reconstruir equivalencia de geometría, absorción, inercia, condiciones de borde y control horario.

Se verificaron 17 pruebas automáticas, entre ellas unidades, capa, áreas, proyección solar, balance por solución analítica, COP, usos finales, nulos, agregación y proyectos. Se ejecutaron 12 sensibilidades individuales. La de COP modifica solo la conversión eléctrica; horario de 24 h eleva la demanda; U de suelo menor puede reducir disipación y elevar refrigeración.

[Resultados anuales](RESULTADOS_CASO_MANUAL.csv) · [Memoria mensual](MEMORIA_CALCULO_MENSUAL.csv) · [Sensibilidades](PRUEBAS_SENSIBILIDAD.csv) · [Comprobación externa](COMPROBACION_ENERGYPLUS.csv)

## Preguntas para Claude, ChatGPT o revisión humana

1. ¿Son comparables los límites de tabla 4.3, figura 4.6 y el balance de servicios del caso? Identificar la evidencia requerida antes de parametrizar sus diferencias.
2. Auditar H01–H03 con climatización intermitente y ganancias diferidas; revisar la energía de arranque, interpretación de la temperatura media y el prorrateo de superficie. Proponer un banco de horas comparables con EnergyPlus.
3. Revisar proyección solar y (h_e) sol‑aire en el clima cálido húmedo. Justificar el término de onda larga y analizar la importancia del paso de 1 h frente a 15 min.
4. Verificar Rsi/Rse, λ de EPS y equivalencia del conjunto U. Revisar sensibilidad al suelo y aislamiento con masa y estado de la cubierta real.
5. Revisar sueño, presencia, cargas sensibles y latentes, equipos y ACS, y la interpretación de valores de tabla 4.4 frente a Anexo 13.
6. Proponer un orden de ensayos EPB, mediciones locales y verificación normativa. Registrar cada observación con fuente, gravedad, impacto, decisión y estado en el CSV.

Faltan el archivo original de DesignBuilder y sus entradas, contraste de componentes, mediciones independientes y revisión normativa completa. La aceptación técnica pertenece al responsable humano. [Limitaciones](LIMITACIONES.md) · [Consultas pendientes](CONSULTAS_PENDIENTES.md) · [Registro de observaciones](REGISTRO_OBSERVACIONES.csv)

## Actualización de V0.3

Para revisión de los cambios de interfaz y del balance por ambientes, empezá por [Revisión V0.3](REVISION_V0.3.md). Vincula las ecuaciones M01–M04, el banco EnergyPlus, la regresión global, la sensibilidad y las preguntas pendientes sobre comparabilidad térmica.
