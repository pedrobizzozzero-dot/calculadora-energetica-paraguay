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


## Datos de V0.3

| Ruta | Uso |
|---|---|
| `proyecto.modoTermico` | `ambientes` para proyectos nuevos. `global` para zona única. Los archivos anteriores sin modalidad usan `global`. |
| `proyecto.ambientes` | ID, nombre, tipo informativo, grupo, área útil m², altura m, nivel, ocupantes, perfil y piso sobre terreno m². Sin piso explícito, planta baja usa área útil y planta superior usa cero. Grupo vacío crea una zona propia. |
| `proyecto.climaUbicacion` | Ubicación para la que se confirmó la estación. Cambiar texto de ciudad no sustituye el clima. |
| `escenario.muros/cubiertas[].ambiente` | ID de recinto. Las aberturas siguen asociadas al muro y heredan recinto y orientación. |
| `aberturas[].alcanceSolar` | `vidrio` aplica la fracción de vidrio. `conjunto` aplica el factor de ficha a toda la abertura. |
| `cubiertas[].entretecho/factorEntretecho` | Condición del conjunto y multiplicador solar útil en presencias de entretecho. Usa U total ingresada. El campo de cielorraso es descriptivo; se representa mediante las capas del sistema. |
| `escenario.particiones` | Origen/destino, área m², sistema o U, caudal bidireccional interior L/s. Una fila por superficie de contacto. |
| `escenario.aire`, `aireAmbientes` | Ingreso exterior (directo o mecánico) e infiltración. Unidad L/s, m³/h o ren/h. Mínimo de diseño L/s solo informativo. La ficha de ambiente reemplaza aire general del recinto. |
| `escenario.climas` | Cada equipo se vincula por `ambiente` al ID estable. `zona` permite recuperar archivos anteriores. Incluye `marca`, `modelo`, `potenciaNominal` eléctrica en kW, `capacidad` térmica en BTU/h o kW, `unidadFrio` y `eficienciaFrio`, COP de calor, cantidad, horario y consigna. `dias` indica 0 domingo a 6 sábado, con siete días si falta. El turno pertenece al día de inicio. `habilitado: false` conserva una ficha desactivada. |
| `escenario.ventiladores` | Equipos de circulación interior. Potencia W, cantidad, perfil y ambiente opcional. |
| `escenario.acs.tipoACS/usuarios/origenSolar` | Sistema elegido, usuarios opcionales y procedencia de la fracción solar. El aporte efectivo sigue expresado de 0 a 1. |
| `biblioteca.convencional`, `biblioteca.aberturas` | Referencia provisional editable y catálogo de aberturas. |
| `resultado.*.zonas` | Demanda ideal anual `frioIdeal` y `calorIdeal`, energía entregada `frio` y `calor`, `electricidad`, capacidad, pico ideal `picoDemandaW` y horas programadas, de funcionamiento y fuera de consigna. Cada grupo comunicado reporta sus indicadores una vez. |

V0.3 conserva el esquema JSON 1 y añade campos opcionales. El modo por ambientes guarda como versión de motor `experimental-0.3.0`. El proyecto global sigue aceptando entradas de V0.2, con la diferencia de piso cuando se omite su superficie.

## Contactos térmicos

`proyecto.modoParticiones` opcional para ambos escenarios por ambientes. `estandar` omite los contactos conservando los datos. `avanzada` utiliza las particiones existentes. Sin clave se mantienen los contactos registrados y, si no existen, las zonas son independientes.

## Interfaz 0.4

El objeto opcional patron de cada escenario identifica muro y cubierta por id de sistema y ventana y puerta por índice de ficha filtrada por tipo. marco es un texto opcional descriptivo. Sin patron se adoptan los primeros sistemas existentes o los de referencia y las primeras fichas. La matriz no duplica datos. Escribe en muros y aberturas, utilizando ambiente y muro como claves, área bruta en m² y azimut en grados antes del giro. El WWR informativo divide el área de ventanas completas por el área bruta y excluye las puertas del numerador. En el resumen opaco se descuentan ambos tipos de hueco.
