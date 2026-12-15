"""Comprueba el HTML portátil con red desactivada, archivos y dos tamaños."""
import argparse
import csv
import json
from pathlib import Path
import sys

ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parents[2]/'herramientas'/'navegadores'))
from playwright.sync_api import sync_playwright

def prueba(b, carpeta, archivo):
    pagina=b.new_page(viewport={'width':1440,'height':950},accept_downloads=True)
    pagina.context.set_offline(True)
    pagina.set_default_timeout(20000)
    errores=[]
    red=[]
    pagina.on('pageerror',lambda e: errores.append(str(e)))
    pagina.on('request',lambda r: red.append(r.url) if r.url.startswith(('http:','https:')) else None)
    pagina.goto(archivo.resolve().as_uri())
    assert 'V0.9a' in pagina.title()
    nav=lambda t: pagina.locator(f'#navegacion [data-pagina="{t}"]').click()
    accion=lambda t: pagina.locator(f'[data-accion="{t}"]').first
    def descarga(t):
        with pagina.expect_download() as dl:
            accion(t).click()
        return dl.value
    def csv_resultados():
        f=descarga('csv08')
        assert 'V09a' in f.suggested_filename
        with f.path().open(encoding='utf-8-sig') as fd:
            r=list(csv.DictReader(fd))
        assert len(r)==26 and all(x['motor']=='C2' and float(x['frio_termico_kWh'])>=0 for x in r)
        return r
    nav('resultados')
    hist=csv_resultados()
    assert {x['referencia_automatica'] for x in hist}=={'V0.8'}
    nav('sistemas')
    accion('activar09').click()
    assert 'Paraguay experimental PY-ENV-09a-1' in pagina.locator('main').inner_text()
    accion('producto09').click()
    for nombre,valor in {'nombre':'Panel de prueba', 'mm':'65','u':'.42','reflectancia':'.65','sri':'84'}.items():
        pagina.locator('#ficha09 [name="'+nombre+'"]').fill(valor)
    accion('guardarProducto09').click()
    pagina.locator('dialog[open]').wait_for(state='hidden')
    assert 'Panel de prueba' in pagina.locator('main').inner_text()
    nav('resultados')
    nuevo=csv_resultados()
    assert {x['referencia_automatica'] for x in nuevo}=={'PY-ENV-09a-1'}
    assert float(nuevo[0]['frio_termico_kWh'])!=float(hist[0]['frio_termico_kWh'])
    pagina.locator('[data-mes="5"]').first.click()
    assert 'Junio' in pagina.locator('#detalle-mes').inner_text()
    accion('ideal08').click()
    assert 'Servicio común' in pagina.locator('#ideal08').inner_text()
    pagina.screenshot(path=str(carpeta/'navegador.png'))
    pagina.set_viewport_size({'width':390,'height':844})
    assert pagina.evaluate('document.documentElement.scrollWidth')==390
    pagina.set_viewport_size({'width':1440,'height':950})
    nav('sistemas')
    accion('activar09').click()
    nav('resultados')
    assert csv_resultados()==hist
    assert not errores,errores
    assert not red,red
    pagina.close()
    return {'archivo':archivo.name,'navegador':b.version,'sin_red':True,'ancho_movil':390,
            'filas_CSV':26,'alta_producto':True,'referencia_reversible':True,'errores':len(errores)}

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--archivo',type=Path,default=ROOT/'Calculadora-experimental-V09a.html')
    p.add_argument('--canal',choices=['chrome','msedge'],default='chrome')
    a=p.parse_args()
    carpeta=ROOT.parents[2]/'ep09a'
    carpeta.mkdir(exist_ok=True)
    with sync_playwright() as w:
        b=w.chromium.launch(channel=a.canal,headless=True)
        salida=prueba(b,carpeta,a.archivo)
        b.close()
    print(salida)
    (ROOT/'resultados'/f'navegador-{a.canal}.json').write_text(
        json.dumps(salida,ensure_ascii=False,indent=2)+'\n',encoding='utf8',newline='\n')
