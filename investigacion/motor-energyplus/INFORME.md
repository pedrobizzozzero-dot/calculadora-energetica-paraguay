# Por qué difiere la refrigeración en Luque

**Conclusión.** Conviene corregir el modelo físico y conservar la V0.3 como referencia. En la propuesta de Luque, el motor de un nodo calcula **3.342 kWh/año** de refrigeración sensible frente a **1.355 kWh/año** en EnergyPlus. Las dos primeras horas tras cada encendido explican el **98,9 %** de esa brecha. La separación aire–masa con sensor en el aire reduce el error de Luque un **74 %** en el prototipo, con la misma capacidad total. La mejora desaparece en otros recintos de la matriz y el prototipo todavía predice el signo equivocado al aislar la cubierta histórica. Estos resultados favorecen desarrollar el balance físico de superficies antes de incorporar una corrección estadística.

Se completaron **69 simulaciones** en EnergyPlus 25.1.0-68a4a7c774 sin errores severos y se alinearon **404.280 registros horarios**. Se compararon cargas sensibles ideales de recinto completo. Quedan disponibles las series horarias, mensuales y anuales, los flujos y el manifiesto de entrada. El ensayo de Luque se refiere al modelo de una zona usado para la comparación histórica con EnergyPlus. La evaluación habitual de Luque aplica 39/45 de superficie climatizada en la interfaz. El banco trabaja antes de ese prorrateo. Aplicarlo a ambos motores conserva los porcentajes de discrepancia.

![Refrigeración de Luque al iniciar el equipo y efecto anual de aislar una cubierta](resultados/arranque-y-cubierta.png)

## Equivalencia y controles

El laboratorio es un recinto de 5 × 4 × 3 m con 20 m² de cubierta horizontal. Se repiten 14 días sintéticos y se comparan los días 8 a 14. El suelo usa una temperatura de borde prescrita. Muros y cubierta usan una resistencia sin capacidad, con la misma U nominal y con películas prescritas donde se indica. El banco usa 8 W/m²·K interiores y 20 W/m²·K exteriores fijos cuando corresponde. Son valores de entrada del banco, declarados antes de comparar. Las demás caras son adiabáticas y conservan su intercambio superficial en EnergyPlus. En los casos físicos, las películas, la radiación, el intercambio aire–superficie y el acristalamiento se calculan en EnergyPlus. La única apertura de laboratorio es de 2 m² hacia el sur. En los pares anuales se usa Pettirossi 2007–2021 y se cotejan los calendarios, el mando y la consigna por marca horaria. EnergyPlus interpola la meteorología a sus subpasos, por lo que su temperatura exterior horaria media difiere 0,37 °C en promedio absoluto de la serie constante por hora de JavaScript. El control anual de borde prescrito comparte la señal aplicada a la envolvente y excluye el aire exterior para eliminar esa diferencia de forzamiento en la carga.

| Ensayo, días 8–14 | JavaScript V0.3 | EnergyPlus | Interpretación |
|---|---:|---:|---|
| Muro de 12 m², exterior caliente | 24,19 kWh frío | 24,19 | Verifica U·A·ΔT |
| Muro, exterior frío | 36,29 kWh calor | 36,29 | Verifica sentido del flujo |
| Cubierta EPS, 50 → 100 mm | 23,08 → 12,56 kWh frío | 23,08 → 12,56 | La conducción estacionaria responde igual |
| Suelo prescrito, 18 / 32 °C | 15,29 kWh calor / frío | 15,29 / 15,29 | Verifica el flujo con temperatura de terreno dada |
| Cubierta, solar opaco como temperatura sol-aire | 7,41 kWh frío | 7,41 | Misma expresión y señal sobre un plano horizontal |
| Cubierta, 400 W/m² difusos, película fija, IR residual | 7,41 kWh frío | 7,38 | Diferencia de 0,03 kWh al resolver la película y la irradiancia |
| Ventana, sin sol, incluye el muro anfitrión | 70,56 kWh frío | 63,72 | La U nominal con películas de referencia difiere de la U operativa del conjunto |
| Ventana con difusa | 12,94 kWh frío | 1,85 | El modelo simple trata la ganancia solar como calor instantáneo en el aire. EnergyPlus reporta 7,64 kWh transmitidos y resuelve la absorción y redistribución |
| Ventana con directa | 0,45 kWh frío | ≈0 | 1,47 kWh transmitidos según EnergyPlus. Cambian el ángulo, la distribución interior y la fracción que provoca carga |
| Ganancia convectiva de 300 W constante | 50,40 kWh frío | 50,40 | Cierre estacionario |
| Ganancia 600 W diurna, 0 % y 60 % radiante, control continuo | 37,80 kWh frío en ambos | 37,80 en ambos | Se conserva la energía semanal con este recinto y esta consigna |
| Infiltración, 0,03 m³/s nominal | 60,84 kWh frío | 62,13 | Diferencia de densidad de referencia y propiedades del aire |
| Ventilación, 0,03 m³/s nominal | 60,84 kWh frío | 58,24 | EnergyPlus realiza un caudal másico distinto con el mismo volumen nominal |

Con bordes y consigna prescritos durante un año entero, el caso de 50 mm dio 1.781,81 kWh de frío en JS y 1.781,83 en EnergyPlus. Con 100 mm dio 1.553,61 kWh en ambos. El R-C coincide con JS en este control. Las diferencias de calefacción fueron inferiores a 0,03 kWh en ambos pares. Los siete controles secos de régimen pasaron el umbral de aceptación predefinido de 0,5 % o 0,02 kWh. El caso neutro pasó el criterio de carga cero, con una diferencia de 2 °C en temperatura flotante por su inicialización y la falta de una vía de intercambio con el exterior. El caso de suelo verifica el balance con un borde conocido. Un modelo de terreno con difusión y geometría de cimentación queda fuera de ese control. Los ensayos de ventanas identifican una diferencia de formulación y de magnitudes medidas. La energía solar transmitida medida por EnergyPlus es una magnitud distinta de la ganancia solar efectiva SHGC.

## Qué explica la brecha de Luque

| Cambio aislado o contrafactual | Resultado para la propuesta | Efecto sobre la brecha histórica de 1.987 kWh |
|---|---:|---:|
| Usar el área de los muros rectangulares del IDF en JS | JS 3.337 kWh | −4 kWh |
| Aplanar también los faldones de 18° en JS, conservando U·A | JS 3.366 kWh | +29 kWh adicionales |
| Trasladar en EnergyPlus la capacidad total de 4,50 MJ/K al nodo de aire | EnergyPlus 2.873 kWh | −1.518 kWh, 76 % de la brecha original |
| Cambiar ese cálculo nodal de EnergyPlus a integración analítica | EnergyPlus 2.416 kWh | +457 kWh frente al contrafactual anterior |
| Desactivar el indicador meteorológico de lluvia en el IDF original | EnergyPlus 1.502 kWh | −147 kWh, con 1.549 horas marcadas como lluvia en el original |
| Fijar películas 8/20 W/m²·K sin lluvia, con IR activo | EnergyPlus 2.005 kWh | −503 kWh adicionales |
| Cambiar ambos motores de horario nocturno a continuo | JS 5.563 / EnergyPlus 3.478 kWh | La brecha anual pasa a 2.085 kWh y desaparecen los arranques diarios |
| Dos nodos en JS, consigna sobre el aire y aportes como convectivos | JS 1.873 kWh | −1.469 kWh, 74 % de la brecha original |
| Añadir al R-C la fracción radiante declarada en el IDF y enviar al nodo masa la solar de ventanas | JS 2.189 kWh | +316 kWh frente al R-C convectivo. Queda una reducción del 58 % frente al error original |
| Mismo R-C convectivo, sensor promedio ponderado por C | JS 4.511 kWh | +2.639 kWh frente al mismo R-C con sensor de aire |

Las reducciones se calculan contra pares concretos. El cambio de una hipótesis modifica el estado de partida de las siguientes. Cada reducción corresponde a su par y el resultado conjunto depende del orden de los cambios. En las dos primeras horas programadas, la propuesta consume 2.567 kWh sensibles en JavaScript y 602 kWh en EnergyPlus. El R-C con sensor de aire da 716 kWh. Con el caso base, la separación de nodos reduce la brecha absoluta del total en 75 %. El componente de arranque puede aislarse de las cargas sostenidas, que son importantes en funcionamiento continuo. El cambio nocturno → continuo aporta +2.221 kWh en JS y +2.123 kWh en EnergyPlus para la propuesta. La diferencia horaria de mando y consigna es cero en los pares alineados. Subsisten diferencias en la interpolación meteorológica, las capas y la distribución superficial, por lo que el IDF histórico es una reconstrucción aproximada. El caso tiene 53 m² de faldones en JS y una proyección horizontal IDF de 50,42 m². El contrafactual geométrico no altera la ubicación de huecos, el sombreado o la distribución solar dentro del IDF.

## Arranque, capacidad y sensor

Con la caja de laboratorio y 900 W de ganancias diurnas, trasladar en EnergyPlus la misma capacidad total de 450 kJ/K desde el aire a una superficie reduce el frío semanal de **48,31 a 28,11 kWh** con paso de cinco minutos. En las dos primeras horas pasa de **48,31 a 22,62 kWh**. Convertir el 60 % de la ganancia a radiante lo eleva a **37,33 kWh**, de los cuales **22,90 kWh** ocurren al arrancar. Mantener esa carga radiante y operar continuamente requiere **56,60 kWh**. JavaScript de un nodo da **31,30 kWh** en todos los casos nocturnos y **56,70 kWh** en continuo. El banco conserva el mismo calendario de la carga y del equipo.

Cambiar solo el sensor sobre el modelo de dos nodos también altera la respuesta. Con masa separada y aporte convectivo, el prototipo calcula **11,86 kWh** con sensor de aire y **42,99 kWh** con promedio ponderado por capacidad. El segundo exige acondicionar simultáneamente el aire y una porción de la masa para satisfacer la consigna promedio, de modo que puede exigir temperaturas del aire alejadas del confort. Es un contrafactual para identificar la influencia del sensor. Los resultados de arranque dependen de resolver el paso de control. En EnergyPlus con nodo agregado, el mismo experimento dio **59,30**, **57,99**, **48,31** y **41,50 kWh** con 60, 15, 5 y 1 minutos. En JS dio **29,68**, **31,00**, **31,30** y **31,43 kWh**. El error medio de temperatura cayó de 8,66 °C a 0,13 °C entre 60 y 1 minutos, con una diferencia residual de 10,08 kWh de refrigeración. El ensayo con consigna 24/28 °C y mando continuo produjo **55,16 / 57,29 kWh** en JS/EnergyPlus. Las diferencias de integración deben quedar registradas con cada comparación.

En evolución libre, al cambiar pareadamente de 225 a 450 y 900 kJ/K, el error horario medio de temperatura del modelo de un nodo frente al EnergyPlus de masa asignada al aire fue **6,96**, **2,84** y **0,85 °C**, respectivamente. La capacidad modifica las trayectorias de ambos motores. Estos tres casos representan masas distintas con la misma geometría y carga. El caso con superficie de 450 kJ/K dio 2,17 °C de error para un nodo y 10,16 °C para el prototipo. En transitorio nocturno con masa superficial, el error de energía del R-C subió de **3,19 a 16,25 kWh** con la carga convectiva y de **6,03 a 10,34 kWh** con la carga radiante. En el recinto anual de 50 mm con masa separada y borde equivalente, EnergyPlus calculó **792,61 kWh**, frente a **544,46 kWh** de un nodo y **228,49 kWh** del R-C con sensor de aire. Entre estas cajas, la pérdida de precisión muestra que el modo de acoplar el aire y la masa requiere más detalle. Queda especialmente pendiente representar los caminos radiativos entre superficies y la masa repartida en caras.

## Por qué cambia el efecto de aislar la cubierta

Subir de 50 a 100 mm de EPS reduce U de 0,687 a 0,374 W/m²·K. Con exterior permanentemente caliente, ambos motores bajan 10,52 kWh semanales. En una operación nocturna, una cubierta puede disipar calor si su superficie exterior se enfría por radiación infrarroja al cielo. El aislamiento también frena esa salida, además de frenar la entrada solar y la conducción diurna. La demanda anual depende del saldo y de si la salida coincide con la climatización, los arranques y el calor almacenado. Un incremento de frío anual puede coexistir con una baja de calefacción y de la suma anual de cargas.

| Pettirossi, misma caja, cambio 100 mm menos 50 mm | Δ frío JavaScript | Δ frío EnergyPlus |
|---|---:|---:|
| Borde sol-aire prescrito, continua | −243,67 kWh | −242,21 kWh |
| Borde sol-aire prescrito, nocturna | −9,05 | −56,30 |
| Cubierta exterior, h fija, emisividad 0,001 | −9,05 | −51,14 |
| Misma cubierta, h fija, emisividad 0,90, siempre seca | −9,05 | **+4,58** |
| Misma cubierta, h exterior variable, siempre seca | −9,05 | **+1,73** |
| Misma cubierta, h exterior variable y masa separada | −9,05 | **+14,81** |
| h variable con indicador de lluvia activado, masa nodal | −9,05 | **+20,61** |
| Propuesta Luque, IDF histórico | −170,80 | **+75,24** |

El paso aislado de IR residual a completo cambia el efecto del EPS en **55,72 kWh/año** en la caja. En la de 50 mm, la pérdida infrarroja exterior pasa de 13,78 a 9.755,70 kWh/año. La reconstrucción a partir de la temperatura de cielo y su película da 9.755,10 kWh/año de esa pérdida. Ese flujo se mide en la cara exterior y solo una parte afecta al recinto. Con IR fijo, variar la película seca cambia el efecto del EPS en −2,85 kWh/año. Introducir lluvia con h variable lo cambia en +18,88 kWh/año. El promedio de h exterior es 7,67 W/m²·K en seco y 182,89 al incluir las horas mojadas. El balance superficial de EnergyPlus usa una convección reforzada y temperatura de bulbo húmedo en superficies expuestas durante la lluvia. Excluir el indicador permitió aislar el IR y la convección seca. La serie original, con aviso de lluvia activo, se conserva en la comparación histórica. En el prototipo de Luque, el frío aún cae **46,54 kWh** al aislar. Separar aire y masa mejora magnitudes, pero se necesita representar el borde radiativo de cubierta para estudiar esta decisión de diseño.

## Factibilidad del modelo alternativo

El prototipo ejecuta dos ecuaciones de balance sensible por recinto. Si `Tₐ` es el aire y `Tₘ` la masa, con el forzante `B` en W igual a la suma de temperaturas de borde multiplicadas por su conductancia más todas las ganancias, las ecuaciones son:

```text
Cₐ dTₐ/dt = B − H Tₐ − Qᵣ + Hₐₘ(Tₘ − Tₐ) + QHVAC
Cₘ dTₘ/dt = Qᵣ + Hₐₘ(Tₐ − Tₘ)
```

`H` es la conductancia total hacia los bordes y `Qᵣ` es la parte radiante asignada en ese ensayo a la masa. `Cₐ = ρ cₚ V`, con 1,2 kg/m³ y 1.006 J/(kg·K), y `Cₘ = Ctotal − Cₐ`. Para el bloque de concreto que comparte el ensayo de EnergyPlus se usan 0,10 m, 1,4 W/(m·K), 2.300 kg/m³ y 900 J/(kg·K). Su área se calcula como `Cₘ/(ρmaterial cₚmaterial espesor)`. `Hₐₘ = área/(1/h + espesor/(2λ))` con `h = 3 W/(m²·K)`, la película de `InternalMass` en los IDF de laboratorio. La agregación histórica usa los mismos valores como hipótesis de modelado. Las ecuaciones se resuelven implícitamente en pasos de hasta cinco minutos. El termostato impone su consigna al aire y la potencia sensible corrige el balance de ese nodo. La prueba del sensor ponderado conserva la matriz física y cambia la variable regulada. Los controles de software verifican régimen, impulso y conservación de energía. El residuo energético horario máximo del prototipo fue 6,49 × 10⁻¹⁴ kWh. El modelo de producción y el prototipo pueden convivir como módulos JavaScript y se ejecutan sin dependencias en el navegador.

Los balances de aire y superficies y la convección en superficie mojada están descritos en la referencia de ingeniería de EnergyPlus 25.1. La comparación de modelos R-C de diferentes órdenes con selección por desempeño en ensayos separados sigue el enfoque de Bacher y Madsen. El prototipo tiene alcance experimental y se deriva de balances explícitos. [Documentación de EnergyPlus 25.1](https://energyplus.net/documentation) · [Balance exterior de EnergyPlus 25.1](https://bigladdersoftware.com/epx/docs/25-1/engineering-reference/outside-surface-heat-balance.html) · [Bacher y Madsen, 2011](https://doi.org/10.1016/j.enbuild.2011.02.005)

## Decisión técnica

**Corregir el motor físico actual mediante una alternativa independiente.** El siguiente nivel tiene un nodo de aire y al menos dos estados de superficie o masa, uno para envolvente expuesta y otro para masa interior. Permite aplicar la radiación corta donde se absorbe y calcular el intercambio infrarrojo de cubierta con cielo, aire y suelo. El término de película exterior debe ser explícito y reproducible, con una prueba de superficie seca y otra de superficie mojada. El alcance se justifica con tres observaciones numéricas. La conducción aislada concuerda con EnergyPlus, los arranques explican casi toda la brecha de la propuesta de Luque y el IR por sí solo invierte el signo de una sensibilidad anual. Una corrección multiplicativa no puede conservar los controles y corregir ambos signos: el motor sobreestima Luque y subestima la caja nocturna. Un metamodelo requeriría una muestra independiente que cubra clima, materiales, geometría y operación. Estos ensayos deterministas dejan esas opciones para después de validar la formulación física en más climas y geometrías concordantes.

La comparación evalúa calor sensible y control ideal. Quedan fuera la humedad, los equipos reales, la interacción detallada con el suelo y la validación con mediciones de edificios. Los avisos de EnergyPlus incluyen construcciones deliberadamente sin masa en los controles y solicitudes de variables no disponibles para ciertos recintos. El manifiesto registra sus conteos. La compatibilidad con el histórico se comprueba por mes y la alternativa se entrega para investigación.
