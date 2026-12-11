# Diccionario de datos V0.1

Los datos iniciales se cargan con scripts clásicos para permitir la apertura local. La interfaz lee y genera JSON, y los resultados tabulares se exportan como CSV UTF‑8. La fuente de verdad de los predeterminados originales son los archivos de `data` y `casos`. El CSV meteorológico y los CSV de revisión se pueden regenerar.

| Ruta o grupo | Contenido y unidades | Relaciones |
|---|---|---|
| `proyecto.id/nombre/ubicacion/zona` | Identidad, nombre, lugar, zona bioclimática | El ID identifica guardados locales; la zona no asigna clima automáticamente. |
| `proyecto.construida/util/climatizada` | m² | Intensidad sobre construida; nodo sobre útil; climatizada ≤ útil. |
| `proyecto.piso/altura/volumen/niveles/rotacion` | m², m, m³, entero, grados | Volumen nulo usa útil × altura; norte 0°; niveles es metadato. |
| `proyecto.consignaFrio/consignaCalor` | °C | Deben quedar ordenadas. |
| `personas/sensibleDespierto/sensibleDormido` | personas, W/persona, W/persona | Se multiplican por los perfiles de presencia. |
| `proyecto.perfiles.*` | 24 fracciones de uso de 0 a 1 | Índice 0 para 00:00–01:00. Climatización binaria. Despiertos + dormidos ≤ 1. |
| `tarifa/inversion/mantenimiento` | Gs/kWh, Gs, Gs/año | Tarifa e inversión nulas permiten resultados energéticos sin cotizar. |
| `escenario.muros/cubiertas` | ID, nombre, área m², azimut/pendiente °, sistema, absortancia/emisividad adimensional, h exterior W/(m²·K) | Muros brutos, cubiertas reales inclinadas. Sistemas por ID en biblioteca. |
| `escenario.aberturas` | Nombre, muro, tipo, área m², U W/(m²·K), fracción vidriada, SHGC, sombra | ID de muro para restar el hueco y heredar orientación. |
| `escenario.capacidad/uPiso/puentesWK` | kJ/(m²·K), W/(m²·K), W/K | Se aplican al nodo completo. |
| `escenario.infiltracion/higiene/mecanica/ventiladorW` | ren/h, ren/h, ren/h, W | Se distingue aire no controlado y ventilación. |
| `modoFrio/eficienciaFrio/modoCalor/eficienciaCalor` | Etiqueta de unidad, valor | Interpretación por `Motor.rendimiento`. |
| `escenario.luces/equipos` | cantidad, W de entrada, perfil, fracción sensible, control o etiqueta anual y energético | La etiqueta kWh/año es por unidad. Eficiencia de equipos es informativa. |
| `escenario.acs` | L/(persona·día), temperaturas °C, rendimiento o COP, fracción solar y energético | Servicio igual por defecto en los dos escenarios. |
| `biblioteca.materiales` | ID, nombre, λ W/(m·K), densidad kg/m³, calor J/(kg·K), espesor m, R m²·K/W, fuente y estado | Propiedades faltantes son nulas. Densidad y calor no fijan la masa efectiva. |
| `biblioteca.sistemas` | ID, U directa o capas en serie, Rsi/Rse y metadatos | En capas, R declarada de fila o material prevalece. |
| `biblioteca.equipos` | Plantillas con fuente y estado | Se copian al escenario al agregarse. |
| `clima` | ID estación, nombre, latitud y longitud °, UTC, elevación m, período, fuente, hash, suelo °C | 12 meses con 8760 filas de nueve campos; las horas se ordenan de 1 a 24 según EPW sin años bisiestos. |
| `clima.meses[*][*]` | T seca °C, rocío °C, HR %, presión Pa, GHI/DNI/DHI Wh/m², viento de origen °, viento m/s | Temperatura y radiación participan en V0.1; humedad, rocío, presión y viento quedan disponibles para revisión. |
| `ReferenciaManual` | Totales, área y cuatro usos publicados | Solo presenta comparación externa; el motor nunca la recibe. |
| `energia-py/proyecto` | Esquema 1, versión de motor, proyecto, base, propuesta, biblioteca, clima | Se valida al abrir. El motor actual vuelve a calcular el archivo y advierte si la versión es distinta. |

Los estados de datos son publicado, calculado, supuesto fundamentado, ilustrativo y pendiente de verificación. En la biblioteca se registran a nivel de material, conjunto o equipo. El registro de hipótesis y la ficha del caso documentan los orígenes de los demás grupos. Cada proyecto lleva sus copias de parámetros; editar un predeterminado no cambia proyectos guardados. [Hipótesis](revision-tecnica/HIPOTESIS.md)


## Datos de interfaz y comparación en V0.2

- `proyecto.tipologia` es informativo. `proyecto.piso` nulo deriva el área de piso de la construida al calcular.
- `proyecto.baseAutomatica` activa la generación de una base provisional al elegir el modo fijo. Los archivos legados sin esa marca conservan su base grabada. `proyecto.ensayo` identifica el parámetro, el índice del elemento cuando corresponda y el valor alternativo. El modo de estrategia aplica ese único cambio a una copia de la base.
- `sistemaPiso` y `aberturas[*].sistemaAbertura` son vínculos opcionales por ID. Si se usan, la U del sistema reemplaza a la entrada directa en el escenario calculado.
- `biblioteca.plantillas` contiene fichas opcionales de refrigeración, iluminación y ACS. Los electrodomésticos siguen en `biblioteca.equipos`. Al elegir una ficha se copian datos al escenario. Las fichas de refrigeración permiten guardar capacidad térmica y potencia nominal informativas.
- Tipo de cubierta, protección solar y nombre del vidrio documentan las elecciones. Los campos calculados siguen siendo pendiente, azimut, U, fracción vidriada, factor solar y sombra. El mismo esquema JSON 1 admite estos campos opcionales.
