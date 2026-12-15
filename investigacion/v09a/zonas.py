"""Agrega las series ya simuladas de cada zona para el diagnóstico N-08."""
import argparse
import json
from pathlib import Path
import statistics as st
import subprocess
from casos import ROOT
from energia_plus import leer
from ejecutar import publicar

def evaluar(work,id):
    d=work/id
    c=json.loads((d/'entrada.json').read_text(encoding='utf8'))
    ep=leer(d/'ep'/'eplusout.sql',c['zonas'])
    js=json.loads(subprocess.check_output(['node',str(ROOT/'c2.cjs'),str(d/'entrada.json'),
        str(work/(c['estacion']+'.json')),'C2','4'],encoding='utf8'))['zonas']
    for z in c['zonas']:
        u=z['id']
        for motor,datos in [('EP',ep[u]),('C2',js[u])]:
            libre=[x['aire'] for i,x in enumerate(datos) if not z['mando'][i%24]]
            otros=[x['aire'] for i,x in enumerate(ep[u]) if not z['mando'][i%24]]
            frio=sum(x['frio'] for x in datos)
            calor=sum(x['calor'] for x in datos)
            q=st.quantiles(libre,n=100) if libre else None
            yield dict(caso=id,modelo=motor,zona=u,uso=z['modo'],frio=frio,calor=calor,clima=frio/3.2+calor/3,
                T_media_C=st.mean(x['aire'] for x in datos),T_libre_C=st.mean(libre) if libre else None,
                T_libre_P05=q[4] if q else None,T_libre_P95=q[94] if q else None,
                mae_libre_C=st.mean(abs(x-y) for x,y in zip(libre,otros,strict=True)) if libre else None)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--work',type=Path,default=ROOT.parents[2]/'ep09a'/'campana')
    a=p.parse_args()
    filas=[x for id in ('CASA','CASA-P','TAB','AIRE','AIRE-P','TODO','TODO-A','RES','RES-P') for x in evaluar(a.work.resolve(),id)]
    publicar('zonas.csv',filas)
