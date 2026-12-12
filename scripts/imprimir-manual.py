import sys

from playwright.sync_api import sync_playwright
from pathlib import Path
import pymupdf as fitz
from PIL import Image
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 p=b.new_page(offline=True)
 p.goto(Path('manual-usuario.html').resolve().as_uri())
 p.emulate_media(media='print')
 p.evaluate('document.fonts.ready')
 print('Imagenes rotas',p.evaluate('[...document.images].filter(i=>!i.naturalWidth).length'))
 print(p.evaluate('[...document.querySelectorAll(".hoja")].map(s=>Math.round(s.getBoundingClientRect().bottom-s.lastElementChild.getBoundingClientRect().bottom))'))
 p.pdf(path='Manual-Casa-80.pdf',prefer_css_page_size=True,print_background=True)
 b.close()
doc=fitz.open('Manual-Casa-80.pdf')
print(len(doc),[len(p.get_text()) for p in doc])
sheet=Image.new("RGB",(4*248,350*((len(doc)+3)//4)),'#ccc')
for i,p in enumerate(doc):
 pix=p.get_pixmap(matrix=fitz.Matrix(.409,.409))
 sheet.paste(Image.frombytes("RGB",(pix.width,pix.height),pix.samples),(248*(i%4),350*(i//4)))
if '--vista' in sys.argv: sheet.save('vista-manual.jpg',quality=90)
