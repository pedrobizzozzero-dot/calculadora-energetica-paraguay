# Alertas de revisión técnica V0.9a

## Dictamen V0.9a.1 · 16 de diciembre de 2026

La evidencia actualizada figura en el [informe focalizado](../v09a1/README.md). Se mantienen los 16 incumplimientos históricos y la decisión óptica original. Las solicitudes de revisión de la sección histórica quedan sustituidas por las siguientes conclusiones.

- [N-04](../v09a1/N-04.md). Corregido el recuento de receptores en la lectura de diagnóstico. Quedan abiertos el ahorro de vidrio y sombra y la magnitud de WWR. No interpretar una reducción de g como atenuación exterior equivalente.
- [N-08](../v09a1/N-08.md). Resuelta la inversión continua como comparación confundida por superficies. El cambio EP de +573,81 kWh se descompone en +592,25 por superficie y −18,44 por acoplamiento. El modo avanzado sigue siendo una aproximación, especialmente en operación parcial.
- [N-01](../v09a1/N-01.md). Localizada la diferencia entre arranque y noche. Continúan abiertos la magnitud de la descarga y el signo del frío de la chapa en Asunción. No se corrige por calibración.

## Registro histórico sin recalificación

## N-01. Signo de la respuesta sensible de chapa en Asunción

- **Problema y evidencia.** En ASM → ASM-A, colocar 50 mm de EPS reduce el frío C2 en 41,34 kWh térmicos, mientras en EnergyPlus aumenta 31,42. Los ahorros eléctricos sensibles sí tienen el mismo signo. Los pares de chapa de Encarnación y Mariscal Estigarribia exceden el criterio de magnitud del frío. La cubierta tradicional también excede ese criterio en Encarnación.
- **Archivos y ecuaciones.** `matriz.csv`, `propiedades.json`, `energia_plus.py`, `c2.cjs`, `resultados/pares.csv`; comparar convección exterior, intercambio de onda larga de `Red07.paso` y acumulación al inicio del turno. Ambos usan EPS de 50 mm y películas dinámicas propias. El frío anual es la integral de la demanda sensible durante la habilitación.
- **Hipótesis y comprobaciones.** El aislamiento puede limitar la descarga nocturna de una chapa de baja masa. Se verificaron los perfiles UTC−3, huellas EPW/IDF, balance C2, materiales y sentido de los cambios en otros climas. La comparación anual no identifica aún el mecanismo de la inversión entre motores. Se corrigió la instrumentación del banco y se conservó el modelo físico.
- **Impacto.** Diferencia de 72,76 kWh térmicos en la respuesta puntual. La concordancia de electricidad agregada puede ocultar esa inversión.
- **Revisión para Astra.** Tomar `ASM` y `ASM-A`, localizar las semanas que explican el saldo, separar ganancia diurna y enfriamiento nocturno antes de 21:00, comprobar temperaturas superficiales, régimen del cielo y acumulación en capas. Reproducir con `ejecutar.py` y consultar el registro previo. La selección de ecuaciones o de un cambio de tolerancia requiere revisión del responsable técnico.

## N-04. Transferencia solar por ventanas

- **Problema y evidencia.** N35 y R2 conservan señales de sesgo. En la vivienda, vidrio y sombra difieren de EnergyPlus en 48,33 y −25,99 kWh eléctricos sensibles respectivamente. En AS30 de vidrio simple la variante incrementa el error de frío de 31,56 a 50,80 kWh térmicos.
- **Archivos y ecuaciones.** `red07.js` llama a `optica.cjs` únicamente para la variante. La salida es el flujo corto difuso tras la primera absorción multiplicado por `f τ/[α(1−f)+f τ]`. Aquí `f` es la proporción efectiva de hueco en la caja, `τ` la transmitancia equivalente y `α` la absortancia difusa interior. La pérdida sale explícitamente del balance en W.
- **Hipótesis y comprobaciones.** Se separó la absorción del primer haz en piso del flujo redistribuido y se verificó cierre. El supuesto de reflexiones difusas omite el trazado del haz interior. R2 limitado mejora y R2 ideal, N35 y AS30 empeoran en demanda de frío. La suma opaca EP y la absorción total C2 tienen distinto perímetro. Se ensayó una variante y se descartó su adopción según `DECISION-OPTICA.md`.
- **Impacto.** La estrategia de mejora de vidrio se estima en 8,84 % en C2 y 5,67 % en EP en el ensayo sensible de vivienda.
- **Revisión para Astra.** Sobre N35, R2i/R2bi, AS30 y CASA-V, alinear primero la potencia absorbida por grupo de superficie y cotejar magnitudes ópticas independientes de U y SHGC efectivos. Revisar el reparto geométrico del haz antes de ampliar el modelo de radiosidad. Conservar C2 de control.

## N-08. Respuesta al acoplamiento entre zonas

- **Problema y evidencia.** En el ensayo continuo, incorporar tabiques y 15 L/s por contacto cambia la climatización equivalente en −11,06 kWh en C2 y +573,81 kWh en EP. En parcial, omitir ambos reduce el resultado en 253,40 kWh respecto de C2 acoplado y en 408,00 respecto de EP acoplado. El porcentaje del paquete cambia de 61,95 a 64,08 % en C2 y de 63,31 a 67,37 % en EP.
- **Archivos y ecuaciones.** `energia_plus.py` construye dos caras radiativas de cada tabique físico y activa `ZoneCrossMixing`. `c2.cjs` usa enlaces simétricos de conductancia `A/(0,25+2×0,13)+ρcₚ·0,015` sin superficie radiativa de partición. `resultados/particiones.csv` y `resultados/geometria.csv` identifican entradas y contraste.
- **Hipótesis y comprobaciones.** La superficie interior y su condición óptica pueden alterar el balance, incluso cuando la diferencia de temperaturas es pequeña. Las cuatro uniones son explícitas. Se compararon estándares, conducción y conducción con mezcla en parcial y se cotejaron consignas, signos y geometría. La inversión continua sigue sin explicación cuantificada.
- **Impacto.** El modo estándar es insuficiente para estimar consumo absoluto en la planta parcial ensayada. La diferencia de ahorro supera 3 puntos en EP al incluir mezcla. No se puede aprobar el modo estándar general para la climatización continua a partir de esta comparación.
- **Revisión para Astra.** Utilizar TODO/TODO-A y CASA/TAB/AIRE. Empezar por balances integrados por zona y transferencia a través de tabiques durante servicio simultáneo. Contrastar contacto puramente conductivo, mezcla sin conducción y superficie interior sin intercambio. Separar sesgos de calendario, convección y óptica. No inferir contactos para plantas de usuarios.
