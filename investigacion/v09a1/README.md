# V0.9a.1 · Diagnósticos focalizados

**Decisión del 16 de diciembre de 2026.** Mantener C2 y la aplicación V0.9a. Se corrigieron la lectura de ganancias solares y la comparación de acoplamiento en un banco separado. Ninguna de las tres investigaciones justifica ajustar el motor. Se mantienen los [16 incumplimientos](resultados/incumplimientos-detalle.csv), incluidos los tres sesgos de grupo. No se inició V0.9b.

## Qué se puede cerrar

- **N-04.** Se identificaron los receptores omitidos y se midió el retorno. El vidrio simple equivalente reproduce aproximadamente U y g nominales, pero las curvas angulares, el cielo difuso y el reparto interior difieren. Queda abierto el ahorro de vidrio, sombra y cambios de WWR. [Informe solar](N-04.md).
- **N-08.** Se explica la inversión continua. Con la misma superficie, activar conducción y mezcla cambia la electricidad de EP en −18,44 kWh frente a −11,06 en C2. Se conservan estándar para exploración y avanzado para contactos conocidos, especialmente con servicio parcial. Falta validar magnitudes en otras plantas. [Informe de contactos](N-08.md).
- **N-01.** Se localizó la inversión entre el arranque y la descarga nocturna. La integración del aire por sí sola no la explica. Sigue abierto el signo del frío en chapa. [Informe de cubierta](N-01.md).

**Continuidad condicionada.** Es defendible preparar una V0.9b experimental tras revisión del responsable técnico, con C2 congelado y pruebas separadas que no dependan de dar por válidas las estrategias abiertas. No hay base para certificar ahorros, fijar una referencia definitiva ni usar el paquete como validación de cada intervención. Si la nueva etapa requiere esos resultados como verdad de referencia, debe esperar.

## Impacto residual por estrategia

Ahorro anual de electricidad sensible de climatización en la vivienda parcial CASA, en kWh. Se excluyen usos comunes del denominador de esta tabla. Diferencia positiva significa que C2 estima más ahorro.

| Estrategia | C2 | EP | Diferencia | Alcance |
|---|---:|---:|---:|---|
| Aislación de cubierta tradicional | 428,86 | 412,78 | +16,08 | No extrapolar a chapa o a otros climas |
| Muro | 103,93 | 105,65 | −1,73 | Concordancia en esta vivienda |
| Vidrio | 127,58 | 79,25 | +48,33 | Ahorro sobreestimado |
| Sombra | 43,77 | 69,75 | −25,99 | Ahorro subestimado con g reducido |
| Reflectante | 238,58 | 255,31 | −16,73 | Menor ahorro en C2 |
| Paquete | 894,33 | 884,91 | +9,42 | Posible compensación entre componentes |

La ampliación de WWR de 15 a 30 y 45 % en el recinto de Asunción aumenta el consumo en 28,77 y 56,57 kWh en C2 frente a 15,67 y 30,32 en EP. En chapa, el ahorro anual de climatización en Asunción sigue siendo positivo en ambos motores, aunque el cambio en frío sea de signo contrario. Los criterios históricos de energía final incluyen las cargas comunes. No se recalcularon umbrales con porcentajes de esta tabla.

## Evidencia nacional

Se verificaron visualmente ambas páginas completas de Buenas Prácticas para la Eficiencia Energética en el Sector Privado, PNUD, junio de 2023. La figura 6 de la página 76 muestra tejas simples comunes con tejuelón cerámico, 3,93. La figura 7 de la página 77 muestra ladrillos huecos de seis agujeros de 12 cm, 1,67. Ambas citan ARKÉ, 2022. El rótulo usa kWh por superficie y diferencia de temperatura. Como U relaciona potencia con área y diferencia térmica, corresponde W/(m²·K). Se interpretó la unidad sin convertir ni modificar los números. La referencia aproximada de 3,2 de p. 61 corresponde a otra descripción.

Se conservan provisionalmente 1,774 para muro, 3,987 para cubierta y 5,956 W/(m²·K) para ventana, con g de conjunto 0,68. La cercanía apoya el orden de magnitud, sin demostrar identidad de capas, juntas, masa o marco. La copia local del libro tiene SHA-256 8dd1ba60dfca8a4899fd4ddc5a5982a01e9b3f1845601c9507fb31f12223e2c6.

## Comprobación y trazabilidad

- EnergyPlus 25.1.0-68a4a7c774 completó 12 estados nuevos y 13 ejecuciones de reproducción, incluidas dos lecturas de AS30. Cero errores severos. Los avisos de construcción sin uso y el medidor no disponible de ASM se documentan por separado. Los 44 casos históricos siguen intactos.
- Las 13 reproducciones EP y 21 controles C2 recuperan frío y calor con diferencias inferiores a 0,000001 kWh. Otros cuatro ensayos de C2 son diagnósticos. Las 65 pruebas automáticas pasaron sin omisiones. No hubo reserva independiente nueva, ajustes a la anterior ni cambios de propiedades.
- Consultar [protocolo](PROTOCOLO.md), [complemento](COMPLEMENTO.md), [matriz](matriz.csv), [simulaciones](resultados/simulaciones.csv), [regresión](resultados/regresion-c2.csv) y [reproducción](REPRODUCIR.md). El registro detallado reconstruye las celdas vacías del listado histórico a partir de pares y umbrales originales. Los archivos de resultados históricos permanecen bajo investigacion/v09a/resultados. Los nuevos CSV se guardan en investigacion/v09a1/resultados.
