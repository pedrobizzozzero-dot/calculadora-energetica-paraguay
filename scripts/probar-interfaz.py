from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
def abrir(mobile=False):
    page=b.new_page(viewport=dict(width=390 if mobile else 1440,height=844 if mobile else 960),offline=True,accept_downloads=True)
    page.set_default_timeout(4500)
    page.on("pageerror",lambda e: errores.append(e))
    page.goto(Path('Calculadora-GBC.html').resolve().as_uri())
    page.evaluate("document.fonts.ready")
    return page
def click(action):
    pg.locator(f'[data-accion="{action}"]').first.click()
def ir(p):
    if pg.viewport_size["width"]<730: pg.locator("#menu").click()
    pg.locator(f'nav [data-pagina="{p}"]').click()
    pg.evaluate('scrollTo(0,0)')
def captura(nombre):
    if "--capturas" in sys.argv: pg.screenshot(path=f"recursos/{nombre}.png")
def texto():
    return pg.locator('#panel').inner_text()
errores=[]
with sync_playwright() as w:
    b=w.chromium.launch(channel='chrome',headless=True)
    for movil in [False,True]:
        pg=abrir(movil)
        click("ejemplo")
        for i,p in enumerate(["proyecto","sistemas","envolvente","activos","resultados"]):
            ir(p)
            assert pg.evaluate("document.body.scrollWidth")<=pg.viewport_size["width"]
            print(p,pg.evaluate("document.body.scrollWidth"),texto()[:108])
            if not movil:
                captura(f"paso{i+1}")
                if i==2:
                    pg.locator('[data-accion="matriz-tipo"]').first.evaluate('el=>scrollTo(0,el.closest("section").getBoundingClientRect().top+scrollY-80)')
                    captura('matriz')
            elif p=="envolvente": captura("movil")
    if "--solo-capturas" in sys.argv:
        assert not errores, errores
        sys.exit(0)
    pg=abrir()
    print('fuentes',pg.evaluate('[...document.fonts].map(f=>[f.family,f.status])'))
    ir('envolvente')
    click('medida')
    x=pg.locator('[data-celda="0-0"]')
    assert x.input_value()=='4'
    x.fill("5")
    x.press('Tab')
    assert '99,9' in texto()
    pg.locator('[data-accion="matriz-tipo"][data-tipo="ventana"]').click()
    x.fill("45")
    x.press('Tab')
    assert x.input_value()=='2'
    x.fill('3')
    x.press('Tab')
    assert '13,8' in texto()
    ir('proyecto')
    click("ejemplo")
    click("guardar")
    click("abrir")
    click("abrir-guardado")
    assert '25,39' in texto()
    pg.locator('summary').filter(has_text="Evaluar estrategias").click()
    click('ensayar')
    print(pg.locator('#medidas').inner_text())
    for action in ['exportar-proyecto','memoria']:
        click("exportar")
        with pg.expect_download() as get:
            pg.locator(f'dialog [data-accion="{action}"]').click()
        down=get.value
        print(down.suggested_filename,down.path().stat().st_size)
        pg.keyboard.press('Escape')
    click("nuevo") if pg.locator('[data-accion=nuevo]').count() else ir('proyecto')
    click('nuevo')
    ir('sistemas')
    ir('envolvente')
    pg.locator('[data-lista="proyecto.ambientes"][data-accion=agregar]').click()
    ir('activos')
    click('abrir')
    pg.locator('#archivo').set_input_files('casos/vivienda-80.json')
    pg.wait_for_timeout(750)
    print(texto()[:340])
    assert '25,39' in texto()
    for k in ['biblioteca','validacion','clima','avanzada','ayuda']: ir(k)
    for clave, paginas in [('manual-usuario',7),('guia-aplicacion',17),('memoria-validacion',16)]:
        pg.locator(f'[data-doc="{clave}"]').click()
        assert pg.locator('.guia .hoja').count()==paginas
        assert pg.evaluate('[...document.querySelectorAll(".guia img")].every(i=>i.naturalWidth>0)')
        with pg.expect_download() as get:
            click('manual-descargar')
        archivo=get.value.path()
        assert get.value.suggested_filename==clave+'.html'
        assert 'src="recursos/' not in archivo.read_text(encoding="utf8")
        print(clave, paginas, archivo.stat().st_size)
    ir('validacion')
    click('caso-ambientes')
    print(texto()[:245])
    assert '21,26' in texto()
    pg.goto(Path("index.html").resolve().as_uri())
    ir("ayuda")
    pg.wait_for_timeout(400)
    assert pg.evaluate('[...document.querySelectorAll(".guia img")].every(i=>i.naturalWidth>0)')
    assert not errores,errores
    b.close()
