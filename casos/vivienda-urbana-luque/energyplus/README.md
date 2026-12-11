# Corridas externas del Modelo U

EnergyPlus 25.1.0 (build 68a4a7c774). Se ejecutó el año TMYx con 4 pasos por hora y climatización ideal sensible. Se incluyen cuatro IDF con geometría rectangular propia, construidos desde los perfiles e hipótesis del caso. El modelo HIS se consultó como antecedente; sus archivos y materiales no se incorporan a estos IDF.

La cubierta horizontal equivalente conserva la conductancia de ambos faldones. La superficie de muros del par corto del rectángulo difiere de las áreas efectivas ingresadas en el motor. El vidrio tiene U y SHGC efectivo (producto de SHGC, fracción de vidrio y sombra), sin marco separado. R de capas opacas resta películas aproximadas de 0,17 m²·K/W. EnergyPlus resuelve película, radiación y distribución a superficies con sus propios algoritmos. La masa se aproxima mediante un objeto InternalMass dimensionado con la capacidad agregada. El terreno usa temperatura mensual y condición Ground simplificada. La infiltración y ventilación higiénica son dos caudales de aire constantes distintos; las cargas de ideal loads se prorratean igual que en JS para el área climatizada y se dividen por los COP del caso. La ACS eléctrica se toma de la ecuación de agua común a ambas comparaciones.

Cada archivo terminó con tres advertencias y cero errores severos. Las advertencias corresponden a temperaturas de suelo fuera del intervalo típico predeterminado (se usan los valores EPW), volumen de zona ingresado menor que el geométrico (usa 121,5 m³ basado en área útil) y actividad dormida de 55 W/persona, inferior al intervalo típico de reporte de confort. El perfil mecánico sin uso aparece en el diagnóstico. La comparación de confort no forma parte de esta corrida.

## Repetir

1. Descargá de la fuente el [ZIP climático de Pettirossi](https://climate.onebuilding.org/WMO_Region_3_South_America/PRY_Paraguay/AS_Asuncion/PRY_AS_Asuncion-Pettirossi.Intl.AP.862180_TMYx.2007-2021.zip) y extraé el EPW.
2. Instalá [EnergyPlus 25.1](https://github.com/NatLabRockies/EnergyPlus/releases/tag/v25.1.0). Desde la raíz, generá IDF y el control JSON con `node scripts/generar-energyplus.cjs casos/vivienda-urbana-luque/energyplus control.json`.
3. Ejecutá `energyplus -w pettirossi.epw -d salidas/base casos/vivienda-urbana-luque/energyplus/base.idf`. Repetí para `propuesta`, `propuesta-eps-cubierta-100mm` y `propuesta-vidrio-factor-060` cambiando tanto la carpeta de salida como el nombre del IDF. Inspeccioná `eplusout.err` y conservá `eplusout.sql`.
4. Ejecutá `python scripts/comparar_energyplus.py control.json salidas revision-tecnica/COMPROBACION_ENERGYPLUS.csv`.

El reporte híbrido expresa una comprobación cruzada, y las divergencias se describen en [VALIDACION.md](../../../VALIDACION.md).
