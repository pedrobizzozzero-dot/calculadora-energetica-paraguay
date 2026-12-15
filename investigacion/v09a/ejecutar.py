"""Corre el banco y publica solamente estadísticas reproducibles."""
import argparse
import csv
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from casos import ROOT,P,ESTACIONES,crear,leer_epw,matriz
from energia_plus import modelo,leer

def sha(p):
    return sha256(p.read_bytes()).hexdigest()

def publicar(nombre, filas):
    if not filas:
        return
    with (ROOT/'resultados'/nombre).open('w',encoding='utf8',newline='') as f:
        wr=csv.DictWriter(f,fieldnames=list(filas[0]),lineterminator='\n')
        wr.writeheader()
        wr.writerows(filas)

def mes_civil(i,offset):
    return (date(2001,1,1)+timedelta(days=((i+offset)%8760)//24)).month

def resumir(c,ep,js,modelo):
    meses = [dict.fromkeys(('frio','calor','T','mae','maeLibre','nLibre','n','ir','sw','trans','internos','arranqueF','turnoF'),0.) for _ in range(13)]
    for z in c['zonas']:
        u=z['id']
        for i,(x,e) in enumerate(zip(js[u],ep[u],strict=True)):
            h=i%24
            on=z['mando'][h]
            err=abs(e['aire']-x['aire'])
            datos=dict(frio=x['frio'],calor=x['calor'],T=x['aire'],mae=err,n=1,
                       maeLibre=0 if on else err,nLibre=int(not on),
                       ir=x['ir'],sw=x['sw'],trans=x['trans'],
                       internos=(z['luz'][h]+z['equipo'][h])/1000,
                       arranqueF=x['frio'] if on and not(z['mando'][h-1] and z['mando'][h-2]) else 0,
                       turnoF=x['frio'] if 0<sum(z['mando'])<24 else 0)
            for j in (0,mes_civil(i,c['offset'])):
                for k,v in datos.items():
                    meses[j][k]+=v
    return [dict(caso=c['id'],grupo=c['grupo'],modelo=modelo,mes=i,
        frio=x['frio'],calor=x['calor'],clima=x['frio']/3.2+x['calor']/3,
        final=x['frio']/3.2+x['calor']/3+x['internos'],
        T=x['T']/x['n'],mae_T=x['mae']/x['n'],
        mae_libre=x['maeLibre']/x['nLibre'] if x['nLibre'] else None,
        infrarrojo=x['ir'],solar_absorbida=x['sw'],solar_transmitida=x['trans'],
        arranque_pct=100*x['arranqueF']/x['turnoF'] if x['turnoF']>=1 else None) for i,x in enumerate(meses)]

def simular(c):
    id=c['id']
    d=work/id
    d.mkdir(parents=True,exist_ok=True)
    epw=epws[c['estacion']]
    idf=d/'in.idf'
    idf.write_text(modelo(c),encoding='utf8',newline='\n')
    (d/'entrada.json').write_text(json.dumps(c),encoding='utf8')
    sql=d/'ep/eplusout.sql'
    firma=sha(idf)+' '+sha(epw)+' '+version
    cache=d/'firma.txt'
    if not (args.leer_ep and sql.exists() and cache.exists() and cache.read_text()==firma):
        cache.unlink(missing_ok=True)
        with (d/'salida.log').open('w') as log:
            subprocess.run([args.energyplus,'-w',str(epw),'-d','ep','in.idf'],
                cwd=d,stdout=log,stderr=subprocess.STDOUT,check=True)
    err=(d/'ep/eplusout.err').read_text(errors='replace')
    fin=re.search(r'EnergyPlus Completed Successfully--\s*(\d+) Warning;\s*(\d+) Severe Errors',err)
    if not fin or int(fin[2]):
        raise RuntimeError(f'{id}: {err[-5000:]}')
    ep=leer(sql,c['zonas'])
    cache.write_text(firma)
    ms=resumir(c,ep,ep,'EP')
    num=[]
    for variante in ('C2','OPTICA') if c['grupo']=='diagnostico' or c['id'] in ('CASA','CASA-P','RES','RES-P') else ('C2',):
        for pasos in ((4,8) if c['id']=='CASA-REG' and variante=='C2' else (4,)):
            js=json.loads(subprocess.check_output(['node',str(ROOT/'c2.cjs'),str(d/'entrada.json'),
                str(work/(c['estacion']+'.json')),variante,str(pasos)],encoding='utf8',cwd=ROOT))
            ms.extend(resumir(c,ep,js['zonas'],variante if pasos==4 else 'C2-8'))
            num.append(dict(caso=id,modelo=variante,pasos=pasos,**js['control']))
    print(id,'avisos',fin[1],flush=True)
    return ms,num,dict(caso=id,version=version,epw=epw.name,shaEPW=sha(epw),shaIDF=sha(idf),avisos=int(fin[1]),severos=int(fin[2]))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--energyplus',required=True)
    p.add_argument('--clima',type=Path,default=ROOT.parents[2]/'clima')
    p.add_argument('--work',type=Path,default=ROOT.parents[2]/'ep09a'/'campana')
    p.add_argument('--solo',nargs='+')
    p.add_argument('--fase',choices=['desarrollo','comprobacion','todas'],default='todas')
    p.add_argument('--leer-ep',action='store_true')
    args=p.parse_args()
    work=args.work.resolve()
    work.mkdir(parents=True,exist_ok=True)
    (ROOT/'resultados').mkdir(exist_ok=True)
    version=subprocess.check_output([args.energyplus,'--version'],text=True).strip()
    assert '25.1.0' in version
    epws={k:next(args.clima.resolve().rglob('*'+v+'*2007-2021.epw')) for k,v in ESTACIONES.items()}
    met={k:leer_epw(epw) for k,epw in epws.items()}
    for k,v in met.items():
        (work/(k+'.json')).write_text(json.dumps(v),encoding='utf8')
    plan=[c for c in matriz() if (not args.solo or c['id'] in args.solo) and (
      args.fase=='todas' or (c['grupo']=='comprobacion')==(args.fase=='comprobacion'))]
    with ThreadPoolExecutor(3) as pool:
        resultados=list(pool.map(simular,(crear(c,met[c['estacion']]) for c in plan)))
    if not args.solo:
        letra={'todas':'','desarrollo':'-desarrollo','comprobacion':'-comprobacion'}[args.fase]
        datos=[m for r,_,_ in resultados for m in r]
        publicar('anual'+letra+'.csv',[r for r in datos if not r['mes']])
        publicar('mensual'+letra+'.csv',[r for r in datos if r['mes']])
        publicar('numerico'+letra+'.csv',[m for _,r,_ in resultados for m in r])
        publicar('manifiesto'+letra+'.csv',[r for _,_,r in resultados])

