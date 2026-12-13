# Protocolo previo de contraste · V0.6

13 de diciembre de 2026. Este documento, plan.py y matriz.csv constituyen la definición anterior a las nuevas simulaciones. Se guardan en un commit independiente. Las clases de material son hipótesis de laboratorio, nunca una modificación de la biblioteca o del caso convencional. El informe independiente y los resultados de la campaña V0.3 son información previa, no una muestra de control ciega.

## Hipótesis y modelos

- R. Un nodo de 100 kJ/(m²·K) por zona, sol-aire con divisor 20, factor solar constante y control de la edición 0.5. Aplicar su función de paso a las entradas del banco. El recinto entero se atiende sin prorrateo.
- A. Capacidad del aire igual a ρ cp V. Un único nodo de masa interior efectiva derivada de la profundidad diaria de las capas y reserva de mobiliario. Intercambio de 3 W/(m²·K) por superficie sensible expuesta. Conducción estacionaria y sol-aire con divisor 25. Fracciones radiantes y corrección angular común a A, B y C. El contraste A−R combina cambios. Separar el efecto de película con auditar05.cjs y el de distribución mediante sensibilidades.
- B. A más el balance exterior de cubierta y muros sin almacenar en la superficie exterior. Convección de 20 W/(m²·K) en seco y radiación explícita a cielo y entorno. La película exterior nominal se retira antes de recomponer el flujo.
- C. Mismo balance exterior y capacidades por capas, desde el exterior hacia el interior, con temperaturas superficiales y nodo radiante interior sin capacidad. Eliminar la masa efectiva agregada de A/B. No añadir 100 kJ/(m²·K). Control y aire iguales a los otros candidatos.

No se ajustarán parámetros contra resultados. Para A y B se suma la capacidad de los sólidos hasta una profundidad de penetración diaria acumulada, contada desde el interior. Se detiene al alcanzar la primera capa de aislamiento con conductividad menor de 0,1 W/(m·K). Para C se conserva cada capa con una capacidad central, dividiendo las capas pesadas de espesor mayor de 8 cm en dos volúmenes. El mobiliario equivale a 20 mm de madera por m² de piso. Para vidrio no revestido se ensaya Fresnel con índice 1,52 relativo a normal y media hemisférica para difusa. Hipótesis de 90 % de ganancia solar hacia superficies y 10 % al aire, con sensibilidad a 70 y 100 %. Para personas, iluminación y equipos se adoptan 30, 60 y 30 % radiantes. Se varían conjuntamente ±20 puntos en pares con EnergyPlus. No se estiman fracciones a partir de Luque.

## Diseño e independencia

La matriz consta de 43 modelos. Primero tres controles estacionarios de 14 días con una pared de 12 m², U = 1, aire y entorno prescritos a 35, 10 o 25 °C y, en el último, 300 W convectivos. Se contrastan 120 W de frío, 180 W de calor o 300 W de frío en los últimos siete días. Los otros cuatro controles son de 14 días a clima sintético cálido con capas, con operación nocturna, libre y continua y par de aislamiento. Analizar su segunda semana y conservar la serie completa.

Después se evalúa un recinto de 20 m² de Pettirossi con pares de una variable respecto a su referencia, más un factor solar en oeste, un caso libre y uno con potencia limitada. El sombreado uniforme es un sustituto por reducción de factor solar, no un alero. En las viviendas se simulan dos recintos contiguos de 30 m² con contacto adiabático, dormitorio y estar, superficies exteriores, vidrio, piso, cargas de uso y climatización independiente. Operación mixta, parcial o continua. Las tres familias de Pettirossi son de desarrollo. Se reservan íntegramente las cuatro familias de Encarnación y Mariscal Estigarribia, doce casos. Cada familia incluye estado inicial, cambio de aislamiento y cambio de absortancia. El programa se congela antes de ejecutar la reserva. No reentrenar, cambiar umbrales ni elegir solo los pares favorables.

Es una muestra reducida y estratificada, no un cruce factorial completo. Son prototipos de ensayo. No se altera el caso nacional provisional ni se intenta reproducir el total del manual. ACS y usos externos se excluyen de ambos lados. La energía final del banco incluye solo climatización sensible convertida mediante rendimientos constantes, luz y aparatos. No se añade calor latente ni energía virtual. Todos los modelos reciben iguales ganancias, horarios y rendimientos. El único límite explícito de potencia es 1500 W por servicio en el caso capacidad. Los demás son ideales para separar la física del dimensionamiento.

## Criterios registrados antes del ensayo

Se adoptan como objetivos de investigación los órdenes sugeridos por el revisor. Los complementos absolutos impiden amplificar ruido cuando el denominador es pequeño. Todos los objetivos son de este estudio. No certifican cumplimiento de una norma.

| Variable | Regla fijada |
|---|---|
| Cierre | Suma de residuos energéticos absolutos ≤ 0,01 % de la carga o 0,001 kWh, el mayor. Comprobar además residuo de potencia por paso. |
| Analítico | Error ≤ 0,5 % o 0,02 kWh por prueba de energía. Para escalón, ciclo y armónica, error de temperatura ≤ 0,5 % de la amplitud o 0,02 K con paso refinado. |
| Servicio y clima | Verificar horas y consignas activas, energía interna y condiciones declaradas. Diferencias de meteorología interpolada y películas se registran. Grados-hora y horas tienen dimensiones diferentes. No usar un cociente entre ambas como porcentaje. |
| Libre | Error absoluto medio horario ≤ 1,5 K en recintos libres, umbral exploratorio inferior a una separación entre consignas de varios grados. |
| Carga | Electricidad anual de climatización por caso dentro del mayor entre 15 % y 10 kWh. Media de errores absolutos relativos ≤ 10 % para casos con al menos 10 kWh de referencia. Informar también frío y calor sensibles por separado. |
| Energía final | Diferencia absoluta ≤ mayor entre 10 % y 10 kWh/año. Comparar únicamente el perímetro de energía compartido. |
| Perfil mensual | Suma de diferencias absolutas mensuales de frío dividida por el frío anual ≤ 15 %, o diferencia acumulada ≤ 10 kWh. Evita compensación estacional. |
| Arranque | Fracción del frío en las dos primeras horas de cada encendido programado, dentro de 10 puntos porcentuales del simulador. Omitir continuo y libre. Exigir al menos 1 kWh de frío y una transición diaria. Energía de segunda semana nocturna dentro de 15 % o 0,2 kWh. |
| Infrarrojo | Flujo neto integrado de la cubierta con diferencia ≤ mayor entre 20 % y 10 kWh/año. Informar por separado el caso con lluvia. |
| Ahorro | Porcentaje sobre energía final del caso inicial. Error por par ≤ 3 puntos porcentuales y valor absoluto del sesgo medio < 1 punto. Ahorro en kWh dentro del mayor entre 20 % y 10 kWh. Los 10 kWh equivalen a unos 27 Wh diarios. |
| Medidas | Signo coincidente cuando la variación supera el 2 % de la referencia. Error de magnitud ≤ 30 % del cambio absoluto o 1 % del estado inicial, el mayor. Evaluar frío y energía final. En pares de aislamiento exigir además signo del frío incluso si es pequeño, por encima de 0,1 kWh/semana o 1 kWh/año. Orden de medidas por ahorro final, Spearman ≥ 0,8 cuando haya tres o más medidas independientes de un mismo patrón. |
| Estabilidad y coste | Cuatro intervalos por hora frente a ocho en el patrón. Variación de electricidad de climatización ≤ 2 % o 10 kWh. Informar duración por modelo, memoria y tamaño del sistema. |

La aceptación requiere el conjunto de reglas aplicables en desarrollo y reserva. Si ninguno las cumple, no integrar. Para orientar investigación posterior comparar primero cierre, estabilidad e inversiones de signo relevantes, luego error medio de climatización y perfiles, finalmente datos necesarios y coste. No se optimiza una puntuación agregada después de observar las salidas. Las variantes de fracciones, posición de aislante y lluvia son diagnósticas, no medidas de ahorro elegibles. El orden se evalúa en el patrón con aislamiento, color, emisividad, área, factor, sombra y orientación.

La comparación recoge ideas de BESTEST de separar masa, evolución libre y pares de contraste. No reproduce sus edificios, ficheros climáticos ni bandas normativas. El manual oficial de ASHRAE 140-2023, apartado 5, sí identifica rangos aplicables del anexo normativo A3. Esto corrige la afirmación general del dictamen. No se aplican esas bandas a modelos paraguayos distintos.
