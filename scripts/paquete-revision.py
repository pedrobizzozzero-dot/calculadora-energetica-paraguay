"""Edición experimental 0.5. Preparación local del expediente de auditoría."""
from pathlib import Path
import hashlib
import subprocess
import sys
import zipfile

raiz = Path(__file__).resolve().parents[1]
estudio = '667ee326cc457dce3a0c4d95be71e2a4c547b945'
destino = Path(sys.argv[1]) if len(sys.argv)>1 else raiz.parent/'Revision-tecnica-05.zip'
incluir = [
    "LEER-PRIMERO.html", "Calculadora-GBC.html", "manual-usuario.*", "guia-aplicacion.*",
    "memoria-validacion.*", "documentacion/*.html", "documentacion/ecuaciones.csv", "DICCIONARIO_DATOS.md",
    "documentacion/datos/*.csv", "documentacion/datos/*.json", "revision-tecnica/CONTROL-05.md",
    "revision-tecnica/COMPROBACION_ENERGYPLUS.csv", "revision-tecnica/MASA_LUQUE.csv",
    "revision-tecnica/PARTICIONES_EP.csv", "revision-tecnica/PASO_TERMICO_V0.3.csv",
    "revision-tecnica/PRUEBAS_SENSIBILIDAD.csv", "revision-tecnica/RESULTADOS_CASO_MANUAL.csv",
    "revision-tecnica/RESULTADOS_V0.3.csv", "revision-tecnica/SENSIBILIDAD_V0.3.csv",
    "revision-tecnica/MEMORIA_CALCULO_MENSUAL.csv",
    "casos/vivienda-80.json", "casos/*/*.js", "casos/*/*.idf", "casos/*/*.csv", "casos/*/energyplus/*.idf",
    "data/*.js", "data/clima/*.js", "data/clima/*.csv", "tests/*.cjs",
    "src/*.js", "src/estilos.css", "index.html", "recursos/*.svg", "recursos/*.png", "recursos/OFL.txt",
    "recursos/montserrat.woff2", "scripts/reproducir-05.cjs", "scripts/masa.cjs",
    "scripts/generar-energyplus.cjs", "scripts/revisar-multizona.cjs", "scripts/generar-resultados.cjs",
    "scripts/banco_energyplus.py", "scripts/particiones.py", "scripts/comparar_energyplus.py"
]
def git(*args):
    return subprocess.check_output(['git', *args],cwd=raiz)

archivos=set()
for patron in incluir:
    elementos=list(raiz.glob(patron))
    if not elementos:
        raise FileNotFoundError(patron)
    archivos.update(elementos)
historicos=git('ls-tree','-r','--name-only',estudio,'investigacion/motor-energyplus',
    'data','src','tests','casos/vivienda-urbana-luque','scripts/generar-energyplus.cjs').decode().splitlines()
huellas=[]
with zipfile.ZipFile(destino,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=8) as paquete:
    def guardar(nombre,datos):
        paquete.writestr(nombre,datos)
        huellas.append(hashlib.sha256(datos).hexdigest()+'  '+nombre)
    for archivo in sorted(archivos):
        guardar(archivo.relative_to(raiz).as_posix(),archivo.read_bytes())
    for ruta in historicos:
        if ruta.endswith(('.cjs','.py','.js','.csv','.json','.idf')) and ruta not in (
            'src/interfaz.js','src/ayuda.js','investigacion/motor-energyplus/graficar.py'):
            guardar('Estudio/'+ruta,git('show',estudio+':'+ruta))
    paquete.writestr('SHA256.txt','\n'.join(huellas)+'\n')
with zipfile.ZipFile(destino) as paquete:
    assert paquete.testzip() is None
    for fila in huellas:
        h,n=fila.split('  ',1)
        assert h==hashlib.sha256(paquete.read(n)).hexdigest()
    print(destino,len(paquete.namelist()),'archivos',destino.stat().st_size,'bytes')
