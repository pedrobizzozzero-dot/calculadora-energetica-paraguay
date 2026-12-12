# Revisión de interfaz 0.4 · Casa Patio

12 de diciembre de 2026 · prototipo local para revisión. Las ecuaciones físicas se mantienen en la versión experimental 0.3.1. La línea de particiones y los ensayos previos se preservaron en un commit separado. No se ejecutaron ensayos nuevos de EnergyPlus para esta etapa.

## Resultado reproducible

Desde Datos generales pulsar Cargar vivienda de ejemplo o abrir [el proyecto](../casos/vivienda-80.json) mediante Abrir → Importar JSON. Estación Pettirossi 2007–2021, una planta a 2,70 m, cuatro personas, modo estándar, giro 0°. El caso histórico se conserva en Casos de estudio.

| Control | Resultado |
|---|---:|
| Perímetro | 36 m |
| Fachadas brutas | 97,20 m² |
| Ventanas con marco | 12,80 m² |
| Puertas | 3,80 m² |
| Opaco neto | 80,60 m² |
| WWR de ventanas | 13,1687 % |
| Área útil y construida idealizada | 80 m² |
| Área climatizada | 64 m² · 80 % |
| Volumen interior | 216 m³ |
| Energía convencional | 5352,5952 kWh/año |
| Energía propuesta | 3993,3715 kWh/año |
| Ahorro conjunto | 1359,2237 kWh/año · 25,3937 % |
| Intensidad propuesta sobre área construida | 49,9171 kWh/(m²·año) |

La propuesta tiene 158,50 y 155,75 horas fuera de consigna en los dormitorios y 292,25 en el recinto integrado. Revisar primero los picos de arranque y la disponibilidad. Las horas por zona pueden coincidir y no representan horas distintas de la vivienda. El ahorro calculado no garantiza servicio equivalente. La referencia de Luque y las fichas sin verificación comercial son provisionales. No se calcularon energía virtual ni certificación.

## Pruebas efectuadas

- Node.js en Windows. Pasaron 37 pruebas, incluidas las 34 anteriores y tres nuevas. Se cotejaron relaciones entre ambientes, muros, aberturas, equipos y cubiertas. Se probaron superficies inválidas, tramos múltiples, eliminación con dependencias y actualización de la geometría común. El motor sigue reproduciendo Luque global (3908,61 y 3016,71 kWh/año) y el multizona anterior (3787,91 y 2982,49).
- Chrome sin red con Playwright. Recorrido de cinco etapas con ventanas de 1440 × 960 y 390 × 844 píxeles, sin desbordamiento de página. Las tablas conservan desplazamiento interno en pantallas angostas. Se ensayó un cambio de longitud de 4 a 5 m, rechazo de ventana de 45 m² y corrección a 3 m². Se cargó el ejemplo nuevamente y se verificaron guardado, reapertura y descargas de proyecto y memoria. Se importó el JSON entregado y se volvió a abrir Luque por ambientes.
- Se ejecutaron las simulaciones aisladas. El grupo de climatización redujo 584,22 kWh/año, ACS 407,44, cubierta 195,91, iluminación 158,16, muros 56,75 y aberturas 0. No sumar por interacción entre cargas. Para separar parámetros dentro de un grupo usar Una estrategia individual.
- Ayuda integrada, HTML portátil y fuente local, Montserrat local, guía descargada, 14 apariciones de imágenes y 13 páginas A4 de PDF revisadas. Las capturas se hicieron en la aplicación operativa. La revisión de impresión detectó una página sobrecargada y se separó la matriz. El tamaño móvil fue emulado. Queda probar en teléfonos físicos, Safari, Firefox y con lectores de pantalla.

## Observaciones de uso y siguientes comprobaciones

- Se unificaron climatización y otros consumos, se redujo el registro de ambientes y se agregó navegación con Tab o Enter en la matriz. Las marcas de etapa indican presencia de información, no conformidad. Falta validar la experiencia con profesionales externos.
- La matriz guarda m². Si cambia la altura hay que revisar las áreas y la cubierta. El botón de terreno restablece todos los pisos de planta baja al área útil. El piso usa una U común, los contactos con el terreno se indican por ambiente. No se reconstruye una planta a partir de áreas ni se deducen aleros o sombras.
- Los predeterminados de muros, cubiertas y aberturas se aplican a nuevos registros. Los existentes se editan por tramo. Las fichas de abertura se eligen por posición dentro de cada tipo. Revisar la selección tras reemplazar una biblioteca. El nombre del marco es descriptivo. El factor solar y la fracción vidriada son datos de cálculo.
- Cargas generales se distribuyen según el método existente. Electrodomésticos y luminarias admiten ambiente, ACS se mantiene común. La simplificación estándar requiere más validación con escenarios y tipologías locales. Ver [particiones](PARTICIONES.md).
- Guardar se limita al almacenamiento local del navegador. Exportar JSON antes de sustituir un proyecto. El modelo sensible no dimensiona equipos ni calcula confort higrotérmico o facturas reales.

## Recursos y procedencia

El [logo original](https://www.paraguaygbc.org/LOGO-PGBC.png) se incorporó sin alteraciones. La paleta sigue los valores aproximados del encargo. Montserrat se distribuye con [licencia OFL](../recursos/OFL.txt). El uso de la identidad de referencia en el prototipo no implica aprobación institucional. Las fichas térmicas se documentan en [Fuentes](../FUENTES.md). La planta es una reconstrucción didáctica del encargo, sin espesores. El hueco exterior se indica esquemáticamente y no se especifican puertas interiores.
