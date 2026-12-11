# Referencias normativas y alcance efectivo

Las referencias ISO/EN/ASHRAE y ASTM se identificaron por la solicitud y el anexo de IFC donde corresponde. Las publicaciones completas no forman parte de esta versión. «Parcial» indica una relación física básica verificable por análisis dimensional y comparación de alcance, sin equivalencia de implementación o declaración de conformidad.

| Referencia | Estado V0.1 | Relación verificable o pendiente |
|---|---|---|
| NP 55 001 14, 2.ª ed. 2025 | Consultada, complementaria | §8 considera criterios de fachada y sombras. El parámetro escalar S04 requiere cálculo de sombras independiente para comparaciones arquitectónicas. |
| NP 55 005 16, 2.ª ed. 2025 | Consultada, complementaria | §5.2.1.5 pide simulación dinámica de demanda útil y condiciones comparables. §§6–7 iluminancia y eficiencia HVAC. Cumplimiento pendiente. |
| ISO 52000-1:2017 | Parcial | A01 suma energía final por uso/fuente; faltan factores de energía primaria y límites normativos. |
| ISO 52003-1:2017 | Parcial | Intensidad por m² en A01. Clases, indicadores normativos y edificios de referencia pendientes. |
| ISO 13789:2017 | Parcial | T03 y V01 reproducen conductancias elementales `UA` y `ρ cₚ q` verificables. Límites de sistema y acoplamientos detallados pendientes. |
| ISO 13370:2017 | Pendiente | T03 usa U efectiva y temperatura EPW. Faltan geometría, perímetro y pérdidas estacionales exigidas por el método. |
| ISO 6946:2017 | Parcial | T01 resistencias en serie para capas homogéneas y películas editables. Otros flujos, cámaras y material no homogéneo requieren verificación externa. |
| ISO 14683:2017 | Pendiente | H de puentes en W/K puede llegar como cálculo externo; no hay Ψ por catálogo. |
| ISO 10077-1:2017 | Pendiente | U de aberturas entra de una ficha o supuesto. Se omite cálculo de marco y borde. |
| ISO 12631:2017 | Fuera del alcance | Muros cortina. |
| ISO 52022-1:2017 | Complementaria | S04 usa un factor combinado de área, vidrio y sombra; no se verificó el método normativo. |
| ISO 52018-1:2017 | Complementaria | Indicadores de envolvente y de demanda útil; falta cotejo de requisitos. |
| ISO 52016-1:2017 | Complementaria | IFC documenta sus selecciones mensuales y EPB las alternativas mensuales/horarias. H01/H02 son un modelo propio, con ecuación de un solo nodo. |
| EN 15316-1:2017 | Complementaria | J01 usa relación demanda/eficiencia. Sistemas complejos, distribución y auxiliares pendientes. |
| EN 15316-2:2017 | Pendiente | Emisión, pérdidas y controles de distribución. |
| EN 16798-7:2017 | Complementaria | V01 usa caudales de renovación constantes o programados. Faltan correlaciones de infiltración y presión. |
| EN 16798-9:2017 | Complementaria | J01 relaciona refrigeración sensible y energía final mediante una eficiencia fija. |
| EN 16798-5-1:2017 | Parcial | E01 calcula potencia × horario del ventilador. Sin dimensionamiento ni método íntegro de generación/distribución. |
| EN 16798-3:2017 | Fuera del alcance | Ventilación no residencial. |
| EN 15193-1:2017+A1:2021 | Complementaria | L01 calcula energía por potencia y uso. Falta cálculo normativo de luz diurna y LENI. |
| ISO 52120-1:2021 | Pendiente | Un factor de control editable no equivale a clases ni factores normativos de automatización. |
| ASHRAE 169 | Complementaria | Contexto climático; Pettirossi usa TMYx sin cálculo de clasificación ASHRAE. |
| ASHRAE 90.1-2016 | Fuera del alcance actual | El prototipo es residencial de baja altura. |
| ASHRAE 62.1 | Fuera del alcance actual | Se deja para edificios de uso pertinente. |
| ASHRAE 62.2 | Pendiente | Referencia residencial para futura revisión de ventilación e infiltración, sin adoptar sus caudales por defecto. |
| ASTM E1980-24 | Pendiente | S03 usa absortancia directa; no hay cálculo de SRI ni inversión de SRI a α. |
| CIBSE Guide A | Complementaria | Tema de admisión e inercia, conductancia y control intermitente; alcance desde IFC. |
| CIBSE AM10 | Fuera del alcance implementado | Cargas de diseño y ventilación natural; no hay modelo de aperturas. |
| ABNT NBR 15575:2021 | Complementaria | UFSC cita su adaptación al análisis térmico para zonificación por desempeño. |
| IFC EDGE Part 9.1 | Consultada, complementaria | Apartados de metodología y Anexo 1, tabla A.1. Estructura de entradas, casos y consumos; diferencias de método explícitas. |
| NOAA Solar Calculation Details | Aplicada directamente | S01 usa aproximaciones de declinación y ecuación del tiempo de la guía pública. |

[Matriz de ecuaciones verificables](../revision-tecnica/MATRIZ_ECUACIONES.csv)
