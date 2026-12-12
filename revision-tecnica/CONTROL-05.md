# Registro de revisión técnica y editorial

Edición experimental 0.5 · 12 de diciembre de 2026 · Modelo de cálculo 0.3.1

## Alcance y correcciones

- Separación del manual operativo, la guía ilustrada y la memoria con informe de validación. Se conservaron los parámetros y la formulación física. Las referencias numéricas entre corchetes remiten a la bibliografía común.
- Sustitución de expresiones de desarrollo en las pantallas, instrucciones, advertencias, nombres y exportaciones. Se conservaron los identificadores de intercambio para admitir proyectos anteriores.
- El caso de 80 m² es didáctico. Se separó de las reconstrucciones de Luque y de la publicación externa. Se verificaron planta, orientaciones, superficies, nueve tramos, cinco ambientes y tres equipos.
- Se distinguió el área de ventanas con marco del área vidriada del cálculo solar. El cociente histórico del área vidriada permanece en los datos de auditoría. La matriz de ecuaciones distingue su significado.
- Se contrastaron los valores de [1] en las páginas 114, 144 a 146, 183 a 185 y 334. Las transmitancias 0,529 y 0,687 W/(m²·K) son valores publicados. Las resistencias equivalentes son inferencias que dependen de las películas y conductividades supuestas. No identifican otras capas. Los valores 1,220 y 0,719 de la referencia proceden de mejoras básicas. El factor solar 0,80 del ejercicio difiere del 0,82 de la página 114.
- La comparación de servicio incorpora un indicador de demanda no satisfecha. Se suman diferencias positivas de energía por servicio, zona e intervalo entre trayectorias ideal y limitada. Este diagnóstico puede incluir recuperación diferida. No modifica temperatura, potencia ni energía final. Se distinguen los saldos netos anuales de 283,67 y 197,23 kWh térmicos. Véase la memoria, capítulos 5 y 10.

## Comprobaciones de la edición

| Control | Evidencia |
|---|---|
| Pruebas de cálculo | 37 anteriores y una de servicio por intervalos. 38 aprobadas. |
| Comparación con la edición 0.4 | 2366 valores numéricos previos idénticos en los tres proyectos, incluidos meses, resultados anuales y zonas donde corresponde. |
| Ejemplo didáctico | 5352,595198 y 3993,371461 kWh/año. Diferencia de 1359,223737 kWh/año. Reducción de 25,393733 %. |
| Superficies | 80 m² útiles, 36 m de perímetro, 97,20 m² brutos, 12,80 m² de ventanas, 3,80 m² de puertas y 80,60 m² opacos. Volumen de 216 m³ y cobertura de 64 m². |
| Interfaz | Chrome sin conexión. Vistas de 1440 × 960 y 390 × 844. Matriz, validación de superficies, guardado, reapertura, importación, exportación, estrategias y caso de Luque. |
| Publicaciones | Descarga de los tres documentos autónomos. Revisión visual de las 7, 17 y 16 páginas. Control de imágenes cargadas, pies y páginas vacías. |
| Evidencia externa | Examen de resultados previos de EnergyPlus 25.1.0. La revisión editorial no constituye otra campaña de simulaciones ni una calibración. |

El paquete se extrajo en otra carpeta. Se comprobaron los enlaces locales, las imágenes, la integridad de los archivos y la reproducción de las tres evaluaciones. También se ejecutaron tres controles específicos del estudio independiente de dos nodos. Estos controles adicionales no forman parte de las 38 pruebas de la aplicación.

## Decisiones abiertas a revisión

1. Establecer un criterio de equivalencia de servicio y contrastar la utilidad del indicador por intervalo frente a desviaciones de temperatura y energía diferida. Los tiempos de marcha y fuera de consigna no se suman entre sí.
2. Investigar las cargas de arranque, la respuesta al aislamiento de cubierta, la capacidad térmica efectiva y la mezcla entre recintos. El modelo de dos nodos queda separado del cálculo distribuido.
3. Contrastar perfiles, capacidades, consumos y temperaturas con mediciones independientes en distintas tipologías y zonas climáticas. Estudiar la humedad y las cargas latentes.
4. Definir una referencia convencional representativa antes de evaluar su uso normativo. Analizar por separado la energía virtual de [5], con un servicio normalizado que no se confunda con el consumo previsto.
5. Confirmar la autorización de publicación y el uso de la identidad gráfica con la entidad responsable. Se mantuvo el recurso gráfico existente. Su presencia no acredita aval institucional.
