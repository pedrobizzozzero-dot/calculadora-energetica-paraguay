# Fundamentos del modelo térmico experimental para viviendas

**Informe técnico V0.6 · 13 de diciembre de 2026**

Ámbito de aplicación previsto · estimación comparativa de cargas sensibles en viviendas sencillas en Paraguay. Estado · investigación, sin sustitución del cálculo de la edición 0.5.

## 1. Qué necesita distinguir el cálculo

Un acondicionador puede enfriar rápidamente el aire mientras la losa sigue entregando calor. Obligar a todo el edificio a alcanzar la consigna en el mismo instante traslada parte de esa descarga al primer intervalo. Con clima cálido y radiación nocturna, una cubierta también puede perder calor hacia un cielo más frío que el aire. Aumentar el aislamiento afecta simultáneamente las entradas de día y la descarga nocturna. Hay que calcular la variación neta en el horario de uso. Una mejor coincidencia anual puede ocultar errores opuestos en estas trayectorias.

La comparación se estructura en tres niveles. Las soluciones cerradas comprueban ecuaciones y unidades. Los ensayos con forzantes prescritos permiten aislar mecanismos. Los edificios con capas y clima típico miden la discrepancia con otro simulador. La última etapa de contraste con mediciones queda pendiente.

### Alcance de las referencias

- [ISO 52016-1:2017](https://www.iso.org/standard/65696.html) y su [informe técnico de apoyo](https://www.iso.org/standard/65697.html) sirven de marco para separar zonas, temperaturas y necesidades de energía. Se consultaron las fichas públicas. Las ecuaciones y la discretización siguientes son propuestas del proyecto. No se verificó el articulado íntegro.
- El enfoque de [Bacher y Madsen, 2011](https://backend.orbit.dtu.dk/ws/portalfiles/portal/126769045/modelselection09.pdf) orienta la comparación entre redes de distinta complejidad. Aquí se fijan las propiedades antes de simular. No se identifican estadísticamente parámetros a partir de mediciones. El [estudio de discretización y acristalamiento, Energies 15, 1030](https://www.mdpi.com/1996-1073/15/3/1030) motiva comprobar conjuntamente la distribución de la masa y la representación del vidrio.
- La serie de comparaciones de masa ligera y pesada y evolución libre se inspira en [BESTEST, actualización de Neymark y colaboradores, tabla 5-1](https://publications.anl.gov/anlpubs/2020/05/158451.pdf#page=30). Se distingue este uso del procedimiento formal. El [manual de ASHRAE 140-2023, parte I, apartado 5](https://data.ashrae.org/standard140/140UsersManual-PartI-Final%20%28050825%29.pdf#page=28) identifica rangos de aceptación en A3 para los casos aplicables. La [adenda a](https://www.ashrae.org/File%20Library/Technical%20Resources/Standards%20and%20Guidelines/Standards%20Addenda/140_2023_a_20250829.pdf#page=3) precisa aspectos de las series temporales. Estos edificios, climas y umbrales de investigación son propios. No se acredita cumplimiento de Standard 140 ni de ISO 52016.
- [EDGE V3, parte 9.1, tabla A.33](https://edgebuildings.com/wp-content/uploads/2026/10/Part-9.1-%E2%80%93-EDGE-V3-Energy-Calculation-Methodology-1.pdf#page=27) recoge 370 000 J/(m²·K) en su planteamiento mensual. La capacidad que sigue la temperatura del aire durante un arranque necesita una justificación distinta. Se preservan los 100 000 J/(m²·K) del modelo R como antecedente. El banco no replica el indicador de certificación.
- Para la formulación se contrastaron los balances de [cara exterior](https://bigladdersoftware.com/epx/docs/25-1/engineering-reference/outside-surface-heat-balance.html) y [cara interior](https://bigladdersoftware.com/epx/docs/25-1/engineering-reference/inside-heat-balance.html) de EnergyPlus 25.1. Se explicitan a continuación las reducciones introducidas. Las propiedades sintéticas de [plan.py](plan.py) son hipótesis para experimentar, sin carácter de ficha local ni valor normativo.

## 2. Matriz de ecuaciones y trazabilidad

Potencias positivas hacia el recinto. T en °C salvo K explícitos, diferencias en K, t en s, Q en W, q en W/m², H en W/K, h y U en W/(m²·K), R en m²·K/W, C en J/K, C′ en J/(m²·K). Las áreas A son netas en m². En las expresiones discretas el superíndice anterior se designa con el sufijo 0. El código de las cuatro formulaciones está en [red.cjs](red.cjs).

| ID | Relación o algoritmo | Función y fundamento |
|---|---|---|
| T01 | R = Σ d/λ. C′ = Σ d ρ c. U = 1/(Rsi + R + Rse) | material, nodos, zonas. Conducción unidimensional y calor sensible. |
| T02 | Haire = ρa ca n V / 3600. Hg = Ug Ag | condiciones y Motor.hAire. Caudal constante en m³/s, sin recuperación. |
| T03 | Ca (Ta − Ta0)/Δt = B − H Ta + Qs | aire o Multizona.paso. Primer principio tras eliminar los nodos vinculados. |
| T04 | Tlibre = (Ca Ta0/Δt + B)/(Ca/Δt + H). Qs = limitar[(Tobjetivo − Tlibre)(Ca/Δt + H)] | aire. Consignas de aire seco y potencia sensible disponible. Frío negativo. |
| T05 | Cm (Tm − Tm0)/Δt = Hm (Ta − Tm) + Qrad | paso para A y B. Segundo balance del cuerpo efectivo. |
| T06 | δ = √[86400 λ/(π ρ c)] | activa. Profundidad de atenuación 1/e de una onda diaria en medio homogéneo semiinfinito. La extensión a capas es heurística. |
| S01 | I = DNI max(0, cos θ) + DHI (1 + cos β)/2 + 0,2 GHI (1 − cos β)/2 | Solar.posicion e incidente de la [edición anterior](../../src/solar.js). Haz solo con sol sobre el horizonte. Horizontal usa GHI. β es inclinación desde la horizontal. |
| S02 | Qg = Ag g s [f(μ) Idir + fd Idif] | condiciones, pasoVidrio. μ = cos θ. Idif incluye reflexión. R adopta ambos factores iguales a 1. |
| S03 | Qrad = Σ fj Qj. Qconv = Σ (1 − fj) Qj | condiciones. La suma recupera las ganancias en W sin crear energía. |
| X01 | Tsol = Te + α I / he. q = U (Tsol − Ta) | paso para R y A. Temperatura sol-aire sin término de onda larga explícito. |
| X02 | Tcielo,K = (IRh/σ)^(1/4). hj = ε Fj σ (Ts0,K + Tj,K)(Ts0,K² + Tj,K²) | tiempo, radiativo, exterior. Secante de Stefan–Boltzmann evaluada en la superficie previa. |
| X03 | h = hc + Σ hj. F = hc Tconv + Σ hj Tj + α I. qext = F − h Ts | exterior, ir. Balance exterior. El término térmico neto de onda larga es Σ hj (Tj − Ts). |
| X04 | qB = (F/h − Ta)/(1/h + R + Rsi). Ts = (F − qB)/h | paso para B. Equilibrio de la cara sin capacidad propia. |
| X05 | C′i (Ti − Ti0)/Δt = (Ti−1 − Ti)/Ri− + (Ti+1 − Ti)/Ri+ | reducir y recuperar para C. Temperaturas centrales en capas contiguas. Ri− y Ri+ suman las mitades que unen centros. |
| X06 | Tsi = (bi + 3 Ta + hri Tr + Qrad/ΣA)/(yi + 3 + hri). Tr = Σ(hri Ai Tsi)/Σ(hri Ai) | paso para C. Red radiante interior común con intercambio neto nulo. |
| E01 | Frío = Σ max(−Qs,0) Δt / 3 600 000. Calor con el signo positivo | ejecutar.cjs. La integral en J se convierte a kWh térmicos. |
| E02 | Eclima = Frío/3,2 + Calor/3. Efinal = Eclima + Eluz + Eaparatos | comparar.py. Electricidad en kWh. Se excluye la potencia metabólica del contador eléctrico. |
| E03 | Ahorro = 100 (1 − Efinal,medida / Efinal,inicial). Error = ahorro del candidato − ahorro EP | par. Puntos porcentuales al restar porcentajes. Cada modelo usa su propio inicial. |
| E04 | Residuo = ΔEalm/Δt − (Qaire + Qbordes + Qganancias + Qs) | paso. Se suman valores absolutos por intervalo para evitar cancelación. En C se resta el almacenamiento de cada rama del flujo de borde antes de comprobar el aire. |

### Cuatro representaciones

**R.** Se invoca el integrador original de [multizona.js](../../src/multizona.js) con una zona por llamada, sin acoplamiento. El almacenamiento es 100 000 veces el área del piso. Solar opaca con he = 20, ganancia del vidrio sin corrección angular. Los controles sintéticos y las entradas comunes se construyen fuera de la aplicación. El resultado de R en esta campaña es el del núcleo bajo esas condiciones, sin los restantes usos de un proyecto histórico.

**A.** El aire toma Ca = 1,2 × 1006 × V. El intercambio con la masa usa Hm = 3 ΣA, incluido mueble y excluido vidrio. Mediante D = Cm/Δt + Hm, la masa agrega Hm (1 − Hm/D) a H y Hm (Cm Tm0/Δt + Qrad)/D a B. Después del control se recupera Tm por T05. El aporte opaco se entrega al aire con U estacionaria y he = 25. La respuesta A−R combina la separación del aire, la película nominal y las ganancias. No se atribuye la diferencia completa a la masa.

**B.** Conserva el interior de A y cambia únicamente el tratamiento del exterior de muros y techo por X02 a X04. Un flujo de onda larga correcto es compatible con un desfase interior incorrecto. Falta el almacenamiento en la trayectoria de conducción.

**C.** Sustituye el depósito común por la capacidad de cada material. Se coloca un centro por capa, dos si d > 0,08 m y ρ > 500 kg/m³. Cada división conserva ΣR y ΣC′. En X05, el flujo entrante se escribe b − yT. Cruzar una resistencia r divide b e y por (1 + ry). Una capacidad añade C′/Δt a y y C′T0/Δt a b. La cara exterior arranca en (F,h), el piso en temperatura impuesta de 23 °C y el mueble en flujo posterior cero. Se recuperan los centros en orden inverso con (Tvecino + rb)/(1 + ry). El coste es lineal con los centros por zona.

En X06, hri = 1/Rsi − 3. Al escribir Tsi = pi + ui Ta + vi Tr se obtiene Tr = Σ[hri Ai (pi + ui Ta)] / Σ[hri Ai (1 − vi)]. Se sustituye esta relación en Σ 3 Ai (Tsi − Ta) y se resuelve el aire una sola vez por intervalo. La estrella radiante no almacena calor. Da un intercambio lineal aproximado sin factores de vista interiores detallados. El balance B−C abarca simultáneamente la trayectoria de almacenamiento y la redistribución superficial.

## 3. Condiciones exteriores y coherencia de las películas

Para los opacos se usan Rsi de 0,13 en muros, 0,10 en techo y 0,17 en piso. Rse nominal es 0,04 en aire exterior y cero en terreno prescrito. En B y C se emplea la resistencia sólida directamente. Si se partiera de una U documentada habría que descontar una vez ambas películas conocidas. Una resistencia sólida negativa o una U sin condiciones de ensayo exige revisión. Ug = 2,8 ya es global y se aplica una sola vez. Los coeficientes operativos del vidrio de EnergyPlus pueden diferir.

**Comprobación manual M-01.** En el control de 12 m², R = 0,83, Rsi = 0,13 y Rse = 1/25. La suma vale 1 y U vale 1. Con 10 K se obtienen 120 W y 20,16 kWh en 168 h. Agregar otra película exterior daría 115,38 W. En el patrón, el mortero de 15 mm, EPS de 50 mm y hormigón de 120 mm dan R = 0,015 + 1,25 + 0,08571 = 1,35071 y U nominal ≈ 0,671 W/(m²·K). Con α = 0,55 e I = 600 W/m², el incremento sol-aire es 16,5 K con 20 y 13,2 K con 25. El cambio afecta solo ese término.

Para cielo despejado u oculto se usa la radiación infrarroja horizontal horaria del EPW, con σ = 5,670374419 × 10⁻⁸ W/(m²·K⁴). Se comprobaron 8760 valores por estación dentro del intervalo de lectura de 100 a 700 W/m². Una cara horizontal ve cielo con peso 1. Para muro se usa (1/2)^(3/2) hacia cielo y el resto hacia entorno a Te, simplificación del reparto cielo, aire y terreno. Con 300 K de superficie, 280 K de cielo y ε = 0,9, el intercambio exacto instantáneo es −99,69 W/m². El signo expresa pérdida.

En seco, Tconv = Te. En el ensayo húmedo se aproxima el bulbo húmedo igualando entalpía del aire con la del aire saturado, con presión del archivo y punto de rocío. La razón de humedad es 0,62198 ps/(p − ps), ps = 610,78 exp[17,2694 T/(237,3 + T)] Pa. La entalpía aproximada es 1,006 T + w (2501 + 1,86 T) kJ/kg seco. Se busca por bisección desde el punto de rocío. Se mantiene hc = 20 en ambos lados del contraste, comprobado en la salida del techo. Este ensayo acota solo una representación de superficie mojada.

El diagnóstico lee precipitación líquida, imputa 2 mm cuando el código de tiempo observado indica precipitación con cantidad cero e interpola la cantidad hasta cada fin de paso. Se marca mojado desde 0,8 mm, siguiendo la lógica examinada en [WeatherManager.cc, versión 25.1](https://github.com/NREL/EnergyPlus/blob/v25.1.0/src/EnergyPlus/WeatherManager.cc) y [WeatherManager.hh](https://github.com/NREL/EnergyPlus/blob/v25.1.0/src/EnergyPlus/WeatherManager.hh). El registro horario difiere ligeramente. La retención de agua, el viento local, las obstrucciones al cielo, el enfriamiento evaporativo detallado y las propiedades ópticas húmedas siguen pendientes. La disponibilidad de un campo meteorológico no garantiza su precisión.

## 4. Ganancias y masa

La [referencia de ganancias internas de EnergyPlus](https://bigladdersoftware.com/epx/docs/25-1/input-output-reference/group-internal-gains-people-lights-other.html) permite separar las rutas de ganancia. Se ensayan 30 % radiante para personas, 60 % para luz y 30 % para aparatos. Se supone más intercambio radiativo y visible de la luminaria y mayor fracción convectiva en aparatos ventilados. El reparto de personas se refiere al calor sensible. Son supuestos exploratorios compatibles con perfiles agregados, sin caracterización de luminarias ni electrodomésticos. Se varían juntos en ±20 puntos. El control de 300 W es enteramente convectivo.

De la ganancia solar se asigna 90 % a las superficies porque el haz atraviesa el aire y se absorbe principalmente en sólidos. La parte restante aproxima la entrega rápida al aire ligada al vidrio y objetos ligeros. El factor g ya incluye la parte absorbida que entra en el local. Añadirla de nuevo duplicaría ganancias. En A y B la fracción radiante va a Tm. En C se distribuye uniformemente por área opaca y mobiliario. Se ensayaron 70 y 100 % como extremos. La distribución real depende del recorrido del haz.

Se toma como referencia el [módulo de ventanas de EnergyPlus](https://bigladdersoftware.com/epx/docs/25-1/engineering-reference/window-calculation-module.html). El ensayo angular representa una lámina sin absorción con índice n = 1,52. Sea v = √[1 − (1 − μ²)/n²]. Para cada polarización, rs = [(μ − nv)/(μ + nv)]² y rp = [(nμ − v)/(nμ + v)]². Se promedia (1 − r)/(1 + r) entre ambas y se normaliza a incidencia normal. Para difusa se integra 2μ f(μ) entre 0 y 1 con cien puntos medios. El uso de este factor sobre g es aproximado. Un vidrio selectivo o una protección geométrica requieren datos distintos. En el banco la sombra equivale a reducir g en ambas herramientas.

**Capacidad por materiales.** Para A y B se recorre desde el interior y se consume una profundidad diaria adimensional Σ d/δ ≤ 1, con fracción de la última capa. Se detiene antes de λ < 0,1 W/(m·K). El criterio evita atribuir a la sala masa situada detrás de un aislante, pero su corte es discontinuo. En C la posición surge de la red y se conserva toda la masa. Por ejemplo, 12 cm de hormigón de 2300 kg/m³ y 900 J/(kg·K) aportan 248 400 J/(m²·K). Cada mitad representa 124 200 J/(m²·K). La madera interior aporta 0,020 × 600 × 1500 = 18 000 J/(m²·K) de piso. Este mueble equivalente es una hipótesis separada de la partición adiabática.

La función desdeFicha reconoce capas con espesor, conductividad, densidad y calor específico. Devuelve el detalle faltante si encuentra solo resistencias o U. Los cuatro materiales de la biblioteca inicial carecen de los dos últimos datos. Las familias liviana, cerámica y losa de plan.py permiten calcular con supuestos visibles. Para una futura entrada simple, usar primero fichas completas y después una familia documentada con aviso de incertidumbre, preservando la R de origen y la posibilidad de revisión. Ante una composición desconocida sin equivalente verificable se conserva el cálculo histórico. La implementación experimental no asigna una familia nueva a ningún proyecto guardado.

## 5. Pruebas con solución cerrada

[exactos.py](exactos.py) calcula objetivos al margen del integrador. Para una capacidad con conductancia H, el escalón decae como exp(−Ht/C) y la respuesta compleja diaria es H/(H + iωC). Con H = 50 W/K y C = 1,8 MJ/K, el salto exterior de 25 a 35 °C deja el aire a 25,9516 °C tras una hora. Una onda de 10 K produce amplitud 3,5683 K y fase −1,20593 rad. Se contrasta con pasos de 5 y 30 segundos.

Para dos cuerpos aislados, la media ponderada se conserva y la diferencia decae con Hm (1/Ca + 1/Cm). Partiendo de 25 y 32 °C, con 72 y 1800 kJ/K y 90 W/K, al cabo de una hora se obtienen 31,6683 y 31,7333 °C. Al fijar el aire en 24 °C durante dos horas, el frío es [Ca (Ta − 24) + Cm (Tm − 24)(1 − exp(−7200 Hm/Cm))]/3 600 000 = 1,32234 kWh. En un ciclo de 22 horas libres y dos de control con 100 W continuos, el punto fijo devuelve la masa a 32,8804 °C y extrae 2,4 kWh por día. Se usa paso de un segundo.

La prueba refinada de dos cuerpos se realiza sobre A, compartida con B. La de C comprueba equilibrio, conservación de masa y resistencia, escalón y potencia limitada. Se agregaron después del contraste ensayos de perfil estacionario y relajación de capa en [capas.test.cjs](capas.test.cjs). Los controles estacionarios usan una rama común sin capacidad de pared. Su éxito no demuestra por separado la precisión transitoria de la cadena completa. La prueba temporal de cuatro frente a ocho pasos de [PROTOCOLO.md](PROTOCOLO.md) usa las formulaciones completas.
