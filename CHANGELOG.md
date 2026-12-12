# Versiones

## 0.5 experimental · 12 de diciembre de 2026

- Revisión de la terminología y de los mensajes de la aplicación portátil. Se conservan ecuaciones, entradas térmicas y esquema de intercambio.
- Manual, guía ilustrada y memoria con informe de validación, en HTML y PDF, con anexos de glosario y bibliografía. Capturas reales de la edición.
- Documentación de la vivienda de 80 m², perfiles horarios, comparación del servicio por zona e indicador de diferencias positivas por intervalo. Se distinguen las resistencias inferidas de los valores publicados.
- Expediente de revisión autónomo con fuentes de reproducción, observaciones abiertas y contrastes históricos. [Registro de controles](revision-tecnica/CONTROL-05.md).
- 38 pruebas aprobadas y 2366 valores numéricos históricos reproducidos sin diferencias.

## 0.3.1 · 2026-12-11

- Registro de ambientes con envolvente y condición de climatización. Asignación y copia de cada equipo desde el ambiente correspondiente.
- Potencia nominal de placa, capacidad térmica, COP o EER, turnos semanales y sistemas compartidos.
- Demanda sensible ideal, energía entregada, electricidad, horas programadas, en marcha y fuera de consigna.
- Los archivos existentes recuperan la zona guardada y los equipos anteriores mantienen su horario diario.

## 0.3.0 · 2026-12-11

- Flujo de cinco etapas, con estaciones en datos generales, resumen de muros y envolvente vinculada a ambientes y equipos.
- Modo experimental con grupos de recintos, pisos en contacto, particiones, ventilación por ambiente, potencia sensible limitada y resultados por zona.
- Biblioteca de aberturas y parámetros convencionales, ACS por sistema y ventiladores interiores. Series TMYx adicionales de Encarnación y Mariscal Estigarribia.
- Regresión exacta de Luque en modo simplificado, comparación de reconstrucción por ambientes, banco estacionario de EnergyPlus, sensibilidad y revisión técnica.
- Un piso vacío en zona única deriva el área útil en una planta. En varios niveles requiere área explícita. Los pisos incluidos en archivos anteriores conservan su valor.

## 0.2.0 · 2026-12-11

- Flujo de evaluación por datos, envolvente pasiva, sistemas activos, resultados y casos de estudio. Biblioteca, datos climáticos y ayuda tienen accesos propios.
- Proyectos nuevos con geometría propia y base automática provisional. Dos escenarios editables o evaluación de un único parámetro. Compatibilidad con archivos JSON de V0.1.
- Sistemas constructivos editables desde muros y cubiertas, fichas de equipos seleccionables, gráficos climáticos y manual HTML imprimible.
- Regresión exacta del caso Luque, con ecuaciones y entradas originales, y matriz priorizada de investigación técnica.

## 0.1.0 · 2026-12-11

- Primera prueba funcional de vivienda unifamiliar, con simulación de una zona y balance horario sensible.
- Caso urbano de Luque, clima observado procesado, biblioteca técnica, comparación externa, exportaciones y guardado local con instantáneas.
- El cálculo final usa los consumos declarados de heladera, cocina y televisor del Anexo 13. La decisión de trasladar la misma demanda de esos equipos a ambas variantes se registró como hipótesis.
- Se agregaron validaciones matemáticas, sensibilidad univariable, memoria mensual y cuatro corridas de EnergyPlus como comprobación cruzada.
- Línea base de resultados calculados de la versión en [RESULTADOS_CASO_MANUAL.csv](revision-tecnica/RESULTADOS_CASO_MANUAL.csv).

## 2026-12-12 · Particiones experimentales

Selector reversible por proyecto, memoria de masa, 16 escenarios EnergyPlus, controles de compatibilidad y análisis de energía virtual. Sin cambios en las ecuaciones de balance.

## 2026-12-12 · Interfaz 0.4 experimental

Cinco etapas, biblioteca y clima secundarios, estilo Paraguay GBC, sistemas comunes, matriz por orientación, WWR, asignaciones de equipos y comparación por medidas. Se preservan las ecuaciones y los casos históricos. Se incorpora la vivienda de 80 m², guía ilustrada sin conexión, PDF, recursos reproducibles y pruebas. Ver [informe](revision-tecnica/INTERFAZ-04.md).
