# Respuesta al dictamen independiente del 13 de diciembre de 2026

La [matriz de 25 observaciones](respuesta-25.csv) incluye las tres críticas, ocho altas, nueve medias y cinco bajas. El prefijo preserva la prioridad del revisor. P0 identifica trabajo de este banco, P1 requisitos anteriores a una evaluación con consecuencias de diseño y P2 estudios posteriores. Las dependencias son relaciones técnicas, no un orden rígido. Las acciones que afectan la versión publicada quedan propuestas para otra rama.

## Revisión de la evidencia

Se revisaron alcance, fortalezas, observaciones, alternativas, niveles de ensayo, hoja de ruta y fuentes. Las pruebas de software y la conservación de energía son condiciones necesarias. Ninguna de ellas demuestra precisión para una vivienda real. Los experimentos anteriores comparan reconstrucciones y no constituyen mediciones. La diferencia observada con el simulador no es un sesgo medido de todo el parque paraguayo.

Se verificaron las 189 huellas del inventario local y las 38 pruebas de la edición e6db4f8. La omisión de dos anexos en la copia recibida por el revisor no implica pérdida del archivo original. Se confirmó la diferencia de encabezados y el error documental de piso señalados en B-01 y B-02. Se preserva esa edición histórica sin retocarla.

El programa auditar05.cjs ejecuta los módulos originales y añade en memoria únicamente un observador al acumulador. Comprueba los seis totales históricos. En [la tabla de diagnóstico](auditoria05.csv), las columnas de frío y porcentajes corresponden a una zona. Los totales de energía final y aporte opaco corresponden al edificio y se repiten por zona. Las dos primeras horas concentran entre 60,37 % y 88,03 % del frío de los seis ambientes y sus dos escenarios. Esta concentración no es por sí misma una medida del error. La comparación apropiada necesita las mismas consignas y la misma potencia.

Con la U fija, cambiar solo el divisor solar exterior de 20 a 25 W/(m²·K) en copias reduce un 20 % el aporte opaco. El consumo final propuesto cambia −46,26 kWh en 80 m², −25,94 en Luque de zona única y −24,24 en Luque por ambientes. Estos cambios no constituyen una corrección de los sistemas de referencia.

## Alcance de la decisión

El estudio reemplaza las etiquetas de alternativas del apartado 4 del dictamen por las de la consigna V0.6. El balance horario es una hipótesis de diseño adecuada para estudiar intermitencia. No se adopta todavía ningún candidato. La calibración horaria indicada en el informe exige mediciones y no se emplea para juzgar simulaciones entre sí. La sugerencia de 10 a 20 viviendas no garantiza representatividad. El diseño muestral tendrá que considerar región, tipología y uso. Las pautas de ahorro de EDGE no se usan como tolerancias de verificación del modelo.

La publicación y la eventual sustitución del núcleo requieren revisión del responsable técnico. Se excluyen cambios a la interfaz, archivos guardados, caso convencional, energía virtual, latente, eficiencias y método de servicio.
