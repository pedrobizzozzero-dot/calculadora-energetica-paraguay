# Limitaciones

- **Representación.** Una zona, una masa efectiva y un único nodo de temperatura. Prorrateo por superficie climatizada aplicado a demanda de un nodo que opera como conjunto. Los resultados de temperatura media no evalúan confort ni diferencias entre dormitorios y estancia.
- **Clima.** El TMYx de estación es típico, contiene meses de distintos años y carece de extremos consecutivos representativos de cada año. La medición/origen de GHI, DNI y DHI deriva de análisis y reanálisis publicados. La hora estándar y períodos difieren de los archivos IWEC del manual.
- **Solar.** Cielo isotrópico, plano despejado, sombreado escalar y parámetros exteriores fijos. La emisividad es informativa. Los aleros definidos en planos, los SRI y las sombras de obstáculos requieren cálculo aparte.
- **Climatización.** El control corrige a consigna con capacidad ideal, masa agregada, sin deshumidificación, condensación, infiltración dependiente de viento ni efecto de equipos a carga parcial. Los COP son supuestos. La diferencia de demanda de frío frente a EnergyPlus es mayor.
- **Construcción.** U efectiva de suelo, puente agregado y capas homogéneas o resistencia directa. Ausencia de ensayos locales de la biblioteca de ejemplo. Restricciones normativas y de seguridad constructiva requieren comprobación de proyecto.
- **Uso final.** Iluminación sin verificación de lux, equipos con perfiles simplificados, ACS de balance diario sin pérdidas ni almacenamiento y aporte solar definido por el usuario. Conversión de combustible de compra a energía final debe usar el poder calorífico adecuado del caso.
- **Economía.** Solo tarifa plana de electricidad, sin bloques, impuestos, cargos fijos ni actualización de costos. Tarifa inicial e inversión en blanco.
- **Evidencia.** Comparación con un único caso de manual, cuatro simulaciones simplificadas y ausencia de verificación con mediciones. Los archivos del manual y varios límites de los consumos siguen pendientes de acceso. La base queda fuera del objetivo orientativo.
- **Operación.** El guardado local depende de la disponibilidad y cuota del navegador. El JSON es el respaldo portable. El prototipo se comprobó en Chromium Cloud, incluido el HTML portátil con red deshabilitada. Dispositivos Windows y Firefox requieren una comprobación de usuario adicional.

[Hipótesis](HIPOTESIS.md) · [Consultas pendientes](CONSULTAS_PENDIENTES.md)
