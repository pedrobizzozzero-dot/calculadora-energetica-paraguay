"""Genera IDF y series. Conserva el patrón de V0.7 y amplía la instrumentación."""
from plan08 import *
import simular7 as ep,sqlite3,subprocess,re,argparse
from referencia import modelo,columnas
from simular import sha,preparar
from concurrent.futures import ThreadPoolExecutor
from comparar import guardar
def tipo(c):
    return dict(c,grupo='ventana' if c['id'].startswith('N') or c['id']=='P0' else 'techo')
def pedidos(c,z):
    a=columnas(c,z)
    return {k:a[k] for k in ['aire','frio','calor','consigna','consignaH','mando']} | {
         'suministro':('Ideal'+z['id'],'Zone Ideal Loads Supply Air Total Cooling Energy'),
         'demanda':(z['id'],'Zone Predicted Sensible Load to Cooling Setpoint Heat Transfer Rate')}
def generar(c):
    s=modelo(tipo(c))
    if c['id'].startswith('S'):
        s=s.replace(',,,None,,None;',',,,ConstantSensibleHeatRatio,1,None;')
        assert s.count('ConstantSensibleHeatRatio,1,')==len(c['zonas'])
    if c['id']=='Fijo':s+='ConvergenceLimits,15,20;\n'
    if c['id']=='Euler':s=s.replace('AnalyticalSolution','EulerMethod')
    for z in c['zonas']:
        for key,name in pedidos(c,z).values():s+=f'Output:Variable,{key},{name},Timestep;\n'
    return s
def pasos(d,c):
    with sqlite3.connect((d/'ep/eplusout.sql').resolve().as_uri()+'?mode=ro',uri=True) as db:
        indices={(key.upper(),name):i for i,key,name in db.execute('SELECT ReportDataDictionaryIndex,KeyValue,Name FROM ReportDataDictionary WHERE ReportingFrequency="Zone Timestep"')}
        t={i:k for k,(i,) in enumerate(db.execute('SELECT TimeIndex FROM Time WHERE IntervalType=-1 AND Interval=15 AND COALESCE(WarmupFlag,0)=0 ORDER BY TimeIndex'))}
        assert len(t)==35040,len(t)
        cols={i:[None]*35040 for i in indices.values()}
        for i,j,v in db.execute('SELECT TimeIndex,ReportDataDictionaryIndex,Value FROM ReportData'):
            if i in t and j in cols:cols[j][t[i]]=v
    for z in c['zonas']:
        reg={k:cols[indices[key.upper(),name]] for k,(key,name) in pedidos(c,z).items()}
        with (d/(z['id']+'-15.csv')).open('w',newline='') as f:
            w=csv.writer(f,lineterminator='\n')
            w.writerow(reg)
            for k,r in enumerate(zip(*reg.values())):
                assert None not in r
                h=k//4%24
                assert r[5]==z['mando'][h]
                if r[5]:assert abs(r[3]-z['frio'])<.001 and abs(r[4]-c['calor'])<.001
                else:assert r[1]+r[2]<.1
                w.writerow(r)
def ejecutar(c):
    id=c['id']
    d=work/id
    s=generar(c)
    ep.guardar(ROOT/'entradas'/(id+'.json'),json.dumps(c,ensure_ascii=False,indent=1)+'\n')
    ep.guardar(ROOT/'entradas'/(id+'.idf'),s)
    ep.guardar(d/'in.idf',s)
    cl=work/'meteo'/(('seco-' if id.startswith('K') else '')+c['clima']+'.epw')
    if not args.leer:
        with (d/'salida.log').open('w') as f:
            subprocess.run(['energyplus','-w','../meteo/'+cl.name,'-d','ep','in.idf'],cwd=d,stdout=f,stderr=subprocess.STDOUT,check=True)
    err=(d/'ep/eplusout.err').read_text(errors='replace')
    ep.guardar(ROOT/'avisos'/(id+'.err'),err)
    fin=re.search(r'EnergyPlus Completed Successfully--\s*(\d+) Warning;\s*(\d+) Severe Errors',err)
    assert fin and not int(fin[2]),err[:600]
    ep.datos(d,tipo(c))
    pasos(d,c)
    print(id,'avisos',fin[1],flush=True)
    return dict(caso=id,version=version,epw=cl.name,shaEPW=sha(cl),shaIDF=sha(d/'in.idf'),avisos=fin[1],severos=fin[2])
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('grupo',choices=['diagnostico','reserva','control','seco','equivalente'])
    p.add_argument('--id')
    p.add_argument('--leer',action='store_true')
    p.add_argument('--clima',type=Path,default=ROOT.parents[2]/'clima')
    args=p.parse_args()
    version=subprocess.check_output(['energyplus','--version'],text=True).strip()
    assert '25.1.0' in version
    preparar(work,args.clima)
    lote=[c for c in lista() if (c['grupo']=='diagnostico')==(args.grupo=='diagnostico') and (not args.id or c['id']==args.id)]
    if args.grupo in ('seco','equivalente'):
        import math
        for est in ('AS','IT','BQ'):
            with (work/'meteo'/(est+'.epw')).open(encoding='utf-8-sig') as f:rows=list(csv.reader(f))
            for r in rows[8:]:
                t=float(r[6])
                r[7]=str(min(0,t))
                r[8]=str(round(100*min(1,math.exp(-17.2694*t/(237.3+t))),2))
            with (work/'meteo'/('seco-'+est+'.epw')).open('w',encoding='utf-8',newline='') as f:
                csv.writer(f,lineterminator='\n').writerows(rows)
    if args.grupo in ('control','seco','equivalente'):
        lote=[dict(c,id=('S' if args.grupo=='control' else 'K')+c['id'],par=('K'+c['par'] if c['par'] else ''),grupo=args.grupo) for c in lista() if (c['id'] in ('P0','P750','P1500','P2250') if args.grupo!='equivalente' else c['id'].startswith('R') and c['limite'])]
    with ThreadPoolExecutor(3) as pool:rows=list(pool.map(ejecutar,lote))
    if not args.id:guardar(ROOT/('manifiesto-'+args.grupo+'.csv'),rows)
