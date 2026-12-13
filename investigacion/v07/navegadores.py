from pathlib import Path
from playwright.sync_api import sync_playwright
import csv, json, tempfile
root=Path(__file__).resolve().parent
html=root/'Calculadora-experimental-V07.html'
work=root.parents[2]/'ep07'
work.mkdir(parents=True,exist_ok=True)
reg=[]
with sync_playwright() as p:
 for canal in ['chrome','msedge']:
    b=p.chromium.launch(channel=canal,headless=True)
    page=b.new_page(viewport={'width':1440,'height':980})
    errores=[]
    page.on('pageerror',lambda e:errores.append(str(e)))
    page.context.set_offline(True)
    page.goto(html.as_uri())
    print(canal,page.title(),errores,page.locator('#navegacion').inner_text()[:220],flush=True)
    page.locator('#navegacion [data-pagina="avanzada"]').click(timeout=5000)
    for caso,archivo in [('actual','vivienda80'),('unica','luque-unica'),('zonas','luque-zonas')]:
        page.select_option('#origen07',caso)
        page.click('[data-accion=comparar07]')
        page.wait_for_function("!document.querySelector('[data-accion=comparar07]').disabled")
        print(caso,page.locator('#balance07').inner_text()[:155],errores,flush=True)
        assert page.locator('.dato07').count()==1
        with page.expect_download() as dl:
            page.get_by_text('Descargar comparación CSV',exact=True).click()
        with tempfile.TemporaryDirectory() as temp:
            dst=Path(temp)/'x.csv'
            dl.value.save_as(dst)
            with dst.open() as f:rows=list(csv.DictReader(f))
        assert len(rows)==108
        ref=json.loads((root/'resultados'/(archivo+'.json')).read_text())
        assert abs(float(rows[-1]['C2'])-ref['nuevo']['pct'])<1e-6
        reg.append([canal,b.version,caso,rows[-1]['C2'],page.locator('#balance07 .bajada').last.inner_text(),len(errores)])
        if caso=='actual':page.screenshot(path=str(work/(canal+'07.png')))
    page.set_viewport_size({'width':390,'height':844})
    print('Ancho móvil',page.evaluate('document.documentElement.scrollWidth'))
    page.screenshot(path=str(work/(canal+'m07.png')))
    assert not errores
    b.close()
with (root/'resultados/navegadores.csv').open('w',encoding='utf8',newline='') as f:
 csv.writer(f,lineterminator='\n').writerows([['navegador','version','caso','ahorro_pct','duracion','errores'],*reg])
