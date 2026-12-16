"""Informe HTML local a partir de las secciones Markdown de este diagnóstico."""
import csv
import re
from html import escape
from pathlib import Path

D=Path(__file__).resolve().parent
docs=['README','N-04','N-08','N-01','REPRODUCIR']
def inline(t):
    def enlace(m):
        label,url=m.groups()
        if url.removesuffix('.md') in docs:
            url='#'+url[:-3]
        return f'<a href="{url}">{label}</a>'
    t=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',escape(t))
    return re.sub(r'\[([^\]]+)\]\(([^)]+)\)',enlace,t)

def grafico():
    with (D/'resultados/semanas.csv').open(encoding='utf8') as f:
        rows=list(csv.DictReader(f))
    svg=['<figure><figcaption>Brecha semanal de la respuesta de frío · C2 menos EP, kWh térmicos</figcaption>',
         '<svg viewBox="0 0 780 164" role="img" aria-label="La diferencia es negativa en 52 de los 53 bloques y se acentúa en verano">']
    for i in range(4):
        y=12+i*40
        svg.append(f'<path d="M35 {y}H775" stroke="#bfcfc9"/><text x="6" y="{y+5}">{-i}</text>')
    for j,r in enumerate(rows):
        v=float(r['brecha_frio_C2_EP'])
        x=36+14*j
        fill='#b34323' if v<-2 else '#126960'
        svg.append(f'<rect x="{x}" y="12" width="10" height="{-40*v}" fill="{fill}"><title>{r["desde"]} – {r["hasta"]} · {v:.2f} kWh</title></rect>')
        if j%6==0:
            svg.append(f'<text y="154" x="{x-6}">{r["desde"]}</text>')
    return ''.join(svg)+'</svg><small>Inicio de cada bloque en hora civil. Las barras naranjas señalan brechas inferiores a −2 kWh.</small></figure>'

def render(name):
    a=[f'<section id="{name}">']
    pre=tabla=lista=False
    for l in (D/(name+'.md')).read_text(encoding='utf8').splitlines()+['']:
        if l.startswith('```'):
            a.append('</pre>' if pre else '<pre>')
            pre=not pre
        elif pre:
            a.append(escape(l))
        elif l.startswith('|'):
            if l.startswith('|---'):
                continue
            tag='td' if tabla else 'th'
            if not tabla:
                a.append('<div class="tabla"><table>')
            tabla=True
            a.append('<tr>'+''.join(f'<{tag}>{inline(s.strip())}</{tag}>' for s in l.strip('|').split('|'))+'</tr>')
        elif l.startswith('- '):
            if not lista:
                a.append('<ul>')
            lista=True
            a.append('<li>'+inline(l[2:])+'</li>')
        elif not l:
            if tabla:
                a.append('</table></div>')
            if lista:
                a.append('</ul>')
            tabla=lista=False
        elif l.startswith('# '):
            a.append('<h1>'+inline(l[2:])+'</h1>')
        elif l.startswith('## '):
            a.append('<h2>'+inline(l[3:])+'</h2>')
        else:
            if l.startswith('Las semanas'):
                a.append(grafico())
            a.append('<p>'+inline(l)+'</p>')
    return '\n'.join(a)+'</section>'
head="""<!doctype html><html lang="es-PY"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Diagnósticos focalizados · V0.9a.1</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f5f6f2;color:#213437;font:17px/1.57 "Segoe UI",sans-serif}
header{padding:25px 5%;background:#123938;color:#fff;font-weight:650;letter-spacing:.04em}
nav{padding:13px 5%;background:#e3eeea;display:flex;gap:22px;flex-wrap:wrap}
a{color:#09655c;text-underline-offset:3px}main{max-width:1050px;margin:auto}
section{margin:28px 0;background:white;padding:4% 6%;border-top:5px solid #126960}
h1,h2{color:#123938;line-height:1.18}h1{font:700 clamp(28px,4vw,42px)/1.13 Georgia;margin:0 0 25px}
h2{margin-top:34px;font-size:23px}li{margin-bottom:9px}.tabla,pre{overflow:auto}
table{width:100%;border-collapse:collapse;font-size:15px;line-height:1.4;font-variant-numeric:tabular-nums}
td,th{padding:10px 9px;text-align:right;border-bottom:1px solid #d6dfdc}td:first-child,th:first-child{text-align:left}
th{background:#164b48;color:white}tr:nth-child(odd){background:#f1f6f4}figure,pre{margin:24px 0;background:#f2f6f4;padding:16px}
figcaption{font-weight:650}svg{display:block;margin:14px 0;width:100%;font-size:13px;fill:#345350}small{color:#41635e}
@media(max-width:680px){table{min-width:610px}body{font-size:16px}nav{gap:12px}}
@media print{body{font-size:10pt;background:white}nav{display:none}section{break-before:page;padding:0;border:0}section:first-child{break-before:auto}h1{font-size:23pt}h2{font-size:15pt;break-after:avoid}table{font-size:9pt}th{color:#123938}tr,figure{break-inside:avoid}pre{white-space:pre-wrap}}
</style><header>PARAGUAY · CALCULADORA ENERGÉTICA PARA VIVIENDAS</header>
<nav><a href="#README">Dictamen</a><a href="#N-04">Ventanas</a><a href="#N-08">Ambientes</a><a href="#N-01">Chapa</a><a href="#REPRODUCIR">Reproducción</a></nav><main>"""
html=head+''.join(map(render,docs))+'</main></html>'
for url in re.findall('href="(.*?)"',html):
    if url.startswith('#'):
        assert f'id="{url[1:]}"' in html
    elif not url.startswith('https:'):
        assert (D/url).is_file(),url
(D/'Informe-V09a1.html').write_text(html,encoding='utf8',newline='\n')
