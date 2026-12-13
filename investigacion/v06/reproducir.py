"""Repetición aislada, sin sobrescribir la evidencia que se contrasta."""
from pathlib import Path
import argparse, csv, gzip, hashlib, math, os, shutil, subprocess, sys, tempfile
from contextlib import nullcontext

ORIGEN=Path(__file__).resolve().parent
PROYECTO=ORIGEN.parents[1]

def huella(f):
    with (gzip.open(f,'rb') if f.suffix=='.gz' else f.open('rb')) as archivo:
        return hashlib.file_digest(archivo,'sha256').hexdigest()

def contrastar(rel,destino):
    a,b=ORIGEN/rel,destino/rel
    with a.open(encoding='utf-8-sig') as fa,b.open(encoding='utf-8-sig') as fb:
        iz,de=[list(csv.DictReader(f)) for f in (fa,fb)]
    assert len(iz)==len(de),rel
    for u,v in zip(iz,de):
        assert u.keys()==v.keys()
        for k,x in u.items():
            if k in ['ms','ms_mediana','rss_MiB','rss_proceso_max_MiB','segundos'] or x==v[k]:continue
            try:
                if math.isclose(float(x),float(v[k]),rel_tol=1e-8,abs_tol=1e-7):continue
            except ValueError:pass
            raise AssertionError((rel,u.get('caso'),k,x,v[k]))
    return len(iz)

def repetir(base,clima):
    repo=base/'calculadora'
    destino=repo/'investigacion/v06'
    destino.mkdir(parents=True,exist_ok=False)
    for f in ORIGEN.iterdir():
        if f.suffix in ('.py','.cjs') or f.name in ('respuesta-25.csv','plantilla.html'):
            shutil.copyfile(f,destino/f.name)
    for carpeta in ['src','data','tests','casos','documentacion/datos']:
        for f in (PROYECTO/carpeta).rglob('*'):
            if f.suffix in ('.js','.cjs','.json') and f.is_file():
                g=repo/f.relative_to(PROYECTO)
                g.parent.mkdir(parents=True,exist_ok=True)
                shutil.copyfile(f,g)
    work=base/'ep06'
    def ejecutar(*args):
        subprocess.run(args,cwd=destino,check=True,env={**os.environ,'PYTHONUTF8':'1','PYTHONDONTWRITEBYTECODE':'1'})
    for nombre in ['plan.py','exactos.py']:ejecutar(sys.executable,nombre)
    ejecutar('node','auditar05.cjs')
    for grupo in ('control','desarrollo','vivienda','reserva'):
        ejecutar(sys.executable,'simular.py',grupo,'--work',work,'--clima',clima)
        if grupo=='desarrollo':ejecutar('node','--test','fisica.test.cjs')
        ejecutar('node','ejecutar.cjs',work,grupo)
    ejecutar(sys.executable,'comparar.py','--work',work,'--reserva')
    ejecutar(sys.executable,'diagnostico.py','--work',work)
    ejecutar(sys.executable,'verificar.py')
    ejecutar(sys.executable,'graficos.py')
    archivos=[*ORIGEN.glob('manifiesto-*.csv'),*ORIGEN.glob('resultados/*.csv'),ORIGEN/'matriz.csv',ORIGEN/'auditoria05.csv']
    n=sum(contrastar(f.relative_to(ORIGEN),destino) for f in archivos)
    print(len(archivos),'tablas reproducidas con',n,'filas. Se excluyen tiempos y memoria.')
    series=sorted(ORIGEN.glob('horarios/*.csv.gz'))
    assert len(series)==44
    diferentes=[f.name for f in series if huella(f)!=huella(destino/'horarios'/f.name)]
    print('CSV horarios idénticos tras descomprimir',len(series)-len(diferentes),'de',len(series))
    if diferentes:raise AssertionError(('Revisar diferencias de precisión o plataforma',diferentes))

def main():
    if not __debug__:raise ValueError('Ejecutar sin -O')
    p=argparse.ArgumentParser()
    p.add_argument('--clima',type=Path,default=PROYECTO.parent/'clima')
    p.add_argument('--destino',type=Path,help='Carpeta nueva para conservar la repetición y los SQL')
    a=p.parse_args()
    clima=a.clima.resolve()
    esperadas={}
    for f in ORIGEN.glob('manifiesto-*.csv'):
        with f.open(encoding='utf-8-sig') as fp:
            for r in csv.DictReader(fp):esperadas[r['clima']]=r['sha256_epw']
    for estacion,cod in [('862180','AS'),('862970','IT'),('860680','BQ')]:
        archivos=list(clima.rglob('*'+estacion+'*2007-2021.epw'))
        if len(archivos)!=1 or huella(archivos[0])!=esperadas[cod+'.epw']:
            raise ValueError('Se requiere un EPW idéntico al manifiesto para '+cod+' en '+str(clima))
    if a.destino:a.destino.mkdir(parents=True,exist_ok=False)
    with (nullcontext(a.destino) if a.destino else tempfile.TemporaryDirectory(prefix='repetir-v06-')) as d:
        repetir(Path(d).resolve(),clima)
if __name__=='__main__':main()
