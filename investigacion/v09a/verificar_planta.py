"""Cómputo independiente para la reserva de 80 m² a partir del IDF emitido."""
import argparse
import csv
import json
import math
from pathlib import Path
import sqlite3

EXTERIORES={'Z1':'SO','Z2':'SE','Z3':'NO','Z4':'NE'}
VIDRIOS={'Z1':3.90,'Z2':3.90,'Z3':3.12,'Z4':3.90}
CONTACTOS={frozenset(('Z1','Z2')):13.0,frozenset(('Z1','Z3')):10.4,
           frozenset(('Z2','Z4')):10.4,frozenset(('Z3','Z4')):13.0}
VERTICALES={(0,-1,0):'S',(1,0,0):'E',(0,1,0):'N',(-1,0,0):'O'}

def vector_area(pts):
    a=[0.,0.,0.]
    for x,y in zip(pts,pts[1:]+pts[:1]):
        for i in range(3):
            j,k=(i+1)%3,(i+2)%3
            a[i]+=(x[j]-y[j])*(x[k]+y[k])/2
    return a

def casi(a,b):
    assert math.isclose(a,b,abs_tol=1e-7),(a,b)

def comprobar(d):
    items=list(csv.reader(d.joinpath('in.idf').read_text(encoding='utf8').replace(';','').splitlines()))
    xyz=lambda campos:[tuple(float(f) for f in campos[j:j+3]) for j in range(0,len(campos),3)]
    cuerpos={o[1]:o for o in items if o[0]=='BuildingSurface:Detailed'}
    x=json.loads(d.joinpath('entrada.json').read_text(encoding='utf8'))
    assert x['offset']==1 and x['contactos']=='mezcla'
    uso_por_hora={
        'Z1':set(range(20,24)) | set(range(0,6)),
        'Z2':set(range(20,24)) | set(range(0,6)),
        'Z3':{11,12,17,18,19,20},
        'Z4':set()
    }
    mezcla=[o for o in items if o[0]=='ZoneCrossMixing']
    assert len(mezcla)==4
    for o in mezcla:
        casi(float(o[5]),.015)
    consigna={o[1]:float(o[3]) for o in items if o[0]=='Schedule:Constant'}
    assert consigna['Fria']==24 and consigna['Caliente']==20
    pisos=0
    opacos=0
    huecos=0
    contactos={}
    for u,lados in EXTERIORES.items():
        z=next(z for z in x['zonas'] if z['id']==u)
        mando=next(o for o in items if o[:2]==['Schedule:Compact','On'+u])
        assert {i for i,v in enumerate(mando[6::2]) if v=='1'}==uso_por_hora[u]
        assert {i for i,v in enumerate(z['mando']) if v}==uso_por_hora[u]
        visto=[]
        for nombre,r in cuerpos.items():
            if r[4]!=u:continue
            pts=xyz(r[12:])
            v=vector_area(pts)
            area=math.sqrt(sum(k*k for k in v))
            if r[2]=='Floor':
                pisos+=area
                casi(area,20)
                casi(v[2],-20)
                casi(z['V'],52)
            if r[2]=='Roof':
                casi(v[2],20)
            if r[2]=='Wall' and r[6]=='Surface':
                op=cuerpos[r[7]]
                assert set(xyz(op[12:]))==set(pts)
                casi(sum(a*b for a,b in zip(v,vector_area(xyz(op[12:])))),-area*area)
                par=frozenset((u,op[4]))
                casi(area,CONTACTOS[par])
                contactos[par]=area
            if r[2]=='Wall' and r[6]=='Outdoors':
                az=VERTICALES[tuple(round(a/area) for a in v)]
                visto.append(az)
                cf=next(f for f in z['caras'] if f['id']==az)
                casi(cf['area']+cf['ventana'],area)
                opacos+=area
        assert set(visto)==set(lados)
        hueco=next(r for r in items if r[:2]==['FenestrationSurface:Detailed','Vidrio'+u])
        ar=math.sqrt(sum(i*i for i in vector_area(xyz(hueco[10:]))))
        casi(ar,VIDRIOS[u])
        casi(sum(f['ventana'] for f in z['caras']),ar)
        huecos+=ar
    casi(pisos,80)
    casi(opacos,93.6)
    casi(huecos,14.82)
    assert contactos.keys()==CONTACTOS.keys()
    sql=d/'ep'/'eplusout.sql'
    with sqlite3.connect(sql.resolve().as_uri()+'?mode=ro',uri=True) as db:
        zonas=list(db.execute('SELECT ZoneName,Volume,FloorArea FROM Zones'))
    assert sorted(x[0] for x in zonas)==sorted(EXTERIORES)
    for u,v,A in zonas:
        casi(v,52)
        casi(A,20)
    return dict(caso=d.name,piso_m2=pisos,volumen_m3=208,fachadas_brutas_m2=opacos,vidrio_m2=huecos,
           wwr_global=huecos/opacos,contactos_m2=sum(contactos.values()),verificacion='por vértices IDF, cómputo de planta, entrada C2 y zonas SQL')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('directorios',nargs='+',type=Path)
    args=p.parse_args()
    filas=[comprobar(d) for d in args.directorios]
    with Path(__file__).with_name('resultados').joinpath('geometria.csv').open('w',encoding='utf8',newline='') as f:
        wr=csv.DictWriter(f,fieldnames=list(filas[0]),lineterminator='\n')
        wr.writeheader()
        wr.writerows(filas)
    for r in filas:print(r)
