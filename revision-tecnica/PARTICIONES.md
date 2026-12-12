# Particiones interiores y energía virtual · ensayo del 12 de diciembre de 2026

## Decisión provisional

Para una primera evaluación usá Estándar con masa efectiva. Usá Avanzada para contrastar recintos con puertas abiertas, diferencias de consigna, climatización parcial o ahorros pequeños. No se estableció una tolerancia de certificación. Si el cambio de modalidad modifica el signo, el orden de alternativas o el cumplimiento de una meta, informá ambos resultados y verificá caudales y masa antes de decidir.

En [IFC, EDGE V3, parte 9.1, actualización del 9 de diciembre](https://edgebuildings.com/wp-content/uploads/2026/10/Part-9.1-%E2%80%93-EDGE-V3-Energy-Calculation-Methodology-1.pdf), A.6 separa espacios residenciales con distinta climatización sin promediar temperaturas, A.7 selecciona zonas desacopladas, A.8 no asigna propiedades de acoplamiento y A.12 no aplica al método mensual. Esta última no autoriza a descartar almacenamiento térmico. Avanzada es un contraste local. Ninguna modalidad reproduce íntegramente EDGE.

## EnergyPlus 25.1.0 · Pettirossi TMYx 2007–2021

Prototipo sintético de 32 m². Dos recintos contiguos de 4 × 4 × 3 m con ventana sur de 2 m² cada uno, vidrio U 5,7 y SHGC 0,65. Infiltración 0,5 renovaciones/h, suelo a 23 °C, 100 W eléctricos convectivos permanentes por recinto. Mampostería hipotética de 12 cm, conductividad 0,72 W/(m·K), densidad 1600 kg/m³ y calor específico 840 J/(kg·K). Única mejora de la propuesta, EPS exterior de 50 mm en cubierta con conductividad 0,04 W/(m·K). Cuatro pasos/h. A de 22 a 07 h a 24 °C, COP 3. B libre en parcial, de 12 a 20 h a 25 °C en alterno, COP 3,2. Equipos ideales sin límite de potencia, solo frío sensible. Sin calefacción, humedad, ventiladores ni ACS.

Cuatro configuraciones por horario y cubierta. Acoplado usa 12 m² compartidos sin paso de aire. Mitad usa caras adiabáticas de 6 cm por lado para conservar la masa. Ligera elimina la capacidad de esas caras manteniendo su resistencia. Aire agrega intercambio bidireccional continuo de 30 L/s al acoplado, una sensibilidad hipotética. Cada simulación terminó con cero errores severos y un aviso por construcciones sin usar.

[Datos completos](PARTICIONES_EP.csv). Las primeras columnas dan electricidad anual de frío Q_A/3 + Q_B/3,2 y las últimas incluyen 1752 kWh/año de equipos. Ahorro = 100 × (1 − propuesta/base). Los deltas se refieren al acoplado sin aire del mismo uso. Diferencias de consumo en % y de ahorro en puntos porcentuales.

| Perfil y pared | Frío base → EPS, kWh/año | Ahorro frío | Total base → EPS, kWh/año | Ahorro total |
|---|---:|---:|---:|---:|
| Parcial acoplado | 256,19 → 251,90 | 1,67 % | 2008,19 → 2003,90 | 0,214 % |
| Parcial mitad | 244,32 → 242,25 | 0,85 % | 1996,32 → 1994,25 | 0,104 % |
| Alterno acoplado | 804,00 → 615,15 | 23,49 % | 2556,00 → 2367,15 | 7,39 % |
| Alterno mitad | 817,62 → 624,17 | 23,66 % | 2569,62 → 2376,17 | 7,53 % |

Al desacoplar manteniendo masa, el frío base cambia −4,63 % en parcial y +1,69 % en alterno. El ahorro de frío cambia −0,826 y +0,171 puntos. En parcial sin masa el ahorro pasa a −5,05 %. Con aire, la base acoplada sube a 314,13 y 945,87 kWh de frío. Frente a esos dos casos, desacoplar y conservar masa subestima el frío base 22,2 % y 13,6 %. La carga fija diluye estas diferencias en el total. No extrapolar a todo Paraguay.

## Masa en la calculadora

Se conserva C = capacidad efectiva × área útil de la zona × 1000 J/K. A 100 kJ/(m²·K), una zona de 16 m² almacena 1,6 MJ por kelvin. Para estimar sin medir tabiques individuales se puede caracterizar por tipología la razón de área compartida a piso. En este ejemplo la contribución física máxima de media pared por recinto es 12 × 0,06 × 1600 × 840 / 16 / 1000 = 60,48 kJ/(m²·K). Solo una fracción participa en cada ciclo. No sumarla a los 100 existentes, que ya incluyen masa interior. Faltan tipologías locales y calibración horaria de esa fracción. La media pared de EnergyPlus conserva masa distribuida y no equivale al nodo agregado de JavaScript.

[Sensibilidad en la reconstrucción de Luque](MASA_LUQUE.csv). Con 100 kJ/(m²·K), Avanzada da 3787,91 → 2982,49 kWh/año, 21,26 %. Estándar da 3731,03 → 2949,99, 20,93 %. Diferencia −0,33 puntos. Al variar la masa entre 50 y 150 el ahorro estándar va de 18,97 a 22,47 %. Hay horas fuera de consigna. Este ensayo usa otro edificio y otras medidas, por lo que no mide el error del motor respecto a EnergyPlus.

## Energía virtual · propuesta sin activar

Según §11 y §10 del documento enlazado, separar por uso y zona el servicio instalado, requerido sin equipo y válidamente no requerido. Para ventilación mecánica corresponde revisar la regla de la actividad. Registrar la necesidad por separado para frío y calor. Un equipo apagado, un horario corto o una potencia insuficiente no justifican por sí solos imputar energía virtual.

Mantener una corrida operativa para energía comprada, factura y emisiones. Para desempeño correr base y propuesta con igual cobertura de servicio requerida y sistemas de referencia documentados donde falten, incluidos ventiladores y bombas aplicables. En cada escenario sumar la energía entregada del escenario de desempeño y la virtual sin duplicar servicios. Si las zonas están acopladas, volver a resolver el balance porque cambian las temperaturas vecinas. Publicar ambos ahorros por separado. Ejemplo desacoplado hipotético en kWh/año, 3000 → 2700 comprados da 10 %, con 600 → 300 virtuales da 3600 → 3000 y 16,67 %. No facturar el complemento. Faltan reglas por actividad, horarios, consignas, eficiencias, auxiliares y criterios de aceptación para Paraguay. No emitir un certificado con este ensayo.

## Reproducción

Desde el repositorio con la terminal configurada, usar rutas relativas y una carpeta de salida nueva. El script verifica el SHA-256 del EPW. Conservar los SQL, IDF y ERR en esa carpeta.

    python -B scripts/particiones.py ../clima/AS_Asuncion/PRY_AS_Asuncion-Pettirossi.Intl.AP.862180_TMYx.2007-2021.epw ../otra-corrida
    node scripts/masa.cjs
    node --test tests/*.test.cjs
