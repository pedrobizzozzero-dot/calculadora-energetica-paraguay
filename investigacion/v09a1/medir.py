"""Reduce los SQL horarios y de 15 minutos a contrastes de alcance común."""
import sqlite3, json, re
import numpy as np
import pandas as pd
from banco import (D,OUT,OLD,V8,RES,plan,techo,vidrio,tabique,mezcla,pares,caras,sha,hist,preparar)
from controles import control, guardar, verificar, prev

sw='Surface Inside Face Solar Radiation Heat Gain Rate'
aire='Zone Mean Air Temperature'
frio,calor=['Zone Ideal Loads Zone Sensible '+m+' Energy' for m in ('Cooling','Heating')]
ir='Surface Outside Face Net Thermal Radiation Heat Gain Rate'
def leer(id):
    path=OUT/id/'eplusout.sql' if id in plan or id.endswith('instrumentacion') else OLD/id/'ep/eplusout.sql'
    with sqlite3.connect(path.as_uri()+'?mode=ro',uri=True) as db:
        cols={k:(name,key,35040 if freq=='Zone Timestep' else 8760) for k,name,key,freq in db.execute(
            "select ReportDataDictionaryIndex,Name,KeyValue,ReportingFrequency from ReportDataDictionary where ReportingFrequency='Hourly' or (ReportingFrequency='Zone Timestep' and KeyValue like 'VIDRIO%')")}
        a=np.fromiter(db.execute('select ReportDataDictionaryIndex, TimeIndex, Value from ReportData where ReportDataDictionaryIndex in ('+','.join(map(str,cols))+')'),dtype=[('k','i4'),('t','i4'),('v','f8')])
    a=a[np.lexsort((a['t'],a['k']))]
    data={}
    for k,v in zip(np.unique(a['k']),np.split(a,np.where(np.diff(a['k']))[0]+1),strict=True):
        name,key,n=cols[k]
        assert len(v)==n and np.all(np.diff(v['t'])>0)
        data.setdefault(name,{})[key]=v['v'].copy()
    return data

def grupos(s):
    interior=caras if len(s)>7 else []
    def suma(p):
        return sum(x.sum()/1000 for k,x in s.items() if p(k))
    return dict(piso=suma(lambda k:k.startswith('P')),techo=suma(lambda k:k.startswith('T')),
                muro=suma(lambda k:k[0] in 'NESO' and k not in interior),
                tabique=suma(lambda k:k in interior),masa=suma(lambda k:k.startswith('INT')))

def optica(id,d):
    c=control(id)
    a=c['solar']
    eio=(OUT/id/'eplusout.eio').read_text()
    vals=next(l.strip().split(',') for l in eio.splitlines() if l.strip().startswith('WindowConstruction,'))
    if id in ['N35','R2i','R2bi']:
        z=json.loads((V8/'entradas'/(id+'.json')).read_text())['zonas']
        areas=[sum(v['ventana'] for v in r['caras']) for r in z]
    else:
        z=json.loads((OLD/id/'entrada.json').read_text())['zonas']
        areas=[r['ventanas'][0]['area'] for r in z]
    A=np.array(areas)[:,None]
    def series(name):
        return np.stack([d[name]['VIDRIO'+r['id']] for r in z])
    direct,dif,absorb,haz,total,mu,alpha,neto,salida0,salida,conv,larga=map(series,vidrio)
    def kwh(x):
        return x.sum()/4000
    v=dict(haz=kwh(A*haz),dif=kwh(A*(total-haz)),directa=kwh(direct),difusa=kwh(dif),**grupos(d[sw]),
           vidrio_abs=kwh(absorb),retorno=kwh(salida),retorno_inicial=kwh(salida0),
           neto=kwh(neto),conv=kwh(conv),larga=kwh(larga))
    ang=[[kwh((A*haz)*m),kwh(direct*m)] for m in [mu<.5,(mu>=.5)&(mu<.8660254),mu>=.8660254]]
    for motor,x,b,u,g,tau in [('EP',v,ang,float(vals[5]),float(vals[8]),float(vals[9])),
                              ('C2',a,c['ang'],c['u'],c['g'],c['tau'])]:
        trans=x['directa']+x['difusa']
        opaca=sum(x.get(k,0) for k in ['piso','techo','muro','masa','tabique'])
        x.setdefault('retorno',0)
        yield dict(caso=id,motor=motor,area=sum(areas),U_entrada=c['u'],g_entrada=c['g'],U=u,g=g,tau0=tau,
                   tau_haz=x['directa']/x['haz'],tau_dif=x['difusa']/x['dif'],
                   **{k:(t/h if h>1e-5 else None) for k,(h,t) in zip(['tau_60_90','tau_30_60','tau_0_30'],b)},
                   **x,trans=trans,opaca=opaca,resto=trans-opaca-x['retorno'],
                   **{'f_'+k:x.get(k,0)/trans for k in ['piso','techo','muro','masa','tabique','retorno']})

def contacto(id,d):
    q,h,t,cv,lw,gan=[d[v] for v in tabique]
    enlace=id.endswith(('TAB','H3')) or id in ('AIRE','TODO-A')
    for a,b,area in pares:
        assert np.allclose(h[a],3 if id.endswith(('H3','SUP3')) else 1/.13)
        for cara,otra in [(a,b),(b,a)]:
            z=cara[1:]
            cond=q[cara] if enlace else np.zeros(8760)
            luz=d[sw][cara]
            cierre_cara=cond+lw[cara]+gan[cara]+luz+cv[cara]
            teorico=area*(d[aire][otra[1:]]-d[aire][z])/.51
            yield dict(caso=id,cara=cara,par=otra if enlace else '',h=h[cara].mean(),conduccion=cond.sum()/1000,
                     medidor_bruto=q[cara].sum()/1000,pico_bruto_W=abs(q[cara]).max(),
                     abs_cond=abs(cond).sum()/1000,solar=luz.sum()/1000,onda_larga=lw[cara].sum()/1000,
                     internas=gan[cara].sum()/1000,conveccion=cv[cara].sum()/1000,
                     max_cierre_cara_W=abs(cierre_cara).max(),max_cierre_par_W=abs(cond+q[otra]).max() if enlace else None,
                     abs_cierre_par_kWh=abs(cond+q[otra]).sum()/1000 if enlace else None,
                     abs_enlace_aire_kWh=abs(teorico).sum()/1000 if enlace else None,
                     abs_error_enlace_kWh=abs(cond-teorico).sum()/1000 if enlace else None,
                     abs_error_nucleo_kWh=abs(cond-area*(t[otra]-t[cara])/.25).sum()/1000 if enlace else None)

def demandas(id,d):
    mix=np.zeros(8760)
    rows=[]
    for key in d[frio]:
        z=key[-2:]
        m=(d[mezcla[0]][z]-d[mezcla[1]][z])/3.6e6 if mezcla[0] in d else np.zeros(8760)
        mix+=m
        cond=sum((v/1000 for k,v in d.get(tabique[0],{}).items() if k in caras and k.endswith(z)),np.zeros(8760)) if id.endswith(('TAB','H3')) or id in ('AIRE','TODO-A') else np.zeros(8760)
        rows.append(dict(caso=id,zona=z,frio=d[frio][key].sum()/3.6e6,calor=d[calor][key].sum()/3.6e6,
                         mezcla=m.sum(),abs_mezcla=abs(m).sum(),cond=cond.sum(),neto=(m+cond).sum()))
    f,h=[sum(x[k] for x in rows) for k in ['frio','calor']]
    return rows,dict(caso=id,frio=f,calor=h,clima=f/3.2+h/3,max_desbalance_mezcla_W=abs(mix).max()*1000,
                     abs_desbalance_mezcla_kWh=abs(mix).sum(),**verificar(id.split('-instrumentacion')[0],'EP',f,h))

def cubierta(id,d):
    a=pd.DataFrame({k:d[v]['TZ1'] for k,v in zip(['Ts','Ti','conv','solar','q','alm','ir'],techo[:6]+[ir])})
    a['t']=d[aire]['Z1']
    a['frio']=d[frio]['IDEALZ1']/3.6e6
    a['calor']=d[calor]['IDEALZ1']/3.6e6
    motores=[('EP',a)]
    if not id.startswith('E-'):
        motores.append(('C2',pd.DataFrame(control(id)['filas'])))
    for motor,r in motores:
        r['caso']=id
        r['motor']=motor
        yield r

if __name__=='__main__':
    registro,zonas,partes,ventanas,techos,solares=[],[],[],[],[],[]
    for id in [*plan,'AS30-instrumentacion','TODO','AS15','AS45']:
        d=leer(id)
        rows,info=demandas(id,d)
        if id in plan or id.endswith('instrumentacion'):
            p=OUT/id
            base=plan.get(id) or id.split('-instrumentacion')[0]
            if id in plan:
                assert (p/'in.idf').read_text()==preparar(id)
            fin=(p/'eplusout.end').read_text()
            assert 'Successfully' in fin and '0 Severe' in fin
            registro.append(dict(**info,base=base,tipo='nuevo' if plan.get(id) else 'reproducción',
                shaIDF=sha(p/'in.idf'),shaOriginal=hist[base]['shaIDF'],shaEPW=hist[base]['shaEPW'],
                avisos=int(re.search(r'(\d+) Warning',fin)[1]),severos=0))
        if id in ('CASA','TODO','TAB','AIRE','TODO-A') or (plan.get(id) and not id.startswith('E-')):
            zonas.extend(rows)
            if tabique[0] in d:
                partes.extend(contacto(id,d))
        if id in ('N35','R2i','R2bi','AS30','CASA','CASA-S','CASA-V'):
            ventanas.extend(optica(id,d))
        if id.startswith(('ASM','E-')):
            techos.extend(cubierta(id,d))
        if id in ('AS15','AS30','AS45','CASA','CASA-S','CASA-V','TAB','AIRE','TODO','TODO-A','N35'):
            g=grupos(d[sw])
            solares.append(dict(caso=id,antes=prev.loc[(id,'EP'),'solar_absorbida'] if id!='N35' else prev.loc[(id,'EP'),'absorbida_opaca_EP_o_total_C2'],**g,despues=sum(g.values())))
    for n,r in [('simulaciones',registro),('zonas',zonas),('caras',partes),('optica',ventanas),('perimetro',solares)]:
        guardar(n,r)
    pd.concat(techos).to_csv(OUT/'techos.csv',index=False)
