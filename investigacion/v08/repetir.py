"""En copia independiente con límites de escritura. Compatible con Python 3.11."""
from pathlib import Path
import tempfile,subprocess,sys,os,shutil,argparse,gzip,hashlib,math,csv
src=Path(__file__).resolve().parent
repo=src.parents[1]
def cotejar(d):
    n=t=0
    for f in sorted(d.rglob('*.csv')):
        if f.name.startswith('numerico-'):continue
        rel=f.relative_to(d)
        def read(f):
            with f.open(encoding='utf8',newline='') as g:return list(csv.reader(g))
        a,b=read(src/rel),read(f)
        assert len(a)==len(b),(rel,len(a),len(b))
        for i,(x,y) in enumerate(zip(a,b)):
            assert len(x)==len(y)
            for j,(u,v) in enumerate(zip(x,y)):
                if u!=v:assert math.isclose(float(u),float(v),abs_tol=1e-7,rel_tol=1e-8),(rel,i,j,u,v)
        n+=1;t+=len(a)-1
    for f in (src/'series').glob('*.gz'):
        def digest(g):
            with gzip.open(g,'rb') as fd:return hashlib.file_digest(fd,'sha256').digest()
        assert digest(f)==digest(d/'series'/f.name),f
    for f in (src/'entradas').iterdir():assert f.read_bytes()==(d/'entradas'/f.name).read_bytes(),f.name
    print('Coinciden',n,'tablas',t,'filas, entradas y las 5 series de control.')
def repetir(base,clima):
    nuevo=base/'calculadora'
    for fam in ['src','data','casos','investigacion/v06','investigacion/v07','investigacion/v08']:
        for f in (repo/fam).rglob('*'):
            if fam.endswith('v08') and f.parent!=src:continue
            if f.suffix not in ('.js','.cjs','.py','.json') and f.name!='incumplimientos.csv':continue
            g=nuevo/f.relative_to(repo);g.parent.mkdir(exist_ok=True,parents=True);shutil.copyfile(f,g)
    d=nuevo/'investigacion/v08'
    def run(*args):
        subprocess.run(args,cwd=d,check=True,env={**os.environ,'PYTHONUTF8':'1','PYTHONDONTWRITEBYTECODE':'1','BANCO08':str(base/'ep08')})
    py=sys.executable
    run(py,'plan08.py')
    for g in ['diagnostico','control','seco','reserva','equivalente']:
        run(py,'banco.py',g,'--clima',clima)
        if g in ['diagnostico','reserva']:run('node','banco.cjs',g)
    run(py,'analizar.py')
    run(py,'humedad.py')
    cotejar(d)
if __name__=='__main__':
    if not __debug__:raise RuntimeError('Ejecutar sin -O')
    arg=argparse.ArgumentParser()
    arg.add_argument('--destino',type=Path)
    arg.add_argument('--clima',type=Path,default=repo.parent/'clima')
    op=arg.parse_args()
    if op.destino:
        op.destino.mkdir(exist_ok=False,parents=True)
        repetir(op.destino.resolve(),op.clima.resolve())
    else:
        with tempfile.TemporaryDirectory(prefix='evaluacion08-') as tmp:repetir(Path(tmp),op.clima.resolve())
