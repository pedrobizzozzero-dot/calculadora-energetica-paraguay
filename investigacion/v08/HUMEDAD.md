# Humedad y capacidad disponible · Anexo A

## A.1. Qué se ensayó

Se programó un balance horario de vapor separado, en humedad.py, para explorar si la información existente permite representar el reparto sensible y latente. Su referencia conceptual es el [balance de humedad de zona de EnergyPlus, sección 2.4](https://energyplus.net/assets/nrel_custom/pdfs/pdfs_v25.1.0/EngineeringReference.pdf#page=37). Se usan presión, temperatura de rocío y temperatura seca de los tres EPW, la temperatura interior y la refrigeración sensible de C2. El ambiente Z1 de P1500, R3 y R4 representa tres diseños y climas distintos. Las diferencias no aíslan el clima. No hay transferencia de aire entre zonas en esos tres ensayos. Se repite diciembre como inicialización y se integra un año.

## A.2. Hipótesis y ecuaciones

| Código | Relación y unidades |
|---|---|
| H1 | Presión de saturación de ensayo pₛ(T) = 610,78 exp[17,2694 T/(237,3 + T)] Pa con T en °C. Se conserva la aproximación sobre agua del banco anterior. Presión exterior de vapor pᵥ = pₛ del menor entre rocío y bulbo seco. |
| H2 | Razón de humedad w = 0,62198 pᵥ/(p − pᵥ), kg de vapor/kg de aire seco. Humedad relativa interior = 100 wp/[(0,62198 + w) pₛ(T)]. |
| H3 | Masa efectiva M = 1,2 V kg. Caudal F = M n/3600 kg/s con n en renovaciones/h. Sumar infiltración y ventilación coincidentes sin duplicar caudales. Para mezcla futura agregar Fᵢⱼ(wⱼ − wᵢ) y su opuesto. |
| H4 | Paso implícito de 3600 s. w libre = [M w anterior + Δt(F w exterior + G)]/(M + Δt F). G en kg/s representa los ocupantes. Se suponen 40 g/h dormido y 60 despierto por persona, dos ocupantes presentes según el perfil. Sensibilidad de ±50 %. |
| H5 | Si hay frío sensible S en W, se estima el retiro ideal para llegar a 60 % de humedad relativa a la temperatura calculada. Potencia ideal L = 2 450 000 (M/Δt + F) máximo(0, w libre − w objetivo) W. El 60 % es hipótesis exploratoria. |
| H6 | Se ensayan fracciones sensibles SHR de 0,70, 0,80, 0,90 y 1. Retiro Q = mínimo de L, S(1 − SHR)/SHR y máximo(0, P − S), con P como potencia total hipotética. El ensayo asigna prioridad al sensible ya calculado. La simulación de operación real exige resolver ambos a la vez. |
| H7 | w final = w libre − Q/[2 450 000 (M/Δt + F)]. Se restringe a saturación y se registra el exceso de vapor por separado para cerrar masa. El balance auxiliar omite el calor asociado a esa condensación y la amortiguación higroscópica de paredes o muebles. |

**Ejemplo manual.** Si un equipo dispone de 1500 W totales y ya entrega 1200 W sensibles, con SHR 0,80 la proporción sugiere 300 W latentes. El margen físico también es 300 W. Si la necesidad es 400 W se limitan a 300 W, equivalentes a 0,441 kg de agua por hora. Con 1500 W sensibles ya entregados queda margen nulo. Ese último caso requiere reasignar la potencia y recalcular la temperatura antes de predecir confort.

## A.3. Resultados del ensayo auxiliar

| Ambiente y estación | Vapor exterior medio, g/kg | HR interior media con SHR 0,80 | Retiro anual, kWh térmicos | Necesidad residual en horas de frío, kWh térmicos | Horas con exceso de saturación antes del límite |
|---|---:|---:|---:|---:|---:|
| P1500 · Pettirossi | 13,28 | 68,06 % | 237,28 | 401,32 | 26 |
| R3 · Encarnación | 12,56 | 68,01 % | 217,13 | 428,33 | 7 |
| R4 · Mariscal Estigarribia | 13,04 | 60,43 % | 139,21 | 580,49 | 8 |

En P1500 el retiro anual pasó de 297,94 a 124,17 kWh térmicos al variar SHR de 0,70 a 0,90. Con SHR 0,80 y aportes de ocupación entre la mitad y una vez y media del central, la HR media varió de 65,06 a 71,08 %. El residuo acumulado de masa se comprobó inferior a 10⁻⁸ kg. El exceso de saturación y la ausencia de interacción térmica impiden interpretar el resultado como una predicción validada de humedad o de condensaciones superficiales.

## A.4. Decisión eléctrica

Antes de sumar electricidad hay que identificar si la capacidad y el COP de placa son totales o sensibles, su punto de ensayo y el tratamiento de ventiladores. Si se dispone de COP total instantáneo compatible, la potencia de entrada única es (S + Q)/COP total. En el ejemplo implicaría 468,75 W para COP total 3,2. Si el divisor aplicado al sensible ya expresa la electricidad completa o es un índice estacional, sumarle Q/COP produciría una imputación injustificada. No se agrega ninguno de estos términos al resultado V0.8.

Para avanzar se propone contrastar un equipo de velocidad fija y uno de velocidad variable con curvas del fabricante, registrar temperatura, HR, potencia eléctrica, caudal y condensado, separar arranque y ciclado y reservar viviendas de control. En los EPW originales ya existen los datos meteorológicos. En el formato climático de aplicación deben preservarse o asociarse por huella el rocío y la presión. Se pueden recuperar perfiles de ocupación, ventilación y volumen existentes y usar una ficha de equipo por tecnología. Es viable un modo preliminar sin campos obligatorios nuevos. Cuando falten datos de capacidad y eficiencia, se debe informar un intervalo y dejar la suma eléctrica desactivada.
