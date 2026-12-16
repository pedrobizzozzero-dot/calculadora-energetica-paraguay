"""Integra tablas cortas en el informe autónomo. No requiere paquetes externos."""
import csv
from html import escape
import json
from pathlib import Path
from casos import ROOT, P, capas, resistencia

R=ROOT/'resultados'
Q=ROOT/'Informe-tecnico-V09a.html'

def leer(archivo):
    with archivo.open(encoding='utf8',newline='') as f:
        return list(csv.DictReader(f))

def n(x,d=2):
    return ('—' if x in ('',None) else format(float(x),f',.{d}f').replace(',',' ').replace('.',','))

def tabla(cab,filas):
    enc=''.join(f'<th scope="col">{escape(str(c))}</th>' for c in cab)
    cuerpo=''.join('<tr>'+''.join(f'<td>{escape(str(v))}</td>' for v in r)+'</tr>' for r in filas)
    return f'<div class="tabla"><table><thead><tr>{enc}</tr></thead><tbody>{cuerpo}</tbody></table></div>'

def u(rsi,rse,x):
    return n(1/(rsi+rse+resistencia(x)),3)

def enlace(url,label):
    return f'<a href="{url}">{label}</a>'

anual={(r['caso'],r['modelo']):r for r in leer(R/'anual.csv')}
estrategias=leer(R/'estrategias.csv')
sens=leer(R/'sensibilidad.csv')
contactos=leer(R/'particiones.csv')
geom=leer(R/'geometria.csv')
mens=[r for r in leer(R/'mensual.csv') if r['caso']=='CASA' and r['modelo'] in ('C2','EP')]
inc=leer(R/'incumplimientos.csv')
criterios=leer(R/'criterios.csv')
pares=leer(R/'pares.csv')
num=leer(R/'numerico.csv')
h=leer(R/'optica-historica.csv')
s=lambda id,m,k:float(anual[id,m][k])
par=next(r for r in pares if r['caso']=='RES-P')
mae=next(r['C2'] for r in criterios if r['criterio']=='media absoluta relativa de climatización')
rho=next(r['C2'] for r in criterios if r['criterio']=='orden de medidas (Spearman)')
maxW=max(float(r['max_W']) for r in num)
delta8=next(r['diferencia'] for r in criterios if r['criterio']=='estabilidad 4 vs 8 pasos')
tags={'aislamiento':'Aislamiento de cubierta','muro':'Aislamiento de muros','vidrio':'Mejora de vidrios',
      'sombra':'Protección solar','reflectante':'Cubierta reflectante','paquete':'Paquete integral'}
t1=tabla(['Estrategia','Conv. C2','Mej. C2','Conv. EP','Mej. EP','Ahorro C2','Ahorro EP','C2 − EP','C2 %','EP %'],[
 [tags[r['estrategia']],*[n(r[k]) for k in list(r)[1:]]] for r in estrategias])
t2=tabla(['Caso','Ciudad','Ahorro C2 kWh','Ahorro EP kWh','Δ frío C2 kWh térm.','Δ frío EP kWh térm.','Error ahorro pp'],[
 [r['caso'],{'AS':'Asunción','IT':'Encarnación','BQ':'Mariscal Estigarribia'}[r['caso'][:2]],
  *[n(r[k]) for k in ('ahorro_kWh','ahorro_EP_kWh','delta_frio','delta_EP_frio','error_pp')]]
 for r in pares if r['caso'] in ('AS30-A','IT30-A','BQ30-A','ASM-A','ITM-A','BQM-A')])
t3=tabla(['Hipótesis','Medida','Motor','Frío base kWh<t>','Calor base kWh<t>','Clima base kWh','Δ clima base kWh','Ahorro kWh','Δ ahorro kWh','Δ ahorro pp'],[
 [r['hipotesis'],{'T':'Cubierta','M':'Muro','P':'Paquete'}[r['medida']],r['modelo'],
 *[n(r[k]) for k in ('frio_base','calor_base','clima_base','delta_base_kWh','ahorro_kWh','delta_ahorro_kWh','delta_ahorro_pp')]]
 for r in sens if r['hipotesis']!='CASA' or r['medida']=='P']).replace('kWh&lt;t&gt;','kWh térm.')
t4=tabla(['Caso','Motor','Clima kWh','Δ clima kWh','Δ T media K','Ahorro paquete kWh','Ahorro paquete %'],[
 [r['caso'],r['modelo'],*[n(r[k]) for k in ('clima','delta_kWh','delta_T','ahorro_paquete_kWh','ahorro_paquete_pct')]] for r in contactos])
t5=tabla(['Caso','Motor','Frío sensible kWh','Calor sensible kWh','Corta transmitida kWh','Corta absorbida kWh'],[
 [r['caso'],r['modelo'],*[n(r[k]) for k in ('frio','calor','transmitida','absorbida_opaca_EP_o_total_C2')]]
 for r in h if r['caso'] in ('N35','R2','R2i')]+[
 [id,m,*[n(s(id,m,k)) for k in ('frio','calor','solar_transmitida','solar_absorbida')]]
 for id in ('AS30','CASA') for m in ('EP','C2','OPTICA')])
t6=tabla(['Caso o grupo','Criterio','Diferencia','Tolerancia','Unidad'],[
 [r['caso'],r['criterio'],n(r['diferencia']),n(r['tolerancia']),r['unidad']] for r in inc])
t7=tabla(['Mes','Motor','Frío kWh térm.','Calor kWh térm.','Clima kWh','T media °C','MAE libre K'],[
 [r['mes'],r['modelo'],*[n(r[k]) for k in ('frio','calor','clima','T','mae_libre')]] for r in mens])
t8=tabla(['Sistema','U W/(m²·K)','Masa kg/m²','Capacidad kJ/(m²·K)'],[
 [P['sistemas'][k][1],u(*P['peliculas'][P['sistemas'][k][0]],x),n(sum(y['d']*y['rho'] for y in x)),
 n(sum(y['d']*y['rho']*y['cp'] for y in x)/1000)]
 for k in ('muro-hueco','muro-eps','teja','teja-eps','chapa','chapa-eps','muro-macizo','muro-bloque','losa','panel-eps','panel-pur','panel-pir','piso')
 for x in [capas(P['sistemas'][k][2])]])
t9=tabla(['Sistema','Propiedad','Fuente y ubicación','Evidencia','Hipótesis','Incertidumbre','Recomendación'],[
 [r['sistema'],r['propiedad'],r['fuente']+', '+r['localizador'],r['evidencia'],r['hipotesis'],r['incertidumbre'],r['recomendado']]
 for r in leer(ROOT/'evidencia.csv')])
t10=tabla(['Caso','Modelo','Zona','Uso','Frío kWh térm.','Calor kWh térm.','T libre media °C','T libre P95 °C'],[
 [r['caso'],r['modelo'],r['zona'],r['uso'],*[n(r[k]) for k in ('frio','calor','T_libre_C','T_libre_P95')]]
 for r in leer(R/'zonas.csv') if r['zona']=='Z4' and r['caso'] in ('CASA','TAB','AIRE','RES')])
browsers=[]
for path in sorted(R.glob('navegador-*.json')):
    b=json.loads(path.read_text(encoding='utf8'))
    browsers.append(f"{path.stem.split('-')[-1]} {b['navegador']}")
navegadores=', '.join(browsers) if browsers else 'pendiente de registro'
protocolo='https://github.com/pedrobizzozzero-dot/calculadora-energetica-paraguay/tree/investigacion/envolvente-paraguaya-v09a/investigacion/v09a'
fuentes=f"""
<ul>
<li>IRAM 11601:2002, ejemplar local. Se verificaron visualmente las tablas 2, 3, A.1 (pp. 15–19), A.2 (p. 21) y A.5 (p. 30). La tabla A.2 indica valores de mampostería sin revoques ni resistencias superficiales. El esquema de 12 × 18 × 25/33 cm es de nueve cavidades.</li>
<li>PNUD/ARKÉ, <em>Buenas prácticas para la eficiencia energética en el sector privado</em>, 2023, §5.2 pp. 60–61. Describe cubierta de tejas y tejuelones en torno a 3,2 W/(m²·K) y muro de ladrillo macizo de 11 cm más revoque alrededor de 3,5 W/(m²·K). Actualización documental V0.9a.1. En junio de 2023 el PNUD reproduce las figuras de ARKÉ (2022). La figura 6 de la p. 76 indica 3,93 para tejas simples comunes con tejuelón cerámico y la figura 7 de la p. 77 indica 1,67 para ladrillo hueco de seis agujeros de 12 cm. Se interpreta U en W/(m²·K) por su dimensión de potencia por área y diferencia térmica. El rótulo usa kWh. No se infiere identidad de capas ni se modifican propiedades. {enlace('https://arke.com.py/wp-content/uploads/2023/06/Libro-Eficiencia-Energetica_compressed-comprimido.pdf#page=61','Publicación PNUD/ARKÉ')}</li>
<li>MUVH/BID, <em>Manual de Construcción Sostenible para la Vivienda Social en Paraguay</em>, §3.9.4 pp. 144–146, páginas 73–74 del PDF local. La vivienda mejorada incluye ladrillo hueco de seis agujeros de 12 cm, EPS y panderete, y una cubierta mejorada con teja española, mortero, EPS y tejuelón. Se utiliza como antecedente de materialidad.</li>
<li>Cerámica Chaco e Irene, fichas de producto. 25–26 tejas de 1,9 kg y nueve tejuelones de 3,64–4,2 kg por m². {enlace('https://www.ceramicachaco.com.py/productos_tejas-tejuelones.html','Cerámica Chaco')} y {enlace('https://ceramicairene.com.py/?cirene_productos=tejuelones','Cerámica Irene')}</li>
<li>Vidrio de 4 mm, factor solar cercano a 0,85 por ficha análoga y bibliografía. {enlace('https://www.pilkington.com/en/gbl/architectural-and-technical-glass/product-categories/thermal-insulation/pilkington-optifloat-clear','Pilkington Optifloat Clear')} y {enlace('https://doi.org/10.3390/en16134984','Energies 16(13), 4984')}</li>
<li>Huso civil oficial UTC−3. Los EPW examinados declaran UTC−4, horas 1–24 y minuto 0. Se interpretan como series horarias con el orden original del archivo. El período civil de las 21:00 inicia a las 20:00 del EPW. El día civil avanza en la última hora EPW y se cierra cíclicamente el TMY. La posición solar y el índice meteorológico se calculan en el huso del archivo. {enlace('https://aravo.intn.gov.py/','Hora Nacional del Paraguay, INTN')} y {enlace('https://bigladdersoftware.com/epx/docs/25-1/auxiliary-programs/energyplus-weather-file-epw-data-dictionary.html','Diccionario EPW')}</li>
</ul>"""
est=estrategias[-1]
vacas=[r for r in sens if r['modelo']=='C2']
rmin=min(float(r['delta_base_kWh']) for r in vacas);rmax=max(float(r['delta_base_kWh']) for r in vacas)
ppmin=min(float(r['delta_ahorro_pp']) for r in vacas);ppmax=max(float(r['delta_ahorro_pp']) for r in vacas)
resumen=f"""
<h2>Dictamen</h2>
<p>La V0.9a amplía el contraste de C2 a la envolvente convencional y entrega una referencia experimental opcional. La campaña registra {sum(m=='EP' for _,m in anual)} estados nuevos EnergyPlus. En la vivienda de Asunción, C2 obtiene {n(est['convencional_C2'])} kWh/año de electricidad sensible equivalente y EnergyPlus {n(est['convencional_EP'])}. El paquete integral obtiene {n(est['ahorro_C2_pct'])} % y {n(est['ahorro_EP_pct'])} % respectivamente. La diferencia de respuesta a la chapa, la óptica interior y el acoplamiento dejan abierta la aceptación general de la nueva referencia. El uso sigue siendo experimental y está pendiente la decisión de avanzar a V0.9b.</p>
<ol>
<li><strong>Representación.</strong> En los estados nuevos, el error medio absoluto de climatización equivalente es {n(mae)} %. Las medidas opacas principales funcionan en el caso de vivienda. En ASM → ASM-A el signo del frío se invierte entre motores.</li>
<li><strong>Propiedades iniciales.</strong> Adoptar provisionalmente la mampostería cerámica con R de 0,36 m²·K/W y 96 kg/m², dos revoques de 15 mm y U de conjunto {u(.13,.04,capas(P['sistemas']['muro-hueco'][2]))} W/(m²·K). Para la cubierta, teja, asiento y tejuelón con U {u(.10,.04,capas(P['sistemas']['teja'][2]))} W/(m²·K). Ventana equivalente U 5,956 y g 0,680 sobre el hueco.</li>
<li><strong>Respaldo.</strong> IRAM documenta el análogo de muro y valores genéricos de materiales. Fabricantes nacionales documentan masa por pieza y rendimiento. El manual paraguayo corrobora usos y orden de capas. La ficha de vidrio respalda g como análogo.</li>
<li><strong>Incertidumbre.</strong> Perforaciones, juntas y revoque del muro, espesores efectivos y cámaras de la cubierta, contribución de apoyos, propiedades del marco y borde del vidrio. Son incertidumbres constructivas y documentales.</li>
<li><strong>Sensibilidad.</strong> En C2 la electricidad sensible base varía entre {n(rmin)} y {n(rmax)} kWh respecto al caso propuesto como referencia. Las medidas ensayadas cambian entre {n(ppmin)} y {n(ppmax)} puntos porcentuales de ahorro. El estudio separa el efecto de muro y techo. La biblioteca V0.8 también cambia masa y capas.</li>
<li><strong>Corrección solar.</strong> La variante mejora algunos flujos de N35 y la demanda de R2 limitado. Empeora N35, R2 ideal y vidrio simple por demanda de frío. Se conserva C2.</li>
<li><strong>Regresión.</strong> Se verificaron los proyectos V0.7 y V0.8 y la reproducción de frío de ocho diagnósticos históricos con sus entradas originales. El control de 4 frente a 8 pasos cambia {n(delta8)} kWh y el residuo de potencia máximo del banco es {maxW:.3g} W.</li>
<li><strong>Particiones opcionales.</strong> Conservar el modo estándar como flujo simplificado. En esta vivienda parcial, omitir los contactos produce diferencias materiales de consumo y ahorro.</li>
<li><strong>Cuándo usar avanzado.</strong> Usarlo cuando existan zonas acondicionadas junto a recintos libres, turnos diferentes o comunicación de aire significativa. Declarar contactos reales. La comparación continua exige diagnóstico adicional.</li>
<li><strong>Auditoría Claude.</strong> N-01 queda parcialmente atendida por ampliación de cobertura. N-04 y N-08 siguen abiertas. El tratamiento de hora civil se verificó en las tres estaciones del banco y se activa en la referencia experimental.</li>
<li><strong>Límites.</strong> TMY, cargas ideales, cubierta horizontal equivalente, subsuelo impuesto, óptica de ventana equivalente, sombra uniforme, acabados estimados y ausencia de viviendas instrumentadas. Mantener visibles los incumplimientos del banco.</li>
<li><strong>Astra.</strong> Revisar la inversión sensible de chapa, la corrección solar y el contraste continuo de particiones según el archivo ALERTAS-TECNICAS.md. Las hipótesis que cambian ecuaciones o criterios requieren al responsable técnico.</li>
<li><strong>Cierre del balance sensible.</strong> Mantener el cierre provisional de la elección del núcleo C2 para investigación general. La aplicación a toda la nueva envolvente sigue pendiente de los contrastes focalizados.</li>
<li><strong>V0.9b.</strong> La continuidad está preparada para revisión. La decisión de iniciar depende del responsable técnico.</li>
</ol>"""
body=f"""
<nav aria-label="Contenido"><a href="#prop">Propiedades</a><a href="#camp">Campaña</a><a href="#solar">Óptica</a><a href="#part">Particiones</a><a href="#inc">Incumplimientos</a><a href="#fuentes">Fuentes</a></nav>
{resumen}
<section id="prop"><h2>Referencia PY-ENV-09a-1</h2>
<p>La base automática conserva ubicación, geometría, rotación, ambientes y huecos. El marco convencional toma 20 % del hueco. Con vidrio U 5,82 y marco U 6,5, la ponderación de áreas da 5,956 W/(m²·K). El factor solar 0,85 del vidrio ponderado por 0,8 da 0,68. Se usa sin sombra adicional. Las propiedades del marco, fracción de área y término de borde requieren evidencia local.</p>
<p>Las películas de catálogo se usan en U = 1/(Rsi + Σd/λ + Rse). La masa es Σρd y la capacidad superficial es Σρdcₚ. El muro convencional suma 153 kg/m², con 96 del núcleo y 57 del revoque. En cubierta se modelan 47,5 kg/m² de teja, 38 de mortero y 37,8 de tejuelón. La conductividad cerámica se adopta por analogía documentada. El espesor efectivo homogeneiza solapes, huecos y juntas. Los apoyos se omiten del balance de capas y su efecto queda pendiente de caracterización. La película interior de cubierta de catálogo representa flujo ascendente. La simulación resuelve intercambios superficiales dinámicos.</p>{t8}</section>
<section id="camp"><h2>Campaña de contraste</h2>
<p>EnergyPlus 25.1.0, tres estaciones TMYx, cuatro intervalos por hora y cargas ideales sensibles con consigna de 24/20 °C. Se agrupa por mes civil UTC−3. Dormitorios de 21 a 07 y sala de 12 a 14 y 18 a 22. Los servicios quedan libres en parcial. El control continuo acondiciona las cuatro zonas. Se calculó electricidad equivalente como frío/3,2 más calor/3. Para los indicadores históricos de energía final se añade un perímetro idéntico de luces y aparatos. Los kWh de la tabla de estrategias corresponden exclusivamente a climatización sensible equivalente. El orden de estrategias con los criterios históricos arroja ρ de Spearman de {n(rho)}.</p>
<h3>Vivienda en Asunción</h3>{t1}<h3>Pares de cubierta en tres climas</h3>{t2}
<p>Los paños de diagnóstico exploran WWR de 15, 30 y 45 % de la fachada con ventana. En la vivienda el hueco comprende 30 % de la fachada que lo contiene, o 15,83 % de toda la envolvente vertical bruta. El cómputo independiente de la reserva de Encarnación verificó {n(geom[0]['piso_m2'])} m² de planta, {n(geom[0]['volumen_m3'])} m³ y {n(geom[0]['contactos_m2'])} m² de contactos con lectura de vértices IDF, áreas C2 y zonas reportadas por EnergyPlus. La reserva comparte el generador de entradas de operación, pero el cálculo de geometría y superficies se realizó de forma independiente. El paquete reservado obtiene {n(par['ahorro_kWh'])} y {n(par['ahorro_EP_kWh'])} kWh de ahorro en el perímetro final común. Su diferencia de {n(par['error_pp'])} puntos cumple el límite por par y excede el criterio de sesgo de grupo.</p>
<details><summary>Resultados mensuales de la vivienda convencional de Asunción</summary>{t7}</details>
<h3>Sensibilidad de muro y techo</h3><p>Las diferencias se calculan contra CASA para la misma medida y motor. ARK ensaya ambos antecedentes atribuidos, AR-MURO y AR-TECHO aíslan cada U, AR-RES usa U de techo 3,2 con muro constante y V08 restaura capas y masa de la biblioteca previa. Los equivalentes de U mantienen la masa del caso propuesto en esta etapa salvo V08. Se deben medir las propiedades de los sistemas instalados para estrechar la dispersión del consumo absoluto.</p>{t3}</section>
<section id="solar"><h2>N-04. Ganancias solares</h2><p>C2 asigna el haz transmitido al piso y distribuye la componente restante por superficie. La variante aplica absorción directa parcial y recirculación difusa con salida por el hueco. El flujo que escapa se resta del balance de la zona en W. En N35, el informe histórico registra 2530 frente a 2238 kWh en piso, muros y techo. La columna de absorción siguiente usa la suma de caras opacas disponibles en EnergyPlus y la absorción total en C2. R2 conservó energía y temperatura sin los flujos solares necesarios para este contraste.</p>{t5}<p>La variante se descartó antes de abrir la reserva. La mejora en absorción del caso norte y del R2 limitado no se trasladó de forma consistente a las demandas sensibles ni al caso con vidrio simple. El contraste AS30 muestra además que los dos motores ya reciben cantidades de radiación distintas antes de las reflexiones. Revisar primero la óptica del acristalamiento y la geometría de distribución.</p></section>
<section id="part"><h2>N-08. Particiones y mezcla</h2><p>CASA desacopla zonas. TAB agrega tabiques y AIRE agrega también 15 L/s por cada contacto bidireccional. TODO y TODO-A repiten estándar y acoplado con operación continua. El signo opuesto de la respuesta continua requiere diagnóstico. En parcial se mantiene el modo avanzado para casos con contacto material y diferente temperatura u horario.</p>{t4}<h3>Zona de servicios libre</h3>{t10}</section>
<section id="inc"><h2>Incumplimientos y límites</h2><p>Se registran {len(inc)} incumplimientos de controles de caso, par o conjunto. Se mantienen los criterios históricos, incluido signo de frío para aislamiento, error de kWh y puntos de ahorro, perfil mensual y conservación. Los controles analíticos históricos se reproducen en las pruebas automáticas. El banco de V0.9a es principalmente anual y no agrega nuevos problemas de respuesta analítica o semana sintética.</p>{t6}
<p>Las comparaciones constituyen evidencia entre modelos. Aún falta validación experimental con viviendas instrumentadas. El modelo de suelo del banco prescribe 23 °C y la sombra escalar modifica la admisión, sin proyectar una protección geométrica. La representación de tabiques en C2 es un enlace y la de EnergyPlus incluye superficies interiores. La respuesta con equipos limitados y en aire húmedo pertenece a etapas posteriores.</p>
<p>El HTML de la aplicación se verificó con red desactivada en {escape(navegadores)}. Se ensayaron referencia histórica y experimental, catálogo comercial, CSV, detalle mensual, contraste ideal y una vista de 390 px. Los resultados y controles completos están en el {enlace(protocolo,'repositorio de la etapa')}.</p></section>
<section id="fuentes"><h2>Fuentes y trazabilidad</h2>{fuentes}<details><summary>Matriz de evidencia de materiales</summary>{t9}</details><p>Los documentos normativos se consultaron en la copia local. El paquete de revisión incluye fichas derivadas y resultados agregados.</p></section>"""
css="""
:root{color-scheme:light;--verde:#24513a;--claro:#edf5e9;--texto:#20312a;--borde:#cbd9ce}
*{box-sizing:border-box}body{margin:0;background:#f7f9f5;color:var(--texto);font:16px/1.55 system-ui,sans-serif}main,header>div{max-width:1120px;margin:auto;padding:0 24px 32px}header{background:var(--verde);color:white;padding:40px 0 8px}h1{font-size:clamp(1.9rem,5vw,3.1rem);line-height:1.08;margin:.45em 0 .2em}header p{margin:0}.version{color:#d3eaba;font-weight:650}h2{font-size:1.65rem;margin:1.5em 0 .45em;color:var(--verde)}h3{margin:1.5em 0 .45em}nav{display:flex;flex-wrap:wrap;gap:12px;padding:18px 0;border-bottom:1px solid var(--borde)}a,summary{color:#1e694a}p,li{max-width:94ch}li{margin:.5em 0}.tabla{overflow:auto;border:1px solid var(--borde);border-radius:9px;background:white}table{border-collapse:collapse;width:100%;font-size:.88rem;font-variant-numeric:tabular-nums}td,th{padding:.55em .7em;border-bottom:1px solid var(--borde);text-align:left;vertical-align:top}th{color:var(--verde);background:var(--claro)}tr:last-child td{border-bottom:0}details{margin:16px 0}summary{cursor:pointer;font-weight:650;padding:.4em 0}footer{border-top:1px solid var(--borde);padding:1em 0;margin-top:2em}@media print{body{background:white}header{padding:6px 0;background:white;color:var(--texto)}.version{color:var(--verde)}main,header>div{padding:0}nav{display:none}tr{break-inside:avoid}h2,h3{break-after:avoid}td,th{padding:.25em}}
"""
Q.write_text(f'''<!doctype html>
<html lang="es-PY"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Informe técnico V0.9a · Calculadora Energética Paraguay</title><style>{css}</style></head>
<body><header><div><p>Calculadora Energética para Viviendas en Paraguay</p><h1>Envolvente térmica paraguaya</h1>
<p class="version">Informe técnico V0.9a experimental</p></div></header><main>{body}
<footer>15 de diciembre de 2026 · Paraguay · Revisión técnica de investigación</footer></main></body></html>
''',encoding='utf8',newline='\n')
print(Q)
