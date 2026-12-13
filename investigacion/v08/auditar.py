"""Control de los datos registrados y contraste específico del servicio."""
from plan08 import *
from comparar import leer,guardar
from simular import sha
import statistics as st,gzip,math
from collections import defaultdict
out=ROOT/'resultados'
def control():
    manifiesto=[r for f in sorted(ROOT.glob('manifiesto*.csv')) for r in leer(f)]
    assert len(manifiesto)==len(set(r['caso'] for r in manifiesto))==39
    for r in manifiesto:
        n=r['caso']
        assert r['shaIDF']==sha(ROOT/'entradas'/(n+'.idf'))
        assert int(r['severos'])==int(r['avisos'])==0
        assert '0 Severe Errors' in (ROOT/'avisos'/(n+'.err')).read_text()
        cl=work/'meteo'/r['epw']
        if cl.exists():assert sha(cl)==r['shaEPW']
    num=[r for f in out.glob('numerico*.csv') for r in leer(f)]
    assert len(num)==50 and max(float(x['residuo_kWh']) for x in num)<.001
    assert max(float(x['max_W']) for x in num)<1e-5
    p=leer(out/'anual.csv');m=leer(out/'mensual.csv')
    assert len(p)==117 and len(m)==1404
    idx={(x['caso'],x['modelo']):x for x in p}
    for k,x in idx.items():
        mm=[r for r in m if (r['caso'],r['modelo'])==k]
        assert len(set(r['mes'] for r in mm))==12
        for campo in ('frio','calor','electricidad','final','fuera','Kh','IR'):
            assert abs(sum(float(r[campo]) for r in mm)-float(x[campo]))<1e-6
    for r in leer(out/'pares.csv'):
        a=idx[r['par'],r['modelo']];b=idx[r['caso'],r['modelo']]
        assert a['grupo']==b['grupo']==r['grupo']
        assert abs(float(a['final'])-float(b['final'])-float(r['ahorro_kWh']))<1e-7
        assert abs(float(r['error_pp'])-float(r['ahorro_pct'])+float(r['ahorro_EP_pct']))<1e-7
    for r in leer(out/'servicio15.csv'):
        for k in ['fuera','Kh','h']:
            assert abs(float(r['programadas' if k=='h' else k])-float(r['inicio_'+k])-float(r['resto_'+k]))<1e-6
        assert float(r['fuera'])<=float(r['programadas'])
    for r in leer(out/'humedad.csv'):
        assert float(r['residuo_abs_kg'])<1e-8 and 0<=float(r['HR_int'])<=100.0001
    assert len(leer(out/'proyectos.csv'))==156
    for r in leer(out/'proyectos.csv'):
        assert abs(sum(float(r[k]) for k in 'refrigeracion calefaccion iluminacion equipos acs ventiladores'.split())-float(r['total']))<1e-6
    print('39 referencias, 50 trayectorias JS, 117 totales, 1404 meses y 156 filas de proyectos comprobados.')
def estratos():
    # Se usa el punto de rocío horario original como clasificador. No sustituye la humedad del aire de retorno.
    with gzip.open(ROOT/'series/P1500-EP.csv.gz','rt') as f:a=list(csv.DictReader(f))
    with gzip.open(ROOT/'series/KP1500-EP.csv.gz','rt') as f:b=list(csv.DictReader(f))
    with gzip.open(ROOT/'series/P1500-C2.csv.gz','rt') as f:c=list(csv.DictReader(f))
    with gzip.open(ROOT/'series/P1500-C1.csv.gz','rt') as f:d=list(csv.DictReader(f))
    met=json.loads((work/'meteo/AS.json').read_text())['horas']
    assert len(a)==len(b)==len(c)==len(d)==35040
    tot=defaultdict(lambda:defaultdict(float))
    for i,filas in enumerate(zip(a,b,c,d)):
        if not float(filas[0]['mando']):continue
        tramo='inicio' if i//4%24 in [21,22] else 'resto'
        grupo='mayor13' if met[i//4][1]>13 else 'hasta13'
        for r,m in zip(filas,('EP','seco','C2','C1')):
            des=max(0,float(r['aire'])-25,18-float(r['aire']))
            for g in (grupo,'total'):
                t=tot[g,tramo,m]
                t['h']+=.25;t['fuera_h']+=.25*(des>.1);t['Kh']+=des/4
                t['frio_kWh']+=float(r['frio'])/36e5
                if m in ['EP','seco']:t['suministro_kWh']+=float(r['suministro'])/36e5
    guardar(out/'estratos.csv',[dict(rocio=g,tramo=t,modelo=m,**r) for (g,t,m),r in tot.items()])
if __name__=='__main__':
    if not __debug__:raise RuntimeError('Ejecutar sin -O')
    control()
    if '--estratos' in sys.argv:estratos()
