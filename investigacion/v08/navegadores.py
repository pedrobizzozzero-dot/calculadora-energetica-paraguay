from pathlib import Path
from playwright.sync_api import sync_playwright
import csv,json,time
root=Path(__file__).resolve().parent
work=root.parents[2]/'ep08'
work.mkdir(exist_ok=True)
log=[]
def prueba(b,canal):
    p=b.new_page(viewport={'width':1440,'height':950})
    p.context.set_offline(True);p.set_default_timeout(12000)
    errors=[]
    p.on('pageerror',lambda e: (errors.append(str(e)),print('ERROR',e,flush=True)))
    p.goto((root/'Calculadora-experimental-V08.html').as_uri())
    print(p.title(),p.locator('#navegacion').inner_text()[:145],flush=True)
    def nav(t):p.locator('#navegacion [data-pagina="'+t+'"]').click()
    def accion(t):p.locator('[data-accion="'+t+'"]').first.click()
    for id in ['vivienda80','luque-unica','luque-zonas']:
        ref=json.loads((root.parent/'v07/resultados'/(id+'.json')).read_text(encoding='utf8'))['nuevo']
        if id!='vivienda80':
            accion('abrir')
            with p.expect_file_chooser() as ch:accion('importar-proyecto')
            start=time.monotonic()
            ch.value.set_files(work/'proyectos'/(id+'.json'))
            p.locator('dialog[open]').wait_for(state='hidden')
        if id=='vivienda80':start=time.monotonic()
        nav('resultados')
        p.locator('[data-accion="csv08"]').first.wait_for()
        duracion=time.monotonic()-start
        if id=='vivienda80':
            p.screenshot(path=str(work/'inicio08.png'))
            p.locator('[data-mes="5"]').first.click()
            assert 'Junio' in p.locator('#detalle-mes').inner_text()
            accion('ideal08')
            assert 'Servicio común' in p.locator('#ideal08').inner_text()
            accion('historico08')
            assert '25,39' in p.locator('main').inner_text()
            accion('volver08')
        with p.expect_download() as dl:accion('csv08')
        f=dl.value
        assert 'V08-C2' in f.suggested_filename
        with f.path().open(encoding='utf-8-sig') as fd:r=list(csv.DictReader(fd))
        assert len(r)==26
        for x in r:
            assert x['motor']=='C2'
            k=x['escenario'];i=int(x['mes'])
            val=ref[k]['meses'][i-1] if i else ref[k]['anual']
            assert abs(float(x['final_kWh'])-val['total'])<1e-6,(id,x['final_kWh'],val['total'])
        p.set_viewport_size({'width':390,'height':844})
        width=p.evaluate('document.documentElement.scrollWidth')
        p.set_viewport_size({'width':1440,'height':950})
        assert width==390
        print(id,canal,duracion,width,flush=True)
        log.append([canal,b.version,id,round(duracion,3),width,len(errors),len(r)])
    nav('sistemas')
    accion('catalogo08')
    assert 'py08-s9' in p.locator('main').inner_text()
    nav('avanzada')
    p.select_option('#modelo07','C1')
    accion('comparar07')
    p.locator('#balance07 .dato07').wait_for()
    with p.expect_download() as dl:p.locator('#balance07 button').click()
    assert 'V08-V05' in dl.value.suggested_filename and 'C1' in dl.value.suggested_filename
    assert not errors,errors
    p.close()
with sync_playwright() as w:
 for canal in ['chrome','msedge']:
    b=w.chromium.launch(channel=canal,headless=True)
    prueba(b,canal);b.close()
with (root/'resultados/navegadores.csv').open('w',encoding='utf8',newline='') as f:
 csv.writer(f,lineterminator='\n').writerows([['canal','version','proyecto','s','ancho390','errores','registros'],*log])
