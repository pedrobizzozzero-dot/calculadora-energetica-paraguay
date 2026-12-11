# Metodología del motor V0.1

El caso base y la propuesta reciben la misma superficie, ocupación, consignas, climatología y perfiles. Construcciones, áreas de componentes, coeficientes solares, caudales y sistemas son propios de cada escenario. Si se modifica el nivel de servicio, registrá la decisión en la comparación. La matriz identifica ejemplos aritméticos, fuentes y pruebas de cada relación. [Matriz de ecuaciones](revision-tecnica/MATRIZ_ECUACIONES.csv)

## Entradas y geometría

- **U01.** El producto W × h se convierte a kWh dividiendo por 1000. Un kWh vale 3,6 MJ. Un EER en Btu/(W·h) se divide por 3,412141633 para obtener W/W.
- **T01.** En capas homogéneas (R_j=d_j/λ_j). El total (R_t=R_{si}+∑R_j+R_{se}) da (U=1/R_t). (R) se mide en m²·K/W, (d) en m y (λ) en W/(m·K). Puede ingresarse (R) de una cámara o material compuesto respaldado por ensayo, o (U) total. Las capas no representan puentes, convección compleja o humedad.
- **T02.** (A_{op}=A_{bruta}-∑A_{abertura}). Cada hueco pertenece a una sola fila. La relación ventana-muro es (∑(A_{abertura} f_{vidrio})/A_{bruta}). El intercambio térmico de las aberturas usa el área total; el solar usa la fracción vidriada.
- **T03.** (H_{env}=∑U_i A_i+H_{puentes}), en W/K. (H_{g}=U_{g,ef},A_{piso}) refiere al nodo de suelo. Los puentes entran como conductancia agregada editable. El suelo se aproxima con temperaturas mensuales EPW a 0,5 m. El modelo carece del cálculo geométrico de ISO 13370.
- **V01.** (q=ACH·V/3600) en m³/s y (H_v=ρ_a c_p q), con 1,2 kg/m³ y 1006 J/(kg·K). (V) es explícito o corresponde a área útil por altura. Solo se suman procesos distintos. El caudal mecánico y su potencia usan un factor horario; la infiltración y la higiene natural especificadas son constantes. El efecto de apertura de ventanas y el arrastre de humedad están pendientes.

## Clima y solar

- **S01.** Longitud positiva al este, azimut horario desde el norte, inclinación desde la horizontal. Se toma la mitad de la hora EPW en tiempo estándar del archivo. NOAA proporciona la aproximación de declinación y ecuación del tiempo. Con ángulo horario (H_s), declinación (δ) y latitud (φ), el vector unitario tiene componentes (e=-cosδ·sinH_s), (n=cosφ·sinδ-sinφ·cosδ·cosH_s) y (z=sinφ·sinδ+cosφ·cosδ·cosH_s).
- **S02.** (I_{plano}=DNI·max(0,ŝ·n̂)+DHI(1+cosβ)/2+ρ_g·GHI(1-cosβ)/2). El haz se anula con el sol bajo el horizonte. Para un plano horizontal se usa GHI. (β) es inclinación y (ρ_g) albedo del entorno. El cielo y la reflexión se idealizan isotrópicos. La muestra Wh/m² sobre 1 h da una irradiancia media en W/m². Un solo ángulo para la hora aproxima especialmente las horas cercanas al amanecer o atardecer.
- **S03.** (Q_{op}=UA·α·I_{plano}/h_e), en W, por incremento de temperatura sol-aire simplificado. (α) es absortancia y (h_e) es W/(m²·K). La reflectancia en opacos es (1-α). Emisividad queda como registro; no se calcula corrección infrarroja ni se transforma SRI.
- **S04.** (Q_{vidrio}=A_{abertura}·f_{vidrio}·g·f_{sombra}·I_{plano}) en W. (g) o SHGC es adimensional. Se usa un multiplicador horario constante por hueco y se requiere introducirlo con su fuente. Quedan pendientes geometría de aleros, dependencia angular del vidrio y sombras de edificios.

## Balance sensible y climatización

- **H01.** El nodo único (C·dT/dt=B-H·T+P_{HVAC}). (C=c_{ef}·A_{útil}·1000) en J/K, (H=H_{env}+H_g+H_v) en W/K y (B=(H_{env}+H_v)T_e+H_g T_g+Q_{op}+Q_{vidrio}+Q_{int}), numéricamente en W con una escala de temperatura coherente. (Q_{int}) combina presencia despierta y dormida, y las fracciones sensibles de luces y equipos. Las ganancias de ocupación se fijan por tipo de actividad.
- **H02.** La respuesta en una hora (Δt) es (T_{libre}=T_i+k(B-H T_i)), donde (k=(1-exp(-H Δt/C))/H). Para (H=0), (k=Δt/C). Cuando el horario habilita la climatización, (T_f) se limita entre ambas consignas y (P=(T_f-T_{libre})/k); si está apagada (P=0). El paso calcula la temperatura media para integrar los flujos de transmisión y aire. El preacondicionamiento usa el diciembre del mismo TMY y no cuenta en resultados.
- **H03.** Demanda útil de calor (Q_h=max(0,P)·Δt) y frío (Q_c=max(0,-P)·Δt), convertidos a kWh. Los valores informados se multiplican por (A_{climatizada}/A_{útil}). En la memoria, ganancias y transferencias corresponden al nodo completo. Para cerrar el balance del nodo se usa la demanda previa al prorrateo. Este prorrateo conserva la respuesta del nodo y aproxima el servicio parcial. Quedan pendientes zonificación real, potencia máxima y control de humedad.
- **J01.** (E=Q/η). Se admite COP nominal, EER en sus dos unidades, relación estacional en W/W y rendimiento de 0 a 1. Se usan como factores constantes. Los equipos de clima en V0.1 son eléctricos. Una etiqueta estacional no representa el rendimiento de todas las horas ni el comportamiento a carga parcial.

## Usos finales y agregación

- **L01.** (E_l=N·P·h·f_{perfil}·f_{control}/1000). La fracción sensible actúa sobre la ganancia térmica y el consumo eléctrico se suma una vez. Los perfiles se repiten diariamente. La eficacia lumínica y el aprovechamiento de luz diurna requieren verificación por separado.
- **Q01.** Potencia de entrada por cantidad, hora y perfil. Si se declara (E_{anual}) por unidad, se distribuye proporcionalmente al perfil y desplaza a la potencia ingresada. Eficiencia del electrodoméstico se registra como metadato, útil para contrastar fichas; la entrada energética ya la incorpora. Una fracción del mismo flujo entra a (Q_{int}), sin generar otro consumo de equipos.
- **W01.** (Q_{ACS}=N·días·V_{persona}·4,186·max(0,T_{uso}-T_{entrada})/3600), con (V_{persona}) en L/día, agua ≈ 1 kg/L y (c_p) en kJ/(kg·K). (E_{ACS}=Q_{ACS}(1-f_{solar})/η). El aporte solar es una fracción útil externa. Pérdidas, almacenamiento y colector requieren un modelo adicional.
- **E01.** Electricidad de ventilador (W_{fan}·h·f_{mec}/1000). Se agrega al final; su calor residual queda fuera del balance.
- **A01.** Los kWh se agregan por mes, año, uso y energético. La intensidad divide energía final por superficie construida. La energía de red coincide con electricidad usada en este alcance sin autoconsumo. Para categorías no eléctricas se informa energía final sin conversión a primaria ni emisiones.
- **A02.** Reducción (E_b-E_p); porcentaje (100(E_b-E_p)/E_b) para (E_b>0). Valores negativos expresan aumento. Para base cero el porcentaje queda indefinido.
- **K01.** El ahorro mensual monetario multiplica la reducción de electricidad comprada por una tarifa plana. El neto anual resta mantenimiento incremental, y el retorno simple divide inversión incremental por ahorro neto positivo. Solo se simula el componente de energía eléctrica y se requieren los datos de entrada de la tarifa y de la inversión.

## Alcance de verificación

Las relaciones físicas se escribieron para este proyecto. EDGE Part 9.1 (2026), pp. 6–13 y Anexo 1, describe entradas de clima, envolvente, ventilación, ganancias, masa, eficiencias, energía final y comparación con caso base; su implementación usa un método mensual simple con selecciones ISO. La NP 55 005 16, §5.2.1.5, establece condiciones adicionales para modelado dinámico y demostración de desempeño pasivo. La aplicación actual se evalúa como instrumento exploratorio. Los grados de evidencia por ecuación están en la matriz de revisión. [Fuentes](FUENTES.md) · [Matriz normativa](documentacion/MATRIZ_NORMATIVA.md)
