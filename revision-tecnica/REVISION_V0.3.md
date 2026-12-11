# Paquete de revisión V0.3

Documento de entrada para revisión técnica con Claude, ChatGPT o un revisor humano. La V0.3 conserva la línea de V0.2 (`4204380`), distingue un modo sensible global de un modo experimental por ambientes y utiliza los resultados del manual como comparación externa.

## Inventario y decisiones

| Elemento | V0.2 | V0.3 |
|---|---|---|
| Balance global | Un nodo exacto por hora, prorrateo por área climatizada, capacidad ideal | Mismo resultado con entradas de Luque originales. Se añaden opciones para factor solar de conjunto, ventiladores de circulación y usuarios de ACS. |
| Edificio dividido | Geometría y perfiles globales | Recintos registrados, grupos térmicos, una partición interior por contacto, fuerzas de borde asignadas y sistemas por zona. |
| Ventilación | Supuestos 0,30 y 0,45 ren/h, mecánica 0 para Luque | Se preserva esa reconstrucción. Se puede introducir el aire suministrado y la infiltración en tres unidades. El mínimo de diseño es una referencia separada. |
| Capacidad de equipos | Capacidad de placa informativa | En modo experimental, potencia sensible disponible por equipos activos y límite de entrega. |
| Piso, masa y puentes | U 0,65 W/m²·K, masa 100 kJ/m²·K, puentes 0 W/K en Luque | Los supuestos siguen editables. El área se toma de recintos en contacto, sin sumar niveles superiores. |
| Convencional | Valores inferidos directamente de Luque | Archivo de referencia editable por proyecto, con los mismos valores iniciales, geometría y servicio comparables. Sigue siendo provisional. |
| Información de clima | Pettirossi seleccionable, importación JSON | Pettirossi, Encarnación y Mariscal Estigarribia, TMYx 2007–2021. La ubicación y la estación se eligen por separado. |

Campos informativos: tipología, tecnología de placa, emisividad (sin onda larga explícita), mínimo normativo ingresado, potencia/capacidad de placa en zona única, condición descriptiva de protecciones, humedad y viento. La orientación solar, proporción vidriada, alcance del factor solar, U, masa, puentes, albedo, ventilación suministrada, infiltración, consignas, horario y COP sí intervienen. En modo por ambientes se suma la capacidad de los equipos que están activos. [Diccionario](../DICCIONARIO_DATOS.md)

## Revisión física y evidencias

- **Aire.** Luque tiene volumen de 121,5 m³. Los 0,30 ren/h directos equivalen a 10,13 L/s y los 0,45 ren/h de infiltración a 15,19 L/s. Son hipótesis, no mediciones ni valores nacionales. EDGE §§7.2 y 8.2 sustenta tratar caudal, horario y temperatura como entradas distintas. ASHRAE 62.2 se orienta a viviendas. EN 16798-7 trata caudales e infiltración. La NP 55 004 16 §7 remite a ASHRAE 62.1 para el cálculo de su requisito. La aplicabilidad de un mínimo depende del alcance y la tipología; se deja como entrada de diseño informativa, sin derivar infiltración de él ni validar cumplimiento. [Fuentes](../FUENTES.md)
- **Terreno.** El balance usa superficie de contacto, 0,65 W/(m²·K) efectivo y temperatura mensual EPW a 0,5 m. Una aplicación de ISO 13370 necesita, entre otros datos, perímetro expuesto, aislamiento, resistencia de elementos y propiedades del suelo. Los planos y datos disponibles de referencia no permiten parametrizar ese procedimiento. En una planta el modo global usa la superficie útil cuando el piso está vacío; en más niveles requiere área explícita. El modo por ambientes suma áreas de contacto de planta baja y admite piso cero para recintos elevados.
- **Masa, puentes, radiación opaca.** 100 kJ/(m²·K) es capacidad agregada supuesta. EDGE V3 usa 370.000 J/(m²·K) en su opción mensual (tabla A.33). Su significado depende del esquema de acoplamiento; se conserva el valor histórico hasta contrastar una masa efectiva horaria con construcciones locales. Para clases liviana/intermedia/pesada faltan ensayos o una partición de capas térmicamente activas. Puentes 0 omite ese camino. El albedo 0,20 y (h_e=20) W/(m²·K) del caso son aproximaciones. La emisividad queda informativa. Entretechos requieren U y factor solar equivalentes externos al cálculo y un balance posterior si se pretende modelar su ventilación.
- **Aberturas e interiores.** Un hueco resta una vez al área bruta del muro asociado y hereda ambiente y azimut. En solar, se aplica fracción de vidrio solo si el factor declarado corresponde al vidrio; un factor de conjunto usa el área completa. Las particiones no reciben sol exterior y transfieren energía en pares de signo opuesto.
- **Modelo por ambientes.** Euler implícito con 4 subpasos por hora y termostato restringido por capacidad, resuelto por iteración sobre zonas. Los balances usan temperatura final. El consumo deriva de potencia térmica entregada y COP, con reparto proporcional a capacidad entre equipos activos. Los picos incluyen energía de arranque para llevar la masa a consigna en un subpaso. Horas no satisfechas cuentan intervalos activos con más de 0,1 °C de desvío. La carga latente, modulación, variación de capacidad al exterior y ventilación natural predictiva quedan fuera. [Memoria metodológica](../METODOLOGIA.md)
- **Equipos, luz y ACS.** Las cargas con ambiente definido entran allí; las generales se distribuyen por proporción de área útil, con consumo único. Usuarios de ACS independientes de ocupación pueden ingresarse explícitamente. La fracción útil solar requiere fuente de proyecto y se fija en cero si se elige un sistema sin solar. El aporte solar del caso histórico se conserva como hipótesis.

## Resultados de la revisión

| Serie | Base (kWh/año) | Propuesta (kWh/año) | Ahorro |
|---|---:|---:|---:|
| Manual, tabla 4.3 | 5.318 | 3.311 | 37,74 % |
| V0.2 y V0.3 simplificada | 3.908,61 | 3.016,71 | 22,82 % |
| V0.3, reconstrucción por ambientes | 3.787,91 | 2.982,49 | 21,26 % |

La reconstrucción conserva área exterior de muros, cubierta y aberturas del caso global, la subdivide mediante hipótesis de orientación y distribución y registra dos dormitorios, estar-cocina y baño-circulación. La huella útil de contacto es 45 m² en lugar de los 50,42 m² del caso original. Usa horarios por zona y capacidades ilustrativas. Su base queda 28,77 % por debajo del manual y la propuesta 9,92 % por debajo. Frente al global, ambas disminuyen (−120,70 y −34,22 kWh/año); cambian también el piso, la forma de fijar consignas y la energía no entregada por límite de capacidad. Los horarios activos registran 656,50 y 509,50 horas-zona acumuladas fuera de consigna, de manera que el 21,26 % se interpreta con esa diferencia de servicio.

En el banco aislado, EnergyPlus 25.1 y la solución manual/JS coinciden dentro de 0,02 % por zona. La comparación de frío de la vivienda sigue abierta: el contraste de V0.1/V0.2 dio 1.245,46 / 1.174,31 kWh en EnergyPlus frente a 3.449,95 / 2.896,12 kWh en JS global; la reconstrucción por ambientes dio 3.290,83 / 2.885,39 kWh sensibles entregados. El banco estacionario no verifica horarios reales, capacidad o humedad de Luque. [Banco](../casos/banco-dos-zonas/README.md) · [Informe de validación](../VALIDACION.md)

Se ejecutaron 10 sensibilidades individuales. Aumentar el COP de frío 25 % redujo la propuesta en 160,30 kWh sin variar la demanda útil de frío. Aumentar dos horas la operación elevó el consumo 70,93 kWh. Cambiar de 15 a 7,5 minutos modifica 5,33 kWh la base y 2,38 kWh la propuesta; los picos de arranque deben revisarse aparte. Cierra energía por paso y el contacto térmico interior anual suma aproximadamente cero en los recintos. [Sensibilidad](SENSIBILIDAD_V0.3.csv) · [Paso térmico](PASO_TERMICO_V0.3.csv)

## Preguntas para auditoría

1. Conciliar inventario, horarios y límites de iluminación, aparatos y ACS entre la figura 4.6 y la tabla 4.3 antes de parametrizar un caso paraguayo.
2. Reproducir en EnergyPlus una dinámica acoplada con control intermitente, capacidades equivalentes, geometría pareada y cargas conocidas. Revisar el pico en arranque y la convergencia temporal por zona.
3. Verificar U de suelo, perímetro, perfiles climáticos de terreno, masa efectiva, tratamiento de cubiertas y separación radiante/convectiva, aislando un cambio por prueba.
4. Definir caudal exterior, infiltración y ventilación natural con respaldo residencial y evidencia de campo. Incorporar humedad, capacidad real del equipo y confort antes de dimensionar.
5. Caracterizar un convencional local con cohortes, fichas verificadas y datos de operación. Comparar bajo consignas y cobertura equivalentes, manteniendo separados escenarios con déficit.

[Paquete y trazabilidad de V0.1](PAQUETE_REVISION.md) · [Prioridades de V0.2](PRIORIDADES_V0.2.md) · [Observaciones](REGISTRO_OBSERVACIONES.csv)
