"""Recalcular C2 y verificar las demandas contra la publicación previa."""
import json
import pandas as pd
from banco import D, OUT, RES, ThreadPoolExecutor, subprocess
R = D.parent/'v09a/resultados'
prev = pd.concat([pd.read_csv(R/p) for p in ['anual.csv','optica-historica.csv']]).set_index(['caso','modelo']).sort_index()
ids='N35 R2i R2bi AS15 AS30 AS45 CASA CASA-V CASA-S S-FIJA TAB AIRE TODO TODO-A C-MIX P-MIX C-TAB ASM ASM-A ITM ITM-A BQM BQM-A IT30 IT30-A'.split()
def control(id):
    return json.loads((OUT/(id+'.json')).read_text())
def verificar(id,m,f,h):
    if (id,m) not in prev.index:
        return {}
    x=prev.loc[(id,m)]
    dif=dict(error_frio=f-x.frio,error_calor=h-x.calor)
    assert max(map(abs,dif.values()))<1e-6,(id,dif)
    return dif
def guardar(n,rows):
    pd.DataFrame(rows).to_csv(RES/(n+'.csv'),index=False,float_format='%.9g',lineterminator='\n')
def ejecutar(id):
    s=subprocess.check_output(['node',str(D/'sonda.cjs'),id])
    a=json.loads(s)
    (OUT/(id+'.json')).write_bytes(s)
    assert a['maxCierre']<1e-7 and a['max_W']<1e-4
    return dict(caso=id,**{k:v for k,v in a.items() if isinstance(v,(int,float))},
                **verificar(id,'C2',a['frio'],a['calor']))
if __name__=='__main__':
    with ThreadPoolExecutor(3) as pool:
        guardar('regresion-c2',list(pool.map(ejecutar,ids)))
