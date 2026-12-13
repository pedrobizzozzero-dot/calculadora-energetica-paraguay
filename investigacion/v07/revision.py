from evaluar import ROOT,leer,guardar
cambios="""C-01|Parcial|C2 mejora el perfil de inicio. A 1500 W predice 274 h fuera frente a 523 h de EP.|servicio.csv|Comparar potencia y aire por paso antes de aprobar el confort.
C-02|Abierta|En D2 la inversión baja de +10,44 a +0,58 kWh pero EP da −6,36. Persiste también en ML.|diagnostico-diagnostico.csv|Separar errores radiantes y de control en un nuevo ensayo instrumentado.
C-03|Diferida|Referencia nacional y servicio conservados sin calibración.|historicos.csv|Estudiar una muestra local independiente.
A-01|Parcial|Se reportan horas y K·h por tramo y recuperaciones. Se usa una referencia ideal separada.|servicio.csv|Contrastar con registros de menor intervalo.
A-02|Diferida|Todas las demandas son sensibles.|PROTOCOLO.md|Esperar estabilización antes de incorporar humedad.
A-03|Parcial|En el ensayo original de 3 m², C2 obtiene +154,03 frente a +155,72 kWh. Persiste desvío de reparto y del área de vidrio.|fijo/periodos.csv|Validar óptica y protecciones físicas con otro conjunto.
A-04|Avance|Se suman 59 simulaciones, dos de ellas en la geometría de control de Luque. Se registra el paso impuesto a FD.|manifiesto-diagnostico.csv|Completar geometrías históricas con planos antes de validar su acoplamiento.
A-05|Parcial|Se conservan ahorros individuales en kWh y porcentaje, incluidas las penalizaciones.|reserva-pares.csv|Examinar interacción de paquetes completos.
A-06|Pendiente|Se conserva el prorrateo 39/45 de la zona única histórica.|luque/contraste.csv|Separar físicamente superficies climatizadas en casos nuevos.
A-07|Parcial|Se agregan valores dinámicos identificados por material. Las U globales conservan su resistencia y se marcan como equivalencias.|materiales.csv|Medir espesores, densidad, calor específico y posición.
A-08|Evaluada|Se fijaron C0, C1 y C2 antes de abrir H1–H6. C1 mejora la media eléctrica de reserva y C2 la del ahorro.|sintesis.csv|Conservar las tres como experimentales.
M-01|Parcial|Se comprueba la recuperación de U nominal y el uso separado de películas operativas.|integracion.test.cjs|Determinar películas locales y diferencias de exposición.
M-02|Parcial|Los pares AP y AM distinguen transmisión y mezcla. En AP con mezcla se rebasa la banda de consumo al omitir el vínculo.|particiones.csv|Mantener carga opcional y advertir en servicio parcial.
M-03|Diferida|Eficiencias de V0.5 preservadas en el adaptador.|adaptador.js|Evitar aplicar curvas sin ensayo del equipo.
M-04|Diferida|Se conserva el consumo de iluminación de cada escenario.|integracion.test.cjs|Comprobar equivalencia lumínica.
M-05|Diferida|La energía de ACS se conserva entre motores para el mismo escenario.|historicos.csv|Revisar hipótesis solares por separado.
M-06|Pendiente|Se retiene la hora de archivo UTC−4 en los tres climas.|recursos.py|Conversión única de hora civil pendiente.
M-07|Avance|Reserva nueva de seis familias y tres estaciones con áreas de 48 a 112 m².|matriz.csv|Incluir mediciones locales y más tipologías.
M-08|Parcial|Se usa el suelo de cada proyecto y temperatura mensual en la aplicación. El banco conserva 23 °C.|adaptador.js|Comparar modelos de terreno y perímetro.
M-09|Avance|Se agregan siete pruebas de integración, verificación de series, potencia y estabilidad.|integracion.test.cjs|Mantener ensayos de regresión y fallos físicos visibles.
B-01|Registrada|Se conserva la corrección histórica de piso en la revisión de V0.6.|../v06/REVISION.md|Rectificar en una futura edición editorial.
B-02|Registrada|El informe distingue consumo, demanda y almacenamiento. No se modificaron los encabezados históricos.|DICCIONARIO.md|Generar cuadros futuros desde las series.
B-03|Registrada|La procedencia del manual se mantiene en las fuentes del repositorio.|../../FUENTES.md|Confirmar disponibilidad y edición al publicar.
B-04|Diferida|Se conservan 1,2 kg/m³ y 1006 J/(kg·K).|red07.js|Separar efecto de densidad en caudales.
B-05|Avance|La entrega conserva el historial Git, escenarios identificados y huellas de entradas.|README.md|Conservar el paquete del revisor junto al commit.""".splitlines()
base=leer(ROOT.parent/'v06/respuesta-25.csv')
assert len(cambios)==len(base)==25
for a,x in zip(base,cambios):
    i,e,h,f,t=x.split('|')
    assert a['ID']==i
    a.update(estado07=e,evidencia07=h,archivo07=('resultados/'+f if (ROOT/'resultados'/f).is_file() else f),siguiente=t)
guardar(ROOT/'respuesta-25.csv',base)
