"""Simula y extrae referencias horarias sin modificar la calculadora."""
from pathlib import Path
from plan import ROOT, matriz
from idf import modelo, variables
import csv, hashlib, json, sqlite3, subprocess, time, re, shutil, argparse
from datetime import date,timedelta
from concurrent.futures import ThreadPoolExecutor

def sha(f):
    return hashlib.sha256(f.read_bytes()).hexdigest()

def archivo(path,contenido):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(contenido,encoding='utf8',newline='\n')

def preparar(work,clima):
    (work/'meteo').mkdir(parents=True,exist_ok=True)
    for cod,est in [('AS','862180'),('IT','862970'),('BQ','860680')]:
        epw,=clima.rglob('*'+est+'*2007-2021.epw')
        shutil.copyfile(epw,work/'meteo'/(cod+'.epw'))
    # Misma ubicación y calendario. Se imponen los forzantes de laboratorio.
    with (work/'meteo/AS.epw').open(encoding='utf-8-sig') as f:
        filas=list(csv.reader(f))
    for r in filas[8:]:
        hora=int(r[3])-1
        dia=8<=hora<18
        for k,x in {6:34 if dia else 24,7:14,8:50,9:101325,12:390,13:400 if dia else 0,14:0,
                    15:400 if dia else 0,20:0,21:1,22:0,23:0,26:9,27:'999999999',33:0,34:0}.items():
            r[k]=str(x)
    with (work/'meteo/CT.epw').open('w',newline='',encoding='utf8') as f:
        csv.writer(f).writerows(filas)
    for epw in (work/'meteo').glob('*.epw'):
        with epw.open(encoding='utf-8-sig') as f:
            r=list(csv.reader(f))
        lat,lon,utc=map(float,r[0][6:9])
        filas=[[float(x[j]) for j in [6,7,8,9,12,13,14,15]]+[(float(x[33]) or 2*int(x[26]=='0' and any(y!='9' for y in x[27][:3])))] for x in r[8:]]
        assert len(filas)==8760 and all(100<x[4]<700 for x in filas)
        archivo(epw.with_suffix('.json'),json.dumps(dict(latitud=lat,longitud=lon,utc=utc,horas=filas)))

def extraer(db,c,dest):
    filas={}
    with sqlite3.connect(db.resolve().as_uri()+'?mode=ro',uri=True) as cx:
        cols={v:k for k,v in variables.items()}
        keys={i:(cols[n],k.upper()) for i,n,k in cx.execute("SELECT ReportDataDictionaryIndex,Name,KeyValue FROM ReportDataDictionary WHERE ReportingFrequency='Hourly'") if n in cols}
        horas=list(cx.execute("SELECT TimeIndex,Month,Day,Hour FROM Time WHERE IntervalType=1 AND COALESCE(WarmupFlag,0)=0 ORDER BY TimeIndex"))
        assert len(horas)==24*c['dias'],len(horas)
        for idx,m,d,hr in horas: filas[idx]={}
        for idx,j,val in cx.execute("SELECT TimeIndex,ReportDataDictionaryIndex,Value FROM ReportData"):
            if j in keys and idx in filas:filas[idx][keys[j]]=val
    with (dest/'ep.csv').open('w',encoding='utf8',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow('hora,mes,dia,hora_fin,zona,activa,frio,calor,aire,Ts,ir,hc,exterior,cielo,bulbo,lluvia,ganancia,consigna,consignaH'.split(','))
        for i,(idx,m,d,hr) in enumerate(horas):
            dia=date(2001,1,1)+timedelta(days=i//24)
            if (m,d,hr)!=(dia.month,dia.day,i%24+1):raise ValueError('Calendario')
            r=filas[idx]
            for z in c['zonas']:
                u=z['id']
                def dato(k,key=u):
                    if (k,key) not in r:raise ValueError((c['id'],k,key,list(r)))
                    return r[k,key]
                act=dato('mando','ON'+u)
                assert act==z['mando'][hr-1]
                if act:
                    assert abs(dato('consigna')-c['frio'])<.001 and abs(dato('consignaH')-c['calor'])<.001
                G=sum(z[k][hr-1] for k in ['persona','luz','equipo'])
                gan=r.get(('ganancia',u),0)
                assert abs(G-gan)<.01,(G,gan)
                q=[dato(k,'IDEAL'+u)/3600000 for k in ('frio','calor')]
                assert act or sum(q)<1e-6
                techo=['','',''] if c['control'] else [dato(k,'T'+u) for k in ('Ts','ir','hc')]
                w.writerow([i,m,d,hr,u,act,*q,dato('aire'),*techo,*[dato(k,'ENVIRONMENT') for k in ('exterior','cielo','bulbo','lluvia')],gan,dato('consigna'),dato('consignaH')])
    return len(horas)

def ejecutar(c):
    id=c['id']
    d=work/id
    d.mkdir(exist_ok=True)
    datos=ROOT/'entradas'
    archivo(datos/(id+'.idf'),modelo(c))
    archivo(datos/(id+'.json'),json.dumps(c,ensure_ascii=False,indent=1)+'\n')
    archivo(d/'modelo.idf',modelo(c))
    epw=work/'meteo'/(c['clima']+'.epw')
    t=time.perf_counter()
    if (d/'ep/eplusout.sql').exists() and args.leer:
        duracion=json.loads((d/'tiempo.json').read_text())
    else:
        with (d/'proceso.log').open('w') as log:
            r=subprocess.run(['energyplus','-w','../meteo/'+epw.name,'-d','ep','modelo.idf'],cwd=d,stdout=log,stderr=subprocess.STDOUT)
        duracion=round(time.perf_counter()-t,3)
        archivo(d/'tiempo.json',json.dumps(duracion))
        if r.returncode:raise RuntimeError(id+' '+(d/'proceso.log').read_text()[-500:])
    err=(d/'ep/eplusout.err').read_text(errors='replace')
    final=re.search(r'EnergyPlus Completed Successfully--\s*(\d+) Warning;\s*(\d+) Severe Errors',err)
    if not final or int(final[2]):raise RuntimeError(id+' '+err[-700:])
    nh=extraer(d/'ep/eplusout.sql',c,d)
    archivo(ROOT/'avisos'/(id+'.err'),err)
    registro=dict(caso=id,serie=c['grupo'],version=version,clima=epw.name,sha256_epw=sha(epw),
        sha256_idf=sha(d/'modelo.idf'),horas=nh,avisos=int(final[1]),severos=int(final[2]),segundos=duracion)
    archivo(d/'registro.json',json.dumps(registro))
    print(id,duracion,'s',nh,'horas',final[1],'avisos',flush=True)
    return registro

if __name__=='__main__':
    pa=argparse.ArgumentParser()
    pa.add_argument('serie',choices=['control','desarrollo','vivienda','reserva','todo'])
    pa.add_argument('--work',type=Path,default=ROOT.parents[2]/'ep06')
    pa.add_argument('--clima',type=Path,default=ROOT.parents[2]/'clima')
    pa.add_argument('--procesos',type=int,default=3)
    pa.add_argument('--casos',nargs='*')
    pa.add_argument('--leer',action='store_true')
    args=pa.parse_args()
    work=args.work.resolve()
    version=subprocess.check_output(['energyplus','--version'],text=True).strip()
    if '25.1.0' not in version:raise ValueError(version)
    preparar(work,args.clima)
    lista=[c for c in matriz() if (args.serie=='todo' or c['grupo']==args.serie) and (not args.casos or c['id'] in args.casos)]
    assert lista
    with ThreadPoolExecutor(args.procesos) as pool:
        resultados=list(pool.map(ejecutar,lista))
    if not args.casos:
        with (ROOT/('manifiesto-'+args.serie+'.csv')).open('w',encoding='utf8',newline='') as f:
            w=csv.DictWriter(f,fieldnames=list(resultados[0]),lineterminator='\n')
            w.writeheader()
            w.writerows(resultados)
