# Investigación de la referencia paraguaya · Anexo B

## B.1. Alcance y fuentes

La referencia actual permite comparar escenarios. Su procedencia es una reconstrucción experimental del caso Luque y supuestos de biblioteca. El objetivo de investigación es construir una referencia para viviendas nuevas de práctica corriente por región y tipología. Se debe decidir por separado si una rehabilitación se compara con su estado real o con un estándar prescriptivo. No se modificarán los valores de data/convencional.js a partir de promedios sin identificar su población.

El [documento oficial EDGE V3, parte 9.1, revisión del 9 de diciembre de 2026](https://edgebuildings.com/wp-content/uploads/2026/10/Part-9.1-%E2%80%93-EDGE-V3-Energy-Calculation-Methodology-1.pdf) compara un edificio de referencia y el diseño mejorado con un perímetro común. Las tablas A.6 a A.8 seleccionan cálculo desacoplado y dejan sin aplicar los coeficientes de contacto. La A.12 trata una elección horaria no aplicable al método mensual. No prescribe una masa interior para C2. La sección 11 incluye servicio hipotético en el indicador de certificación cuando se requiere climatización y falta el sistema. El proyecto paraguayo conserva separados el consumo operativo, la sensibilidad sin límite y la discusión futura sobre servicio normativo.

La [metodología de etiquetado residencial de Argentina, PRONEV](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-418-2023-384215/texto) aporta un antecedente de índice en energía primaria. Sirve para distinguir las métricas de clasificación de la energía final y sus fuentes. Los coeficientes de conversión, zonas y umbrales deberán justificarse para Paraguay. En esta edición no se propone una escala de etiquetas.

El [Censo Nacional 2022 del INE, caracterización de viviendas y hogares](https://www.ine.gov.py/censo2022/documentos/2%20resultados%20finales%20viviendas.pdf) registra material predominante de paredes, pisos y techos y bienes de confort. El cuadro de Asunción de la página 28 registra 81,1 % de tenencia de acondicionador de aire en las viviendas del cuadro. Esto no permite asignar ese porcentaje de superficie climatizada, ni equipos por habitación. El [Balance de Energía Útil 2023, tomo III](https://minasyenergia.mopc.gov.py/pdf/BNEU/BEU%20Paraguay%202023.pdf#page=152) permite contrastar usos y fuentes residenciales por ámbito. Por ejemplo, la electricidad aportó 47,5 % de la energía final de calentamiento de agua y la leña 41,7 %. No equivale a penetración de duchas eléctricas o consumo individual.

La [ficha del INTN NP 51 002 14](https://erp.intn.gov.py/shop/product/np-51-002-14-ctn-51-3753) identifica un método de categorización para equipos sin conductos dentro de su alcance. La ficha por sí sola no informa una eficiencia media de mercado. La [tabla de consumo de ANDE](https://www.ande.gov.py/consumo_electrod.php) permite controles de orden de magnitud. Sus horas son ejemplos de cálculo. El [Manual de vivienda social, MUVH y BID, disponible en la biblioteca del Paraguay GBC](https://www.paraguaygbc.org/biblioteca/c6c4dcaa-df1a-4cb2-b4c3-12df93f49b9b/) aporta casos, hipótesis de diseño y equipos. Se conservaron sus referencias de páginas en FUENTES.md.

## B.2. Matriz de decisión

| Variable | Configuración actual | Información publicada aprovechable | Investigación local necesaria |
|---|---|---|---|
| Muros | U = 1,22 W/(m²·K), α = 0,30 | Manual p. 114, diseño de zona 3. INE para tipologías | Muestreo de espesores, huecos, juntas, revoques y acabados |
| Cubiertas | U = 0,719, α = 0,55, ε = 0,90 | Manual e INE. FIUNA para tipologías de ensayo | Teja, losa, chapa, cámara, aislación, reflectancia envejecida |
| Puentes y piso | 0 W/K y U = 0,65 | Manual y tipos de piso INE | Perímetro, apoyos y suelo. Estimar distribución por planta y región |
| Ventanas y puertas | U = 5,7 y 3. Vidrio de referencia g = 0,80, sombra 1 | Caso de Luque. El área y fracción vidriada proceden del proyecto | Vidrios, marcos, orientación, aleros y tipos de puerta |
| Aire | Ficha legado 0,30 h⁻¹ de higiene, 0,45 h⁻¹ de infiltración y 0 mecánica | Archivo convencional. La evaluación puede heredar datos de aire de la propuesta | Medir caudales, infiltración y apertura por zona. Revisar la precedencia de fichas |
| Capacidad de masa | 100 kJ/(m²·K) en V0.5. C2 usa capas | Manual y referencias regionales | Identificación de masa activa y mobiliario |
| Ocupación y uso | Superficies, personas, horarios y consignas del proyecto | INE para tamaño del hogar. Manual para perfiles de ejemplo | Encuestas y registros por hora, fin de semana, región y estación |
| Climatización | COP frío 2,8 y calor 3. Equipos, cobertura y potencia heredados en base automática | INTN para método de ensayo. INE para tenencia | Fichas y ventas ponderadas, antigüedad, curva parcial, SHR y caudal real |
| Iluminación | 18 W por unidad y factor de control 1 | Manual y ANDE como ejemplos | Verificar lúmenes, potencia, controles y horas para el mismo servicio |
| Electrodomésticos y cocción | Inventario de proyecto. Ejemplos de heladera, TV y cocina | Manual, anexo 13. ANDE y BEU | Potencia medida, diversidad, combustible, calor al ambiente y horarios |
| ACS | Ducha eléctrica, eficiencia 1, fracción solar 0 | BEU por fuente y uso, urbano y rural | Caudal, duración, simultaneidad, agua de entrada, almacenamiento y combustible |
| Clima | Tres estaciones típicas 2007–2021 | EPW y localización de estación | Cobertura regional y urbana, correspondencia de hora civil, altitud y variación interanual |

## B.3. Programa de trabajo independiente

**1. Población y muestreo.** Fijar año, viviendas nuevas o existentes, vivienda unifamiliar o colectiva y unidad de análisis. Estratificar por ámbito urbano y rural, departamento, superficie y material predominante. Diferenciar parque existente de práctica de nueva construcción usando permisos, proyectos y ventas recientes. Conservar en cada ficha procedencia, fecha, tamaño de muestra, cobertura y sesgo.

**2. Piloto y tamaño de muestra.** Obtener la dispersión de kWh/m², horas, COP y superficies por estrato. Dimensionar el levantamiento de medias con n inicial = (z s / e)² y ajustar por diseño, universo finito y no respuesta. Fijar confianza, precisión y ponderaciones antes del trabajo principal. Evitar elegir un número de casos sin información de variabilidad. Separar viviendas de evaluación que no intervengan en la selección de parámetros.

**3. Datos de campo.** Con autorización y anonimización, recoger doce meses de facturas, fuentes no eléctricas, ocupación y superficies. En una submuestra medir temperatura y HR dentro y fuera, potencia por circuito, operación y humedad retirada. Confrontar consumos con clima del período y registrar faltantes. Normalizar el clima solo después de separar el efecto del uso. Las facturas totales no identifican por sí solas el desempeño del equipo.

**4. Adopción.** Documentar perfiles representativos y dispersión, ensayar sensibilidad y publicar los factores regionales propuestos con sus ponderaciones. Comparar contra la reserva independiente y los agregados del BEU con el mismo perímetro. Acordar el nivel de servicio por ambiente, definir cuándo hay energía virtual y someter el resultado a revisión técnica e institucional. Conservar instantáneas fechadas para que un cambio futuro de referencia no altere un proyecto archivado.
