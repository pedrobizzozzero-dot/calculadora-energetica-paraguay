from referencia import *
from simular import preparar,sha
import subprocess,sqlite3,argparse,re
from concurrent.futures import ThreadPoolExecutor
work=ROOT.parents[2]/'ep07'
def guardar(path,s):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(s,encoding='utf8',newline='\n')
def datos(d,c):
    with sqlite3.connect((d/'ep/eplusout.sql').resolve().as_uri()+'?mode=ro',uri=True) as db:
        indices={(key.upper(),name):i for i,key,name in db.execute('SELECT ReportDataDictionaryIndex,KeyValue,Name FROM ReportDataDictionary WHERE ReportingFrequency="Hourly"')}
        t={i:k for k,(i,) in enumerate(db.execute('SELECT TimeIndex FROM Time WHERE IntervalType=1 AND COALESCE(WarmupFlag,0)=0 ORDER BY TimeIndex'))}
        assert len(t)==8760
        columns={i:[None]*8760 for i in indices.values()}
        for idx,i,v in db.execute('SELECT TimeIndex,ReportDataDictionaryIndex,Value FROM ReportData'):
            if idx in t and i in columns:columns[i][t[idx]]=v
    for z in c['zonas']:
        reg={k:columns[indices[key.upper(),name]] for k,(key,name) in columnas(c,z).items()}
        with (d/(z['id']+'.csv')).open('w',newline='') as f:
            wr=csv.writer(f,lineterminator='\n')
            wr.writerow(reg.keys())
            for i,row in enumerate(zip(*reg.values())):
                h=i%24
                assert None not in row
                assert reg['mando'][i]==z['mando'][h]
                if z['mando'][h]:
                    assert abs(reg['consigna'][i]-z['frio'])<.001 and abs(reg['consignaH'][i]-c['calor'])<.001
                else:assert reg['frio'][i]+reg['calor'][i]<1
                assert abs(reg['ganancia'][i]-sum(z[k][h] for k in ('equipo','persona','luz')))<.01
                wr.writerow(row)

def ejecutar(c):
    c['zonas']=list(zonas(c))
    id=c['id']
    d=work/id
    guardar(ROOT/'entradas'/(id+'.json'),json.dumps(c,ensure_ascii=False,indent=1)+'\n')
    idf=ROOT/'entradas'/(id+'.idf')
    guardar(idf,modelo(c))
    clima=work/'meteo'/(c['clima']+'.epw')
    guardar(d/'in.idf',modelo(c))
    if not args.leer:
        with (d/'salida.log').open('w') as f:
            p=subprocess.run(['energyplus','-w','../meteo/'+clima.name,'-d','ep','in.idf'],cwd=d,stdout=f,stderr=subprocess.STDOUT)
    err=(d/'ep/eplusout.err').read_text(errors='replace')
    guardar(ROOT/'avisos'/(id+'.err'),err)
    fin=re.search(r'EnergyPlus Completed Successfully--\s*(\d+) Warning;\s*(\d+) Severe Errors',err)
    if not fin or int(fin[2]):raise RuntimeError(id+' '+err[:1100])
    datos(d,c)
    print(id,fin[1],flush=True)
    return [id,version,clima.name,sha(clima),sha(idf),fin[1],fin[2]]
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('grupo',choices=['diagnostico','reserva'])
    p.add_argument('--ids',nargs='+')
    p.add_argument('--leer',action='store_true')
    p.add_argument('--clima',type=Path,default=ROOT.parents[2]/'clima')
    args=p.parse_args()
    version=subprocess.check_output(['energyplus','--version'],text=True).strip()
    assert '25.1.0' in version
    preparar(work,args.clima)
    lista=[c for c in casos() if (c['grupo']=='reserva')==(args.grupo=='reserva') and (not args.ids or c['id'] in args.ids)]
    with ThreadPoolExecutor(3) as pool:rows=list(pool.map(ejecutar,lista))
    if not args.ids:
        with (ROOT/('manifiesto-'+args.grupo+'.csv')).open('w',encoding='utf8',newline='') as f:
            csv.writer(f,lineterminator='\n').writerows([['caso','version','epw','shaEPW','shaIDF','avisos','severos'],*rows])
