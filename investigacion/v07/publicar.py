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
def grafico():
    f={(r['modelo'],r['caso'],int(r['mes'])):float(r['frio']) for r in read('resultados/diagnostico-mensual.csv') if r['zona']=='Total'}
    s=['<svg role="img" aria-label="Cambio de demanda mensual de frío al duplicar el EPS en el techo de D2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 380" font-family="Arial,sans-serif" font-size="15" fill="#24403a">',
       '<rect width="860" height="380" fill="#f5f8f5" rx="15"/>',
       '<text x="24" y="31" font-weight="700">D2  ·  Cambio mensual de refrigeración</text><text x="830" y="31" text-anchor="end">100 mm − 50 mm de EPS  /  kWh térmicos</text>']
    for n in range(-12,11,2):
        y=182-12*n
        s.append(f'<path d="M55 {y}H830" stroke="{("#79928a" if n==0 else "#d9e3df")}"/><text x="42" y="{y+5}" text-anchor="end">{n}</text>')
    for j in range(1,13):
        x=86+64.7*(j-1)
        s.append(f'<text x="{x}" y="350" text-anchor="middle">{meses[j]}</text>')
        for k,(a,title,c) in enumerate([('EP','EnergyPlus','#14564b'),('C0','C0 original','#cb713d'),('C2','C2 experimental','#7b9c2d')]):
            v=f[a,'D2_100',j]-f[a,'D2_50',j]
            assert -12<=v<=10
            s.append(f'<rect x="{x-22+15*k}" y="{min(182,182-12*v)}" width="13" height="{abs(v)*12}" fill="{c}"><title>{meses[j]} · {title} · {fmt(v)} kWh</title></rect>')
            if j==1:
                l=200+165*k
                s.append(f'<rect x="{l}" y="49" width="13" height="13" fill="{c}"/><text x="{l+19}" y="61">{title}</text>')
    s.append('</svg>')
    return '\n'.join(s)
svg=grafico()
(root/'D2.svg').write_text(svg+'\n',encoding='utf8',newline='\n')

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
        elif t.startswith('!['):r.append('<figure><div class="scroll">'+svg+'</div><figcaption>Las barras bajo cero indican menor demanda de frío. Las barras sobre cero indican mayor demanda.</figcaption></figure>')
        else:r.append('<p>'+inline(t)+'</p>')
    return '\n'.join(r)

def anexo():
    r=['<h2 id="detalle">Comparación por proyecto y período</h2><p>La diferencia se calcula como C2 menos V0.5. Para ahorro porcentual se expresa en puntos porcentuales. El redondeo se aplica después de restar.</p>']
    his=read('resultados/historicos.csv')
    indic=dict(frio='Refrigeración · kWh térmicos',calor='Calefacción · kWh térmicos',clima='Climatización · kWh eléctricos',total='Energía final · kWh',fuera='Fuera de consigna · h',ahorro='Ahorro · kWh',pct='Ahorro · %')
    for id,name in [('vivienda80','Vivienda de 80 m²'),('luque-unica','Luque con zona única'),('luque-zonas','Luque por ambientes')]:
        rows=[['Período','Escenario','Indicador','V0.5','C2','Diferencia']]
        for x in sorted((x for x in his if x['caso']==id),key=lambda x:int(x['periodo'])):
            rows.append([meses[int(x['periodo'])],dict(base='Base',propuesta='Propuesta',comparacion='Comparación')[x['escenario']],indic[x['indicador']],*[fmt(x[k]) for k in ('V05','C2','diferencia')]])
        assert len(rows)==109
        r.append('<details><summary>'+name+'</summary>'+tabla(rows)+'</details>')
    r.append('<h2 id="reserva">Ahorro en la nueva reserva</h2>')
    rows=[['Variante','Medida','EP · kWh','C2 · kWh','EP · %','C2 · %','Error · puntos']]
    for x in read('resultados/reserva-pares.csv'):
        if x['modelo']=='C2':rows.append([x['caso'],x['medida'],*[fmt(x[k],3) for k in ['ahorro_EP_kWh','ahorro_kWh','ahorro_EP_pct','ahorro_pct','error_pp']]])
    assert len(rows)==13
    r.append(tabla(rows))
    r.append('<h2 id="servicio">Servicio con distintas capacidades</h2>')
    rows=[['Caso','Modelo','Frío ideal · kWh','Frío entregado · kWh','Electricidad · kWh','Aire · °C','Fuera · h','Inicio · h','Desvío · K·h','Recup. · h']]
    for x in read('resultados/servicio.csv'):
        rows.append([x['caso'],x['modelo'],*[fmt(x[k]) for k in ['frio_ideal','frio','electricidad','T_C','fuera','fuera_inicio','Kh','recuperacion_h']]])
    r.append(tabla(rows))
    rev=read('respuesta-25.csv')
    assert len(rev)==len(set(x['ID'] for x in rev))==25
    r.append('<h2 id="revision">Seguimiento de las 25 observaciones</h2>')
    for x in rev:
        r.append('<details><summary>'+e(' · '.join(x[k] for k in ['ID','Interpretación','estado07']))+'</summary>')
        r.append('<p>'+inline(x['evidencia07'])+'</p><p><b>Acción siguiente</b> · '+inline(x['siguiente'])+'</p><p class="ruta">'+e(x['archivo07'])+'</p></details>')
    return '\n'.join(r)

inicio="""<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Informe V0.7 · Calculadora Energética para Viviendas en Paraguay</title><style>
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
</style></head><body id="portada"><header><div><small>PARAGUAY &nbsp; / &nbsp; VIVIENDAS &nbsp; / &nbsp; V0.7 EXPERIMENTAL</small>
<h1>Consolidación del modelo térmico para viviendas en Paraguay</h1>
<nav>"""+''.join(f'<a href="#{id}">{t}</a>' for id,t in zip(['s1','s3','s4','s5','s6','s7','s8','DICCIONARIO','MATERIALES','detalle','revision'],['Dictamen','Cubiertas','Ventanas','Climatización','Reserva','Particiones','Proyectos','Ecuaciones','Materiales','Tablas','25 observaciones']))+"""</nav></div></header><main>"""
fin="""</main><footer><a href="#portada">VOLVER AL INICIO ↑</a></footer>
<script>let cerrados=[];onbeforeprint=()=>{cerrados=[...document.querySelectorAll('details:not([open])')];cerrados.forEach(d=>d.open=true)};onafterprint=()=>cerrados.forEach(d=>d.open=false)</script></body></html>"""
html=inicio+md('INFORME')+md('DICCIONARIO')+md('MATERIALES')+anexo()+fin
assert '@@' not in html and all('id="'+a+'"' in html for a in re.findall('href="#([^"]+)"',html))
(root/'Informe-tecnico-V07.html').write_text(html,encoding='utf8',newline='\n')
