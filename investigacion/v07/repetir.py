"""Recalcular sin sobrescribir los ensayos publicados."""
from pathlib import Path
import tempfile,subprocess,csv,sys,shutil,os,math,hashlib,gzip,argparse
src=Path(__file__).resolve().parent
repo=src.parents[1]

def comparar(f,g):
    def leer(p):
        with p.open(encoding='utf-8-sig') as stream:return list(csv.reader(stream))
    a,b=leer(f),leer(g)
    assert len(a)==len(b),f
    for u,v in zip(a,b):
        assert len(u)==len(v),f
        for x,y in zip(u,v):
            if x==y:continue
            assert math.isclose(float(x),float(y),abs_tol=1e-7,rel_tol=1e-8),(f,x,y)
    return len(a)-1

def repetir(base,clima):
    nuevo=base/'calculadora'
    for carpeta in ['data','src','casos','tests','documentacion/datos','investigacion/v06','investigacion/v07']:
        for f in (repo/carpeta).rglob('*'):
            if carpeta.endswith('v07') and f.parent!=src:continue
            if f.suffix in ('.py','.cjs','.js','.json','.gz','.idf') and f.is_file():
                g=nuevo/f.relative_to(repo)
                g.parent.mkdir(parents=True,exist_ok=True)
                shutil.copyfile(f,g)
    d=nuevo/'investigacion/v07'
    def call(*args):
        subprocess.run(args,cwd=d,check=True,env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1','PYTHONUTF8':'1'})
    py=sys.executable
    call(py,'plan7.py')
    call(py,'simular7.py','diagnostico','--clima',clima)
    call(py,'paso20.py')
    for mod in ('diagnostico','extra','aislar','anterior'):call('node','ejecutar.cjs',mod)
    for mod in ('diagnostico','anterior'):call(py,'evaluar.py',mod)
    call(py,'simular7.py','reserva','--clima',clima)
    call('node','ejecutar.cjs','reserva')
    call(py,'evaluar.py','reserva')
    call(py,'recursos.py')
    call('node','historicos.cjs')
    call(py,'luque.py')
    call(py,'verificar.py')
    n=0;total=0
    for f in sorted(d.rglob('*.csv')):
        if f.name.startswith('numerico-'):continue
        total+=comparar(src/f.relative_to(d),f)
        n+=1
    files=list((src/'horas').glob('*.gz'))
    def hashfil(f):
        with gzip.open(f,'rb') as fd:return hashlib.file_digest(fd,'sha256').digest()
    for f in files:
        assert hashfil(f)==hashfil(d/'horas'/f.name),f.name
    print('Repetición verificada',n,'tablas',total,'filas y',len(files),'archivos horarios idénticos')

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Ejecutar sin -O')
    p=argparse.ArgumentParser()
    p.add_argument('--clima',type=Path,default=repo.parent/'clima')
    args=p.parse_args()
    with tempfile.TemporaryDirectory(prefix='consolidacion07-') as temp:
        repetir(Path(temp),args.clima.resolve())
