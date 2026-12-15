# Datos y ecuaciones V0.9a

La base de datos del catálogo es `propiedades.json`, versión PY-ENV-09a-1. La interfaz agrega fichas al formato de biblioteca 1. `biblioteca.usarConvencional09` selecciona `biblioteca.convencional09` para la base automática. Campos ausentes en JSON previos siguen la referencia histórica. El campo `sinMasa` representa una resistencia de cámara en C2. `fichaComercial` conserva transmitancia U, alcance de películas, λ declarada, reflectancia, SRI y si se declararon dos caras de acero. La nueva biblioteca es modificable con los controles existentes y desde JSON de biblioteca.

| Magnitud | Ecuación o criterio | Unidades |
|---|---|---|
| Resistencia de capa homogénea | espesor / λ | m²·K/W |
| Resistencia equivalente declarada | 1/U menos las películas cuando la ficha las incluye. Para el núcleo también se resta la resistencia de las dos caras metálicas. | m²·K/W |
| Transmitancia de catálogo | inversa de la suma de resistencias de capas y películas | W/(m²·K) |
| Masa y capacidad por área | Σρd y Σρdcₚ | kg/m² y J/(m²·K) |
| Conductividad y densidad de mampostería equivalente | d/R y masa superficial/d | W/(m·K) y kg/m³ |
| Transmitancia de ventana equivalente | fracción de vidrio × Uvidrio + fracción de marco × Umarco | W/(m²·K) |
| Factor solar de conjunto | factor del vidrio × fracción de vidrio si el marco se supone opaco | adimensional |
| Absortancia comercial | uno menos la reflectancia solar para superficie opaca | adimensional |
| Calendario civil | hora EPW + huso civil − huso EPW, aplicando acarreo de día. El clima y el sol usan índice y huso EPW. | hora |
| Electricidad equivalente del banco | frío sensible / 3,2 + calor sensible / 3,0 | kWh eléctricos equivalentes |
| Energía final en controles históricos del banco | electricidad equivalente + luces y equipos comunes | kWh de perímetro común |
| Ahorro relativo | diferencia dividida por consumo de la base con igual perímetro | porcentaje |

Ejemplo de pared. Para 120 mm con R de 0,36, λ equivalente es 0,3333 W/(m·K). Con 96 kg/m², ρ equivalente es 800 kg/m³. Cada revoque de 15 mm con λ de 0,89 añade 0,01685 m²·K/W. Con películas 0,13 y 0,04, U es 1,774 W/(m²·K). La reconstrucción no identifica un ladrillo individual. Las películas son de catálogo y C2 conserva su tratamiento dinámico de convección y radiación.

La óptica experimental está desactivada en los resultados operativos. En el banco, tras absorber una parte del haz en el piso, el flujo corto interior restante se difunde. Si `f` es la fracción efectiva de área vidriada, `τ` la transmitancia efectiva y `α` la absortancia interior uniforme, la probabilidad de escape antes de absorción en cada serie geométrica se reduce a `fτ/[fτ+(1−f)α]`. En W, la potencia incidente transmitida es la suma de lo absorbido en superficies y lo que sale por el hueco. Para el cambio de tratamiento y decisión consultar el protocolo y DECISION-OPTICA.md.

En las tablas `anual.csv` y `mensual.csv`, `frio` y `calor` son kWh térmicos, `clima` es kWh eléctricos sensibles equivalentes, `final` es el perímetro común histórico, `T` es la media de aire de las horas-zona y `mae_libre` es el error absoluto medio frente a EP en horas sin habilitación. Infrarrojo y solar integran potencias y se expresan en kWh térmicos. `mes=0` corresponde al año y `1–12` a enero–diciembre civiles. En `pares.csv` el cambio de demanda es propuesta menos base. El ahorro usa base menos propuesta. Los valores solares ausentes en series históricas se dejan en blanco.

En la aplicación multipropósito, los usos históricos siguen en la vista de energía final. El balance C2 añade frío y calor sensibles y conserva el contraste de servicio. Los horarios de la referencia experimental se aplican a la climatización y a las ganancias internas. Los otros módulos de consumo conservan sus cálculos históricos y la agregación mensual que usaban.
