# Banco de dos zonas acopladas

Este banco compara una transferencia aislada entre dos zonas con un cálculo manual y EnergyPlus 25.1.0. Dos recintos de 4 × 4 × 3 m comparten una partición de 12 m². Los demás límites son adiabáticos. Cada recinto recibe 400 W convectivos constantes. El recinto A está a 24 °C y B a 28 °C, sin restricciones de capacidad.

La resistencia de la capa es 0,50 m²·K/W. El intercambio convectivo es 3 W/(m²·K) por lado. La conductancia aire a aire es 12/(0,50 + 2/3) = 10,2857 W/K y se transfieren 41,1429 W desde B hacia A. En 31 días, A requiere 328,2103 kWh sensibles de frío y B requiere 266,9897 kWh. La prueba M02 reproduce esos valores con el solucionador implícito.

EnergyPlus devolvió 328,2404 y 266,9596 kWh. Las diferencias correspondieron a +0,0092 % y −0,0113 % por zona, con la misma suma de 595,2 kWh. La simulación terminó con cero errores severos y un aviso de ausencia de masa constructiva, condición elegida para aislar la transferencia estacionaria. Se usó absorptividad térmica de 0,001 para reducir el efecto infrarrojo. Este banco establece concordancia en un problema estacionario de conducción acoplada; la dinámica de una vivienda real requiere contrastes adicionales. [Resultados](COMPARACION.csv)

## Repetir

1. Ejecutá `python scripts/banco_energyplus.py generar casos/banco-dos-zonas/banco.idf` desde la carpeta raíz.
2. Descargá el [archivo de Pettirossi](https://climate.onebuilding.org/WMO_Region_3_South_America/PRY_Paraguay/AS_Asuncion/PRY_AS_Asuncion-Pettirossi.Intl.AP.862180_TMYx.2007-2021.zip), extraé el EPW e instalá [EnergyPlus 25.1](https://github.com/NatLabRockies/EnergyPlus/releases/tag/v25.1.0). El archivo calendario se usa para ejecutar enero. Las superficies adiabáticas y sin sol evitan imposiciones de clima exterior.
3. Ejecutá `energyplus -w pettirossi.epw -d salidas-banco casos/banco-dos-zonas/banco.idf`.
4. Ejecutá `python scripts/banco_energyplus.py leer salidas-banco/eplusout.sql casos/banco-dos-zonas/COMPARACION.csv`.
