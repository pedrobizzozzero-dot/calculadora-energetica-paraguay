# Propiedades dinámicas y procedencia · V0.7

[Tabla de materiales](materiales.csv) · [Valores predeterminados en JavaScript](materiales.js) · [Biblioteca original](../../data/biblioteca.js)

## Aplicación

En las fichas completas prevalecen los valores del proyecto. El adaptador usa espesor y conductividad de cada capa y, si falta densidad o calor específico, busca su identificador en la tabla local. Los cuatro materiales de V0.5 carecían de estas dos propiedades. Se mantienen sus espesores de partida y conductividades. El cálculo nuevo informa qué propiedades han sido suplidas. Un material no reconocido sin propiedades suficientes produce un aviso que impide solo el ensayo nuevo. Las fichas guardadas no se reescriben.

| Identificador | d inicial, mm | λ, W/(m·K) | ρ, kg/m³ | c, J/(kg·K) | R, m²·K/W | Capacidad, kJ/(m²·K) |
|---|---:|---:|---:|---:|---:|---:|
| eps | 50 | 0,036 | 20 | 1420 | 1,389 | 1,42 |
| eps-equivalente | 50 | 0,041 | 20 | 1420 | 1,220 | 1,42 |
| ladrillo | 120 | 0,60 | 1500 | 920 | 0,200 | 165,60 |
| mortero | 15 | 1,00 | 1900 | 1000 | 0,015 | 28,50 |
| losa | 120 | 1,75 | 2300 | 1000 | 0,069 | 276,00 |
| piso | 80 | 1,75 | 2300 | 1000 | 0,046 | 184,00 |
| teja | 20 | 0,90 | 1500 | 920 | 0,022 | 27,60 |
| tejuelón | 50 | 0,90 | 1500 | 920 | 0,056 | 69,00 |
| acero | 0,6 | 55 | 7800 | 460 | 0,000011 | 2,15 |
| madera | 20 | 0,14 | 600 | 1500 | 0,143 | 18,00 |

**Datos publicados.** El [estudio de Sartorio y colaboradores, FIUNA, PINV15-1000](https://www.ing.una.py/wp-content/uploads/2020/09/POSTER-LV.2.pdf) aporta antecedentes paraguayos de ensayos de materiales para techo. Sirve para identificar sistemas de interés local. Las propiedades térmicas de materiales homogéneos se contrastaron con la [tabla indicativa B.3 del proyecto brasileño 02:135.07-002 de 2003](https://www.fundace.org.br/_up_arquivo/nbr_15220_desempenho_termico__1_.pdf#page=16). Es una referencia regional, sin carácter de norma de aplicación en Paraguay. El calor específico de esa tabla se convierte de kJ a J multiplicando por mil. El manual nacional y las propiedades originales de sistemas se mantienen referenciados en [FUENTES.md](../../FUENTES.md).

**Valores asumidos.** Se elige una densidad dentro de cada intervalo de material, con las excepciones de acero y mobiliario. El acero se toma como referencia puntual y para la madera se conserva la hipótesis V0.6. Los espesores son representativos o heredados. El ladrillo equivalente no identifica piezas huecas ni juntas. La conductividad original de 0,60 del ladrillo y la de 1,00 del mortero se conservan por compatibilidad y no se atribuyen a la tabla B.3. Las fichas equivalentes son hipótesis de cálculo. Para tejas, tejuelones y chapa se facilitan propiedades de referencia, sin asignarlas de forma automática a cubiertas cuya composición no se conoce.

**Datos calculados.** R = d/λ y capacidad superficial C′ = d ρ c. Para un sistema de U global conocida se resta una sola vez la suma de resistencias superficiales declaradas. La densidad y el calor específico se toman de la familia seleccionada por tipo, con independencia de la U. La hipótesis para la masa de muro es ladrillo y para techo es losa, también en el equivalente de Luque cuya masa real es desconocida. Se utiliza el menor espesor entre el supuesto y el compatible con la resistencia disponible. El exceso de resistencia se coloca hacia el exterior de esa masa como tramo sin capacidad. El mismo procedimiento se aplica a una resistencia residual explícita. Para un muro base de U = 1,22 y películas que suman 0,17 resulta R sólida = 0,64967. El ladrillo supuesto consume 0,20 y queda 0,44967 sin masa. Otra distribución puede producir otra respuesta. En el piso se descuenta solo 0,17 interior, con temperatura de terreno impuesta. En cada zona hay mobiliario equivalente de madera de 20 mm por unidad de piso. Nunca se suma la capacidad de 100 kJ/(m²·K) de V0.5.

**Acabado e incertidumbre.** Absortancia y emisividad corresponden a la superficie expuesta. Se utiliza el valor del proyecto y se suple ε = 0,90 si falta. Se conservan los factores de entretecho declarados en la absorción solar. El banco compara α = 0,25 y 0,55 y conserva el ensayo V0.6 de emisividad 0,35 y 0,90. Para incertidumbre de densidad se indican rangos orientativos por familia, sin confundir un valor puntual con una medición exacta. Las dos últimas columnas numéricas proponen explorar ±10 % en calor específico, una banda de ensayo asumida. No se dispone de distribuciones estadísticas locales de d, λ, ρ, c ni acabado. Las bandas no expresan confianza estadística y no se aplicaron como corrección.

## Separación del banco de comprobación

La matriz sintética retiene las propiedades declaradas antes de la comparación, incluso donde difieren de la biblioteca del adaptador. Las capas de cada caso figuran con sus valores exactos en [entradas](entradas/). Las familias de losa y cerámica usan mampostería de ladrillo entre morteros. La liviana usa tablero, lana y yeso. La variante metálica reemplaza el tablero exterior de la cubierta por acero. El caso D2 conserva tablero, aislante y yeso. Tanto EP como C reciben la misma composición por ensayo. La versión nacional del caso convencional no fue editada.
