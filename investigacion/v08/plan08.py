"""Matriz fijada antes de probar la reserva."""
from pathlib import Path
import os,sys,csv,json
ROOT=Path(__file__).resolve().parent
V7=ROOT.parent/'v07'
sys.path.insert(0,str(V7))
from plan7 import casos
from referencia import zonas
work=Path(os.environ.get('BANCO08', ROOT.parents[2]/'ep08')).resolve()

def lista():
    p={x['id']:x for x in casos()}
    def caso(nombre,base='V0',par='',medida='',grupo='diagnostico',**kw):
        c=dict(p[base],id=nombre,grupo=grupo,par=par,medida=medida,**kw)
        c['zonas']=list(zonas(c))
        return c
    for n in (0,750,1500,2250):
        yield caso('P'+str(n),limite=n)
    yield caso('Fijo',limite=1500)
    yield caso('Euler',limite=1500)
    yield caso('N35',par='P0',medida='area',wwr=.35)
    yield caso('N28',par='P0',medida='vidrio_util',wwr=.28)
    yield caso('N35s',par='N35',medida='proteccion',wwr=.35,sombra=.55)
    for eps in (50,100):
        yield caso('Dia'+str(eps),'D2_50','Dia50' if eps==100 else '','aislamiento' if eps==100 else '',uso='dia',eps=eps)
    for id,base,m,cambio,datos in [
      ('R1','D2_50','aislamiento',dict(eps=100),dict(clima='BQ',L=4.5,W=6.5,azimut=45,wwr=.18,metal=True,contacto=True,mezcla=15)),
      ('R2','V0','area',dict(wwr=.42),dict(clima='AS',L=5.5,W=4.5,azimut=270,wwr=.23,limite=1650)),
      ('R3','AMT50','color',dict(alpha=.28),dict(clima='IT',tipo='ceramica',uso='mixto',segunda=26,L=5,W=7.5,azimut=90,wwr=.21,limite=2000)),
      ('R4','V0','factor',dict(g=.38),dict(clima='BQ',tipo='ligera',L=6.5,W=4,azimut=225,wwr=.32,limite=1200))]:
        yield caso(id,base,grupo='reserva',**datos)
        yield caso(id+'b',base,id,m,'reserva',**(datos|cambio))
        if datos.get('limite'):
            yield caso(id+'i',base,grupo='ideal',**(datos|dict(limite=0)))
            yield caso(id+'bi',base,grupo='ideal',**(datos|cambio|dict(limite=0)))

if __name__=='__main__':
    keys='id grupo par medida clima tipo metal uso contacto mezcla L W Z azimut wwr eps alpha g sombra limite frio segunda calor'.split()
    with (ROOT/'matriz.csv').open('w',encoding='utf8',newline='') as f:
        w=csv.DictWriter(f,keys,extrasaction='ignore',lineterminator='\n')
        w.writeheader()
        for c in lista():w.writerow(c)
