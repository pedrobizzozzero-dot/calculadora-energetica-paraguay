# Calculadora Energética para Viviendas en Paraguay · V0.9a experimental

Abrir [Calculadora-experimental-V09a.html](Calculadora-experimental-V09a.html) directamente en el navegador. En **Sistemas constructivos** se puede activar la referencia paraguaya experimental **PY-ENV-09a-1**, añadir sus sistemas o crear un producto comercial. El proyecto abre con la referencia histórica salvo que se haya guardado con la experimental. La opción histórica conserva horarios EPW y su biblioteca asociada. En la opción experimental los horarios de climatización y ganancias de la evaluación C2 se leen en hora civil UTC−3. Se conservan geometría, estación, orientación y superficies de huecos. La referencia descrita se aplica a base automática. Con dos escenarios personalizados se puede cambiar la geometría o el WWR y comparar alternativas.

- Usar **Sistemas constructivos** para asignar un sistema precargado. Para cambiar espesores consultar si el sistema admite escalado. En unidades huecas equivalentes, consultar resistencia y masa del espesor específico.
- En **Añadir producto comercial** cargar espesor de núcleo y U o λ cuando esté disponible. Indicar si U incluye películas, y si hay dos caras de acero. Las densidades y calores específicos faltantes se completan por familia. Si la ficha da reflectancia, usar la absortancia indicada al asignar la superficie exterior. El SRI queda guardado sin conversión. Para caras y montajes de fabricación especiales, usar edición por capas.
- La **Biblioteca técnica** permite editar las capas, materiales y aberturas y exportar el JSON. La base histórica dispone de sus controles de edición habituales. Tras elegir la base experimental, los sistemas identificados por `py09-` se pueden ajustar individualmente. Las propiedades de la ventana convencional son provisionales.
- La referencia conserva base de piso, servicios y otros usos del flujo histórico. En Resultados se muestran energía anual de la aplicación y, por separado, frío y calor térmicos y electricidad sensible. Para revisar la versión de referencia completa de V0.8 abrir su propio HTML. Las alertas de servicio siguen vigentes.
- Para climatización parcial con contactos significativos, declarar tabiques y mezcla justificada en modo avanzado. La aplicación también permite mantener los contactos registrados y volver a modo estándar. Un ambiente de servicio puede ser libre.

## Lectura

- [Informe técnico portátil](Informe-tecnico-V09a.html)
- [Protocolo](PROTOCOLO.md), [matriz de casos](matriz.csv), [propiedades editables](propiedades.json) y [evidencia](evidencia.csv)
- [Comparación anual](resultados/anual.csv), [mensual](resultados/mensual.csv), [pares](resultados/pares.csv), [estrategias](resultados/estrategias.csv) y [control de criterios](resultados/criterios.csv)
- [Sensibilidad](resultados/sensibilidad.csv), [particiones](resultados/particiones.csv), [control de planta](resultados/geometria.csv), [alertas](ALERTAS-TECNICAS.md) e [incumplimientos](resultados/incumplimientos.csv)
- [Decisión óptica](DECISION-OPTICA.md), [contraste histórico](resultados/optica-historica.csv) y [continuidad](CONTINUIDAD-V09b.md)

## Reproducción

Desde la raíz de la calculadora, usar Node.js 24 o posterior y Python 3.11 o posterior. EnergyPlus 25.1.0 y EPW TMYx originales son necesarios para repetir las simulaciones. Los archivos meteorológicos y las series horarias permanecen fuera de Git. `--leer-ep` solo reutiliza un resultado cuya firma IDF, EPW y versión de EnergyPlus coincida.

~~~powershell
node investigacion/v09a/construir.cjs
node --test tests/*.test.cjs investigacion/v06/*.test.cjs investigacion/v07/*.test.cjs investigacion/v08/*.test.cjs investigacion/v09a/*.test.cjs
python -B investigacion/v09a/ejecutar.py --energyplus 'C:/EnergyPlusV25-1-0/energyplus.exe' --fase desarrollo
node investigacion/v09a/historico.cjs
python -B investigacion/v09a/ejecutar.py --energyplus 'C:/EnergyPlusV25-1-0/energyplus.exe' --fase comprobacion
python -B investigacion/v09a/verificar_planta.py ../ep09a/campana/RES ../ep09a/campana/RES-P
python -B investigacion/v09a/analizar.py
python -B investigacion/v09a/zonas.py
python -B investigacion/v09a/publicar.py
python -B investigacion/v09a/paquete.py
~~~

`historico.cjs` requiere la carpeta recuperada `../ep08`. La prueba de navegador usa Chrome o Edge con Playwright. En el entorno recuperado, la versión de Playwright con greenlet incluido requiere Python 3.12. Ejecutar `python -B investigacion/v09a/navegador.py --canal chrome` desde la raíz.
