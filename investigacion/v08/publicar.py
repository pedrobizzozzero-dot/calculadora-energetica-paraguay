"""Informe autónomo. Se ejecuta con la biblioteca estándar de Python 3.11."""
from pathlib import Path
from html import escape as e
import csv,re
root=Path(__file__).resolve().parent
def read(name):
    with (root/name).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f))
def fmt(x,d=2):
    return f'{float(x):.{d}f}'.replace('.',',').replace('-','−') if x else '—'
meses='Año Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic'.split()
def grafico(ser):
    if ser:
        data=read('resultados/servicio15.csv')
        vals={(x['caso'],x['modelo']):float(x['fuera']) for x in data}
        names=['750 W','1500 W','2250 W']
        series=[[vals[p+str(w),m] for w in (750,1500,2250)] for p,m in [('P','EP'),('KP','EP'),('P','C2')]]
        titulo='Horas fuera de consigna al año'
        legends=['EP original','EP seco','C2']
        low,high,step=0,1600,400
    else:
        data=read('resultados/pares.csv')
        vals={(x['caso'],x['modelo']):float(x['ahorro_pct']) for x in data}
        names=['R1 · Aislación','R2 · Vidrio oeste','R3 · Color','R4 · Factor solar']
        series=[[vals['R'+str(j)+'b',m] for j in range(1,5)] for m in ['EP','C1','C2']]
        titulo='Ahorro de energía final (%)'
        legends=['EP original','C1','C2']
        low,high,step=-9,9,3
    s=[f'<svg role="img" aria-label="{titulo}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 385" font-family="Arial,sans-serif" font-size="14" fill="#163d33">',
       '<rect width="900" height="385" fill="#f4f8f5" rx="12"/>',
       f'<text x="24" y="36" font-size="19" font-weight="bold">{titulo}</text>']
    y=lambda v:76+252*(high-v)/(high-low)
    for i in range(low,high+1,step):
        color='#6d8a7e' if i==0 else '#d5e3dc'
        s.append(f'<path d="M68 {y(i)}H882" stroke="{color}"/><text x="55" y="{y(i)+4}" text-anchor="end">{i}</text>')
    for k,(name,c) in enumerate(zip(legends,['#195a50','#b76129','#719322'])):
        l=485+135*k
        s.append(f'<rect x="{l}" y="24" width="13" height="13" fill="{c}"/><text x="{l+18}" y="36">{name}</text>')
        for j,v in enumerate(series[k]):
            x=70+810*(j+.5)/len(names)
            if k==0:s.append(f'<text x="{x}" y="364" text-anchor="middle" font-weight="bold">{names[j]}</text>')
            z=x+55*(k-1)
            s.append(f'<rect x="{z-20}" y="{min(y(0),y(v))}" width="40" height="{abs(y(v)-y(0))}" fill="{c}"/>')
            s.append(f'<text x="{z}" y="{y(v)+(-8 if v>=0 else 17)}" text-anchor="middle" font-size="13">{fmt(v,1 if ser else 2)}</text>')
    return '\n'.join(s+['</svg>'])
fig={}
for nombre in ('Servicio','Reserva'):
    fig[nombre]=grafico(nombre=='Servicio')
    (root/(nombre+'.svg')).write_text(fig[nombre]+'\n',encoding='utf8',newline='\n')
def inline(t):
    t=e(t)
    t=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',t)
    t=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',lambda m:f'<a href="{m[2]}">{m[1]}</a>' if m[2].startswith('https://') else m[1],t)
    return re.sub(r'‘([^’]+)’',r'«\1»',re.sub(r'\x60([^\x60]+)\x60',r'<code>\1</code>',t))
def tabla(rows):
    t='<div class="scroll" tabindex="0"><table>'
    assert all(len(a)==len(rows[0]) for a in rows),rows[:3]
    for i,r in enumerate(rows):
        tag='td' if i else 'th'
        t+=('<tr>' if i else '<thead><tr>')+''.join('<'+tag+'>'+inline(x)+'</'+tag+'>' for x in r)+('</tr>' if i else '</tr></thead><tbody>')
    return t+'</tbody></table></div>'
def md(f):
    r=[];table=[]
    for line in (root/(f+'.md')).read_text(encoding='utf-8').splitlines()+['']:
        t=line.strip()
        if t.startswith('|'):
            if set(t)-set('| :-'):table.append([x.strip() for x in t[1:-1].split('|')])
            continue
        if table:r.append(tabla(table));table=[]
        if not t:continue
        if t.startswith('# '):
            if f!='INFORME':r.append('<h2 id="'+f+'">'+inline(t[2:])+'</h2>')
        elif t.startswith('## '):
            r.append('<h2 id="s'+t.split('.')[0][3:]+'">'+inline(t[3:])+'</h2>' if f=='INFORME' else '<h3>'+inline(t[3:])+'</h3>')
        elif t.startswith('### '):r.append('<h3>'+inline(t[4:])+'</h3>')
        elif t.startswith('!['):
            k='Servicio' if 'Servicio.svg' in t else 'Reserva'
            nota='Mismo recinto y horario. El control seco es artificial. Se muestran horas, no grados-hora.' if k=='Servicio' else 'Un valor negativo indica mayor consumo de la propuesta. La escala se expresa en porcentaje.'
            r.append('<figure><div class="scroll">'+fig[k]+'</div><figcaption>'+nota+'</figcaption></figure>')
        else:r.append('<p>'+inline(t)+'</p>')
    return '\n'.join(r)

def anexo():
    r=['<h2 id="datos">Anexo D · Evidencia cuantitativa</h2>']
    def detalle(t,rows):
        r.append('<details><summary>'+e(t)+'</summary>'+tabla(rows)+'</details>')
    r.append('<p>Los anexos se despliegan al pulsar su título. Las tablas completas y las fuentes de cálculo se entregan con el paquete de revisión.</p>')
    rows=[['Familia','Caso','Motor','Incumplimiento']]
    for x in read('resultados/incumplimientos.csv'):
        rows.append([x['grupo'],x['caso'],x['modelo'],{'signo_frio':'Signo de refrigeración','cumple_kWh':'Ahorro absoluto','magnitud_final':'Magnitud de energía final'}.get(x['regla'],x['regla'])])
    detalle('Registro de incumplimientos actuales y anteriores',rows)
    rows=[['Caso','Modelo','Frío','Calor','Climatización','Final','Error clima, %','Error arranque, puntos']]
    for x in read('resultados/anual.csv'):
        if x['grupo']=='reserva':rows.append([x['caso'],x['modelo'],*[fmt(x[k]) for k in ['frio','calor','electricidad','final','error_elec_pct','error_2h_pp']]])
    detalle('Ocho escenarios reservados · energía anual en kWh',rows)
    rows=[['Caso','Zona','Motor','Horas','Fuera','Inicio','Resto','K·h','Recuperación, h','MAE, K']]
    for x in read('resultados/servicio15.csv'):
        if x['caso'].startswith(('R','P','K')) and 'i' not in x['caso'] and not (x['caso'][0]=='K' and x['modelo']!='EP'):
            rows.append([x['caso'],x['zona'],x['modelo'],*[fmt(x[k]) for k in ['programadas','fuera','inicio_fuera','resto_fuera','Kh','recuperacion_h','MAE']]])
    detalle('Servicio por ambiente · pasos de 15 minutos',rows)
    rows=[['Sistema','Material','d, mm','λ, W/(m·K)','ρ, kg/m³','c, J/(kg·K)','R, m²·K/W']]
    for x in read('resultados/materiales.csv'):
        rows.append([x['sistema'],x['material'].replace(' · 08',''),fmt(str(1000*float(x['espesor_m'])),1),fmt(x['lambda'],3),x['densidad'],x['cp'],fmt(x['R_capa'],5)])
    detalle('Doce materiales y nueve sistemas · hipótesis ilustrativas',rows)
    for id,titulo in [('vivienda80','Vivienda de 80 m²'),('luque-unica','Luque · zona única'),('luque-zonas','Luque · por ambientes')]:
        rows=[['Motor','Caso','Período','Frío','Calor','Clima eléctrico','Final','Diferencia, %']]
        for x in read('resultados/proyectos.csv'):
            if x['proyecto']==id:rows.append([x['modelo'],x['escenario'],meses[int(x['mes'])],fmt(x['frio']),fmt(x['calor']),fmt(str(float(x['calefaccion'])+float(x['refrigeracion']))),fmt(x['total']),fmt(x['porcentaje'])])
        detalle(titulo+' · energía mensual y anual en kWh',rows)
    r.append('<h2 id="revision">Anexo E · Las 25 observaciones externas</h2>')
    rev=read('respuesta-25.csv')
    assert len(rev)==len(set(x['ID'] for x in rev))==25
    for x in rev:
        r.append('<details><summary>'+e(' · '.join(x[k] for k in ['ID','Interpretación','estado08']))+'</summary>')
        r.append('<p>'+e(x['evidencia08'])+'</p><p><b>Acción siguiente</b> · '+e(x['siguiente08'])+'</p><p class="ruta">'+e(x['archivo08'])+'</p></details>')
    return '\n'.join(r)
inicio="""<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Informe V0.8 · Calculadora Energética para Viviendas en Paraguay</title><style>
*{box-sizing:border-box}html{scroll-padding-top:16px}body{margin:0;color:#203733;background:#fafbf8;font:17px/1.62 "Segoe UI",Arial,sans-serif}
header{background:#103f36;color:#fff;border-top:6px solid #a6ca59} main,header div,footer{width:min(960px,91%);margin:auto}
header div{padding:48px 0 32px}header small,footer{letter-spacing:.14em;font-size:13px;font-weight:bold}header small{color:#d6efa2}
h1{font-size:clamp(32px,5.1vw,54px);max-width:820px;line-height:1.1;letter-spacing:-.03em;margin:19px 0 30px}
nav{display:flex;gap:6px;flex-wrap:wrap}nav a{border:1px solid #8cab9d;border-radius:5px;padding:5px 8px;color:white;text-decoration:none;font-size:14px}nav a:hover{background:#275e4f}
a{color:#185e50}p{max-width:84ch;overflow-wrap:anywhere}h2{margin:2em 0 .7em;border-top:1px solid #aac6ba;padding-top:20px;font-size:clamp(24px,3.2vw,32px);letter-spacing:-.025em;line-height:1.2;color:#104c3e}h3{margin:1.7em 0 .6em;color:#3f5e28;font-size:21px;line-height:1.3}
main>p:first-child{max-width:none;margin:24px 0;color:#476457;font-size:15px}main>h2:first-of-type{margin-top:23px}#s1+p{padding:18px 24px;background:#eef4dd;border-left:4px solid #7a9c27;margin:0;font-size:19px}
.scroll{overflow:auto;margin:18px 0 25px;border-radius:7px;border:1px solid #d9e1d7}table{width:100%;border-spacing:0;font:14px/1.48 "Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums;background:white}td,th{text-align:left;vertical-align:top;padding:10px 11px}th{background:#1d5749;color:white}td{border-bottom:1px solid #dae6df}td:first-child{font-weight:600}tr:nth-child(even){background:#f0f5f0}
figure{margin:28px 0}svg{display:block;min-width:680px;width:100%}figcaption,.ruta{font-size:14px;color:#476457}summary{font-weight:600;cursor:pointer;color:#175546}details{padding:13px 18px;background:white;border:1px solid #d7e1d8;border-radius:7px;margin:9px 0}details[open] .scroll{max-height:65vh}details th{position:sticky;top:0}
footer{padding:42px 0}code{font-size:.92em} @page{margin:15mm}
@media print{body{font-size:10pt;background:white}main,header div{width:100%}header,th,nav a,header small{background:white;color:#164b3d}nav{display:none}h2,h3,summary{break-after:avoid}tr,figure{break-inside:avoid}table{font-size:8pt}th,td{padding:4px}th{border-bottom:2px solid #345}details[open] .scroll,.scroll{max-height:none;overflow:visible}details th{position:static}svg{min-width:0}details{padding:5px}a{color:inherit}}
</style></head><body id="portada"><header><div><small>PARAGUAY &nbsp; / &nbsp; VIVIENDAS &nbsp; / &nbsp; V0.8 EXPERIMENTAL</small>
<h1>Evaluación residencial de energía en Paraguay</h1>
<nav>"""+''.join(f'<a href="#{id}">{t}</a>' for id,t in zip(['s1','s2','s3','s4','s5','s6','s7','HUMEDAD','CONVENCIONAL','DICCIONARIO','datos','revision'],['Dictamen','Método','Servicio','Reserva','Cubiertas','Ventanas y particiones','Proyectos','Humedad','Caso convencional','Ecuaciones','Tablas','Revisión']))+"""</nav></div></header><main>"""
fin="""</main><footer><a href="#portada">VOLVER AL INICIO ↑</a></footer>
<script>let cerrados=[];onbeforeprint=()=>{cerrados=[...document.querySelectorAll('details:not([open])')];cerrados.forEach(d=>d.open=true)};onafterprint=()=>cerrados.forEach(d=>d.open=false)</script></body></html>"""
html=inicio+md('INFORME')+md('HUMEDAD')+md('CONVENCIONAL')+md('DICCIONARIO')+anexo()+fin
assert '@@' not in html and all('id="'+a+'"' in html for a in re.findall('href="#([^"]+)"',html))
(root/'Informe-tecnico-V08.html').write_text(html,encoding='utf8',newline='\n')
