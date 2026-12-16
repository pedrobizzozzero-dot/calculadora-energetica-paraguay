# Banco V0.9a.1 · Reproducción y unidades

Ejecutar en la raíz de calculadora con Node 24, Python 3.12 con NumPy 2.3.5 y pandas 3.0.1, y EnergyPlus 25.1.0-68a4a7c774 en PATH. Las dependencias son solo del diagnóstico. Se usan los archivos locales hermanos del repositorio, clima con el EPW original de Asunción 862180 de 2007–2021, ep08/meteo y ep09a/campana con JSON, IDF y SQL de V0.9a. No se distribuyen libros ni series meteorológicas. Los resultados horarios se guardan fuera de Git en ep09a1. El registro previo y su complemento identifican las intervenciones.

```
python investigacion/v09a1/banco.py
python investigacion/v09a1/controles.py
python investigacion/v09a1/medir.py
python investigacion/v09a1/contrastes.py
python investigacion/v09a1/almacen_chapa.py
python investigacion/v09a1/informe.py
node --test tests/*.test.cjs investigacion/v06/*.test.cjs investigacion/v07/*.test.cjs investigacion/v08/*.test.cjs investigacion/v09a/*.test.cjs
```

El primer comando reutiliza resultados terminados con el mismo IDF tras comprobar versión, SHA-256 del EPW y del IDF original. Sin caché lanza 25 ejecuciones. No es necesario ejecutarlo para leer los entregables. El IDF inicial de AS30 sin retorno avanzado se conserva como AS30-instrumentacion. Los 22 avisos de los resúmenes finales corresponden a construcciones sin usar. El ERR de ASM añade la advertencia de salida de cielo no generada. Se conserva su solicitud original para reproducir exactamente el registro.

## Diccionario de resultados

- simulaciones.csv identifica base, huellas y avisos del resumen final de EP. regresion-c2.csv contiene residuo absoluto acumulado en kWh y máximos en W. El error es reproducción menos histórico. Una celda vacía indica que no hay control de ese estado o que el indicador no aplica. Los 65 ensayos se ejecutaron con 65 aprobados, sin omisiones. Los demás controles son aserciones de integridad de lecturas y balances, sin alterar límites de aceptación.
- optica.csv usa áreas en m² y energía en kWh. Las bandas se definen con el coseno de incidencia a 15 minutos. haz y dif son incidentes. directa y difusa son transmitidas. f es fracción de transmisión. neto incluye intercambio térmico. sol es ganancia solar C2 antes de distribuirla. retorno es la salida avanzada de onda corta. No sumar retorno_inicial al retorno. perimetro.csv compara superficies antes y después. wwr.csv escala las componentes de AS30 y verifica la suma observada de cada área.
- medidas.csv y acoplamiento.csv usan Δ = caso menos base. Clima equivale a frío/3,2 + calor/3,0 en kWh eléctricos sensibles. Ahorro porcentual usa solo ese consumo. Los criterios históricos sobre energía final común están en pares.csv de V0.9a. P y C designan parcial y continuo. SUP es adiabática de ε=0,9 y h=7,692, SUP3 tiene h=3. MIX es solo mezcla, TAB solo conducción y H3 ambas con h=3. PAQ-SUP es el paquete sin conexión con superficies de SUP. En C2 el control de mezcla anula el área conductora y mantiene los contactos de aire.
- caras.csv usa W/(m²·K) para h y kWh para flujos anuales. Las columnas abs integran valores absolutos horarios. El intercambio se cuenta una vez por par. La convección es positiva hacia la cara. zonas.csv y zonas-c2.csv dan kWh por zona, positivos cuando ingresa calor por contacto. En EP los reportes de mezcla se suman por zona. No se atribuyen a pares sin instrumentación individual.
- periodos.csv usa °C para Ts exterior, Ti interior y t de aire. Las energías son kWh térmicos por intervalo acumulado anual. q entra al recinto, conv e ir a la cara exterior y alm es almacenamiento informado. almacenamiento.csv contrasta alm con solar + conv + ir − q. E-ASM identifica Euler. semanas.csv usa hora civil inicial y bloques desde el 1 de enero, con el último bloque de un día. Se utiliza un año sintético no bisiesto.
- El [modelo simple de ventana de EP](https://bigladdersoftware.com/epx/docs/25-1/engineering-reference/window-calculation-module.html) documenta la relación entre g, U y τ. La fuente nacional se identifica en [el informe](README.md). En la [publicación PNUD](https://arke.com.py/wp-content/uploads/2023/06/Libro-Eficiencia-Energetica_compressed-comprimido.pdf#page=76) se verificaron directamente las dos imágenes en la copia local.
