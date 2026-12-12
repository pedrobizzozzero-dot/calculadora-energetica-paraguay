"""Genera los tres PDF a partir de las ediciones HTML autónomas."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import pymupdf as fitz
with sync_playwright() as w:
    b=w.chromium.launch(channel="chrome")
    for nombre in ["manual-usuario","guia-aplicacion","memoria-validacion"]:
        p=b.new_page(offline=True)
        p.goto(Path(nombre+".html").resolve().as_uri())
        p.emulate_media(media="print")
        p.evaluate("document.fonts.ready")
        assert not p.evaluate("[...document.images].some(i=>!i.naturalWidth)")
        margenes=p.evaluate('[...document.querySelectorAll(".hoja")].map(s=>Math.round(s.getBoundingClientRect().bottom-s.lastElementChild.getBoundingClientRect().bottom))')
        print(nombre,margenes)
        assert min(margenes)>50, "Espacio insuficiente para el pie de página"
        p.pdf(path=nombre+".pdf",prefer_css_page_size=True,print_background=True)
        p.close()
        doc=fitz.open(nombre+".pdf")
        assert len(doc)==len(margenes) and all(len(pag.get_text())>=150 for pag in doc)
        print(len(doc),"páginas verificadas")
        if "--vista" in sys.argv:
            sheet=Image.new("RGB",(4*230,326*((len(doc)+3)//4)),"#ccc")
            for i,pag in enumerate(doc):
                pix=pag.get_pixmap(matrix=fitz.Matrix(.38,.38))
                sheet.paste(Image.frombytes("RGB",(pix.width,pix.height),pix.samples),(230*(i%4),326*(i//4)))
            sheet.save("../"+nombre+"-control.jpg",quality=91)
        doc.close()
    b.close()
