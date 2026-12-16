"""Comparaciones sin reemplazar el libro de resultados V0.9a."""
from datetime import date,timedelta
import numpy as np
import pandas as pd
from controles import R,guardar,prev,control
from banco import OUT,RES

ep=pd.read_csv(RES/'simulaciones.csv').set_index('caso')
assert len(ep)==25 and (ep.tipo=='nuevo').sum()==12 and not ep.severos.any()
assert ep.max_desbalance_mezcla_W.max()<1e-6
faces=pd.read_csv(RES/'caras.csv')
assert faces.max_cierre_par_W.max()<1e-6 and faces.abs_error_nucleo_kWh.max()<1e-6
assert faces.max_cierre_cara_W.max()<.25
sol=pd.read_csv(RES/'optica.csv')
assert np.allclose(sol.trans,sol.directa+sol.difusa)
assert np.max(abs(sol.resto/sol.trans))<.001
assert np.max(abs(sol.neto-sol.trans+sol.retorno-sol.conv-sol.larga).dropna())<.001
def demanda(i,m):
    if m=='EP' and i in ep.index:
        return ep.loc[i]
    if (i,m) in prev.index:
        return prev.loc[(i,m)]
    c=control(i)
    return pd.Series(dict(frio=c['frio'],calor=c['calor'],clima=c['frio']/3.2+c['calor']/3))

def par(a,b,m):
    x,y=demanda(a,m),demanda(b,m)
    return dict(motor=m,base=a,caso=b,delta_frio=y.frio-x.frio,delta_calor=y.calor-x.calor,
                delta_clima=y.clima-x.clima,ahorro_pct_clima=100*(1-y.clima/x.clima))
result=[]
z=[]
for a,b,mix,tab,s in [('CASA','AIRE','P-MIX','TAB','P-SUP'),('TODO','TODO-A','C-MIX','C-TAB','C-SUP')]:
    for motor,base in [('EP',s),('C2',a)]:
        for i in [tab,mix,b]:
            result.append(par(base,i,motor))
        result.extend([par(tab,b,motor),par(mix,b,motor)])
    h3=s[0]+'-H3'
    for x,y in [(a,s),(a,b),(a,s+'3'),(s+'3',s),(s+'3',h3),(h3,b)]:
        result.append(par(x,y,'EP'))
    for i in [a,b,mix,tab]:
        for j,v in enumerate(control(i)['zonas']):
            z.append(dict(caso=i,zona='Z'+str(j+1),**v))
guardar('zonas-c2',z)
for a,b in [('CASA','CASA-P'),('AIRE','AIRE-P'),('P-SUP','PAQ-SUP')]:
    for motor in (['EP'] if a=='P-SUP' else ['EP','C2']):
        result.append(par(a,b,motor))
guardar('acoplamiento',result)
pairs=[('AS15','AS30'),('AS15','AS45'),('CASA','CASA-S'),('CASA','CASA-V')]
pairs+=[(i,i+'-A') for i in ['ASM','ITM','BQM','IT30']]
guardar('medidas',[par(a,b,m) for a,b in pairs for m in ['EP','C2']]+[par('CASA','S-FIJA','C2'),par('E-ASM','E-ASM-A','EP')])
# La transmisión por m² de la misma fachada sin obstáculos no cambia con el área.
wwr=[]
for i,ratio in [('AS15',.5),('AS30',1),('AS45',1.5)]:
    for m in ['EP','C2']:
        o=sol[(sol.caso=='AS30')&(sol.motor==m)].iloc[0]
        t=prev.loc[(i,m),'solar_transmitida']
        assert abs(t-ratio*o.trans)<1e-4
        wwr.append(dict(caso=i,motor=m,trans=t,haz_estimado=o.directa*ratio,difusa_estimada=o.difusa*ratio,
                        opaca=prev.loc[(i,m),'solar_absorbida'],resto=t-prev.loc[(i,m),'solar_absorbida']))
guardar('wwr',wwr)
raw=pd.read_csv(OUT/'techos.csv')
periodos=[]
semanas=[]
control_alm=[]
for motor,a in [('EP','ASM'),('C2','ASM'),('EP','E-ASM')]:
    def serie(i):
        d=raw[(raw.caso==i)&(raw.motor==motor)].reset_index(drop=True)
        assert len(d)==8760
        d['civil']=(d.index+1)%8760
        d['h']=d.civil%24
        d['semana']=d.civil//168+1
        d['periodo']=np.select([d.h.between(7,17),d.h.between(18,20),d.h.between(21,22)],['07-18','18-21','21-23'],'23-07')
        d['balance']=d.solar+d.conv+d.ir-d.q
        d['residuo']=d.balance-d.alm
        cap=24*.0006*7800*460/3.6e6
        control_alm.append(dict(caso=i,motor=motor,aire_17=d.t[d.h==17].mean(),aire_20=d.t[d.h==20].mean(),
                               chapa_17_a_20_kWh=cap*(d.Ts[d.h==20].sum()-d.Ts[d.h==17].sum()),
                               balance_kWh=d.balance.sum()/1000,alm_kWh=d.alm.sum()/1000,
                               mae_W=d.residuo.abs().mean(),pico_W=d.residuo.abs().max()))
        for p,g in d.groupby('periodo'):
            periodos.append(dict(caso=i,motor=motor,periodo=p,frio=g.frio.sum(),calor=g.calor.sum(),
                              **{k:g[k].mean() for k in ['Ts','Ti','t']},
                              **{k:g[k].sum()/1000 for k in ['solar','conv','ir','q','alm','balance']}))
        return d
    base,eps=serie(a),serie(a+'-A')
    if a=='E-ASM':
        continue
    for n,ix in base.groupby('semana').groups.items():
        start=date(2001,1,1)+timedelta(days=(n-1)*7)
        v=dict(semana=n,desde=start.strftime('%d/%m'),hasta=(start+timedelta(days=len(ix)//24-1)).strftime('%d/%m'))
        if motor=='EP':
            semanas.append(v)
        else:
            v=semanas[n-1]
        for key in ['frio','calor','q','ir','balance']:
            diff=eps.loc[ix,key]-base.loc[ix,key]
            if key not in ['frio','calor']:
                diff/=1000
            v[key+'_'+motor]=diff.sum()
            for p in ['07-18','18-21','21-23','23-07']:
                if key=='frio' and p in ('07-18','18-21'):
                    continue
                v[key+'_'+motor+'_'+p]=diff[base.loc[ix,'periodo']==p].sum()
        if motor=='C2':
            v['brecha_frio_C2_EP']=v['frio_C2']-v['frio_EP']
guardar('periodos',periodos)
guardar('almacenamiento',control_alm)
guardar('semanas',semanas)
assert abs(sum(x['brecha_frio_C2_EP'] for x in semanas)+72.762637)<1e-5
historico=pd.read_csv(R/'incumplimientos.csv')
assert len(historico)==16
reg=[]
pares=pd.read_csv(R/'pares.csv').set_index('caso')
for row in historico.to_dict('records'):
    i,k=row['caso'],row['criterio']
    if i in pares.index:
        p=pares.loc[i]
        campo='frio' if k.endswith('frio') else 'final'
        x,y=p['delta_'+campo],p['delta_EP_'+campo]
        base=prev.loc[(p['par'],'EP'),campo]
        if k=='cumple_kWh':
            x,y=-x,-y
            tol=max(10,.2*abs(y))
        elif k.startswith('signo'):
            tol=min(.02*base,1)
            assert abs(y)>tol and x*y<0
        else:
            tol=max(.3*abs(y),.01*base)
        assert abs(x-y)>tol
        row.update(C2=x,EP=y,diferencia=x-y,tolerancia=tol,
                   unidad='kWh térmicos' if campo=='frio' else 'kWh eléctricos')
    row.update(regla='signo si |EP| supera umbral' if k.startswith('signo') else
               'sesgo absoluto < límite' if k.startswith('sesgo') else 'diferencia absoluta ≤ límite',
               estado='histórico conservado')
    reg.append(row)
guardar('incumplimientos-detalle',reg)
