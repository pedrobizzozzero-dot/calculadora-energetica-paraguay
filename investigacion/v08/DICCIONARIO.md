# Biblioteca, ecuaciones y diccionario · Anexo C

## C.1. Biblioteca de ensayo

En Sistemas constructivos se pueden añadir nueve fichas mediante una acción opcional. Los materiales se cargan con las fichas. Las superficies existentes conservan su selección y acabado. No se sobrescriben identificadores con cambios del usuario. Se mantiene la posibilidad de editar materiales o usar una transmitancia directa. En una pieza hueca deben preferirse una resistencia de conjunto y una masa superficial respaldadas por el fabricante.

| ID | Capas del exterior al interior, mm | U de cálculo, W/(m²·K) |
|---|---|---:|
| py08-s1 | Revoque 15, cerámica hueca 120, revoque 15 | 2,059 |
| py08-s2 | Revoque 15, ladrillo común 120, revoque 15 | 2,500 |
| py08-s3 | Revoque 15, bloque de hormigón 140, revoque 15 | 2,8125 |
| py08-s4 | Revoque 15, EPS 50, ladrillo común 120, revoque 15 | 0,559 |
| py08-s5 | Hormigón armado 120, revoque 15 | 4,473 |
| py08-s6 | Teja 20, tejuelón 50 | 4,592 |
| py08-s7 | Acero pintado 0,6 | 7,142 |
| py08-s8 | Acero pintado 0,6, lana 50, yeso 12 | 0,702 |
| py08-s9 | EPS 50 contra terreno, contrapiso 80 | 0,623 |

**Publicado.** El [estudio de FIUNA sobre materiales de cubiertas](https://www.ing.una.py/wp-content/uploads/2020/09/POSTER-LV.2.pdf) identifica teja, tejuela y aislantes ensayados en Paraguay. La [tabla regional B.3 del proyecto brasileño](https://www.fundace.org.br/_up_arquivo/nbr_15220_desempenho_termico__1_.pdf#page=16) es el antecedente de las selecciones V0.7. El manual MUVH proporciona U de diseño. Ninguna de estas referencias demuestra la composición ni la prevalencia de las nueve fichas.

**Supuesto.** Los espesores, las propiedades de cálculo y los acabados de las fichas V0.8 son ilustrativos. Las propiedades equivalentes del bloque y la pieza cerámica hueca requieren ensayos locales por geometría y porcentaje de hueco. Se adoptan como guía α = 0,40 en muros, 0,55 en cubiertas y ε = 0,90 en ambos para superficies pintadas. Prevalece el acabado ingresado en cada cara. En metal sin recubrimiento debe comprobarse la emisividad. No se asigna radiación exterior al piso. Las resistencias de teja y chapa no representan una cámara ventilada.

**Calculado.** R = d/λ, capacidad por área = ρ c d y U nominal = 1/(Rsi + ΣR + Rse). Se emplean resistencias interiores de 0,13, 0,10 y 0,17 m²·K/W en muro, techo y piso. La exterior vale 0,04 salvo piso con cero. Ejemplo del muro común, R = 0,13 + 0,015 + 0,12/0,60 + 0,015 + 0,04 = 0,40 m²·K/W. La U es 2,50 y la capacidad de la capa de ladrillo 165.600 J/(m²·K). Las películas nominales se distinguen del balance superficial dinámico.

**Inferido.** Con U directa se calcula la resistencia residual una sola vez y se usa una familia de masa supuesta independiente de la U. Se avisa cuando faltan propiedades. El piso con capas y Rse nula se resuelve contra la temperatura mensual. Para la entrada por U se mantiene la aproximación de V0.7. El perímetro, la humedad del suelo y la profundidad real requieren comprobación en proyectos sensibles. No se infieren ρ ni c de la U. En una biblioteca importada sin datos suficientes de un material desconocido se interrumpe C2 y se conserva la consulta histórica.

## C.2. Matriz de ecuaciones

Se conservan las relaciones físicas C07 de la edición anterior. El contraste con el archivo meteorológico es horario, con pasos de 900 s y un diciembre de inicialización en el modelo simplificado. Se conserva la referencia de [radiación difusa de Hay y Davies](https://pvpmc.sandia.gov/modeling-guide/1-weather-design-inputs/plane-of-array-poa-irradiance/calculating-poa-irradiance/poa-sky-diffuse/hay-and-davies-sky-diffuse-model/) y la [referencia de vidrio simple de EnergyPlus](https://energyplus.net/assets/nrel_custom/pdfs/pdfs_v25.1.0/EngineeringReference.pdf#page=304).

| Relación heredada | Definición |
|---|---|
| C07-1 · Capas | R = d/λ, C′ = dρc. Número de centros n = mínimo entre 12 y el entero superior de 3d/δ, con δ = √(86400λ/(πρc)). Cada centro conserva R/n y C′/n. Tramos de resistencia residual con capacidad nula. |
| C07-2 · Clima | Entre la muestra previa y la actual se interpola linealmente temperatura e infrarrojo al fin del subintervalo. Para el Sol de C2 se usa el centro de cada subintervalo. GHI = DHI + DNI máximo(0, cos θz). No se interpola el haz normal. |
| C07-3 · Difusa | A = mínimo(1, DNI/I₀), I₀ = 1367 [1 + 0,033 cos(2π día/365)] W/m². A la difusa isotrópica se suma DHI A [μ/máximo(cos θz, 0,08716) − (1+cos β)/2] con el Sol sobre el horizonte. μ es coseno positivo de incidencia, β inclinación desde horizontal. El límite evita dividir por valores cercanos a cero. |
| C07-4 · Vidrio | J = Idir f(μ), K = Idif fd, con Fresnel relativo a la normal en lámina de índice 1,52 y fd como promedio hemisférico. Qg = Avid g (J+K). La protección se incluye en g. La transmitancia τ se calcula según las cuatro correlaciones 7.141–7.144 del manual de EnergyPlus 25.1, interpolando para U entre 3,4 y 4,5 y limitando entre cero y g. |
| C07-5 · Reparto | Se asigna Avid τ J al piso cuando existe. La transmisión restante se reparte en proporción al área de caras del modelo, incluido mobiliario equivalente. El resto Qg − Avid τ (J+K) va al aire. En C0 la transmisión óptica se estima solo para el diagnóstico y se reparte el 90 % de Qg a todas las caras. |
| C07-6 · Interior | En C2, hr = ε/(2−ε) σ (Ti+Ta)(Ti²+Ta²) entre grises de ε = 0,90, con temperaturas anteriores en kelvin. Se usa como coeficiente de intercambio con la estrella radiante de capacidad cero. La convección interior vale 3 W/(m²·K). C0 y C1 usan hr = 1/Rsi − 3. |
| C07-7 · Interconexión | H = U A + ρa ca V̇. Qa = H (Tb−Ta) y Qb = −Qa. Se resuelve el sistema de aire simultáneamente después de condensar las cadenas de capacidad. El tabique es resistivo. En el banco se emplean R de 0,25 y dos películas nominales de 0,13, con caudal de mezcla simétrica entre 0 y 25 L/s. La aplicación usa los U, áreas y caudales existentes. |
| C07-8 · Terreno | El cálculo por capas de suelo aplica la diferencia entre el terreno mensual y los 23 °C del banco como traslación temporal de la referencia de temperaturas. Se restituye la referencia antes del paso siguiente. No existe una segunda resistencia de aire exterior en contacto con el suelo. |
| C07-9 · Control | Se limita la potencia requerida para alcanzar la banda entre consignas a la capacidad disponible por turno. La electricidad es la suma de frío y calor divididos por su rendimiento. En el banco COP de 3,2 y 3. Los proyectos usan sus rendimientos originales. Para varios equipos simultáneos se conserva la media de inversos ponderada por capacidad. |

| Código | Definición |
|---|---|
| S08-1 | Durante el servicio, d = máximo(0, T − Tfrío, Tcalor − T) en K para modos habilitados. Fuera del horario se excluye la observación. |
| S08-2 | Horas fuera = Σ Δt si d > 0,1 K. Desviación = Σ d Δt en K·h incluso si d ≤ 0,1. Δt = 0,25 h. Horas-zona se suman entre ambientes y pueden superar las del reloj. |
| S08-3 | Fracción fuera = 100 h fuera / h programadas. Severidad media = K·h / h programadas, en K. Dos pasos con d = 0,4 y 0,05 K dan 0,25 h fuera, 0,1125 K·h, 50 % y 0,225 K. |
| S08-4 | Recuperación es el tiempo al fin del primer paso dentro de banda tras el encendido. Se cuenta un turno censurado si termina antes y uno abierto si el año termina primero. La media usa los turnos recuperados. |
| S08-5 | Energía ideal de cada modo se calcula en una trayectoria independiente sin límite. No se suman solo diferencias positivas por paso. Con un equipo de 1,5 kW durante un cuarto de hora el máximo sensible teórico es 0,375 kWh si toda la potencia queda disponible. |
| E08-1 | Energía final = Σ consumos por uso. La nueva electricidad sensible sustituye ambos consumos históricos de climatización y actualiza la fuente electricidad por la diferencia. Ahorro = base − propuesta. Porcentaje = 100 ahorro/base si la base es positiva. |
| E08-2 | Banda prospectiva = [mínimo(ΔC1, ΔC2) − m, máximo(ΔC1, ΔC2) + m], m = máximo(10 kWh, 0,01 base C2). Se aplica por magnitud. |

## C.3. Diccionario de evidencia

| Archivo o campo | Interpretación |
|---|---|
| matriz, entradas y manifiestos | P es potencia en W, N es hueco norte, Dia indica servicio diurno. R es reserva, sufijo b intervención e i réplica ideal. Prefijo K es control seco y S indica SHR uno. Se incluyen JSON, IDF, versión, avisos y SHA-256. |
| anual, mensual y zonas | Período 0 anual. Frío y calor son entregas térmicas. Electricidad es climatización sensible y final incluye luz y aparatos. Las horas fuera en estas tablas se detectan sobre promedios horarios para conservar la comparación histórica. |
| servicio15 | Comparación por intervalo en zonas atendidas. T y MAE en °C y K durante el turno. Las columnas inicio_frio_kWh, resto_frio_kWh y análogas de calor son integrales térmicas. Pedido de frío es integral del predictor de EP, distinta del ensayo ideal. Saturación contabiliza pasos al menos al 99 % del límite. Exceso usa margen de 0,2 W por paso sin reemplazar la comprobación horaria de 0,01 W. |
| arranque, estratos y series | Ejemplo de las primeras siete horas del primer turno, clasificación de P1500 por rocío y fase y cinco series comprimidas. En series, energía por paso en J, temperatura en °C, demanda prevista en W y mando binario. |
| pares, marginal, incumplimientos y resumen | Error en puntos = estimado menos EP. Δ es intervención menos estado inicial. Un campo sin valor indica que la comparación no se aplica. La regla cumple_kWh se refiere al ahorro absoluto. V07 identifica evidencia anterior. |
| flujos | Mes cero agrupa el año. Las columnas solares de huecos solo aplican a P0 y N. Difusa incluye reflejada. El almacenamiento positivo representa carga. Un flujo interior positivo entrega calor a la zona. |
| humedad y materiales | Ensayos psicrométricos auxiliares por mes y año, y una fila por capa de sistema. Los retiros latentes son térmicos. Los datos locales pendientes figuran en los anexos A y B. |
| proyectos y navegadores | Comparación de C1 y C2 en los tres archivos históricos, y prueba sin conexión. En los CSV C2 de la aplicación los indicadores de servicio utilizan intervalos de 15 minutos. |
