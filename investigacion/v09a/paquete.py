"""Entrega ligera en la carpeta acordada, con originales técnicos fuera del ZIP."""
from pathlib import Path
import shutil
import zipfile

ROOT=Path(__file__).resolve().parent
DEST=ROOT.parents[2]/'Entrega V0.9a'
PRINCIPALES=['Calculadora-experimental-V09a.html','Informe-tecnico-V09a.html',
    'ALERTAS-TECNICAS.md','CONTINUIDAD-V09b.md','PROTOCOLO.md','DECISION-OPTICA.md','DICCIONARIO.md',
    'propiedades.json','evidencia.csv','matriz.csv']
TABLAS=['anual.csv','mensual.csv','pares.csv','estrategias.csv','sensibilidad.csv','particiones.csv',
        'zonas.csv','geometria.csv','optica-historica.csv','criterios.csv','incumplimientos.csv',
        'manifiesto.csv','numerico.csv','navegador-chrome.json']
archivos={n:ROOT/n for n in PRINCIPALES}
archivos.update({f'resultados/{n}':ROOT/'resultados'/n for n in TABLAS})
for origen in archivos.values():
    if not origen.is_file():
        raise FileNotFoundError(origen)
for n,origen in archivos.items():
    d=DEST/n
    d.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(origen,d)
zip_path=DEST/'Paquete-breve-V09a.zip'
with zipfile.ZipFile(zip_path,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for n in archivos:
        z.write(DEST/n,n)
with zipfile.ZipFile(zip_path) as z:
    assert z.testzip() is None
    assert set(z.namelist())==set(archivos)
print(f'{zip_path} ({len(archivos)} archivos, {zip_path.stat().st_size:,} bytes)')
