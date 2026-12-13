from evaluar import *
from simular import sha
import re
def sintesis():
    tablas=[];medidas=[];serv=[];tabiques=[];optica=[]
    for serie in ['anterior','diagnostico','reserva']:
        periodos=leer(out/(serie+'-periodos.csv'))
        zonas=leer(out/(serie+'-zonas.csv'))
        pares=leer(out/(serie+'-pares.csv'))
        if serie=='diagnostico':
            q={(r['caso'],r['modelo']):r for r in zonas if r['zona']=='Z1'}
            g={(r['caso'],r['modelo']):r for r in periodos}
            ap={(r['caso'],r['modelo']):r for r in pares}
            for m in ['EP','C0','C1','C2']:
                for id in ['V0','P750','P1500','P2250']:
                    r=q[id,m]
                    serv.append(dict(caso=id,modelo=m,frio_ideal=q['V0',m]['frio'],calor_ideal=q['V0',m]['calor'],
                        **{k:r[k] for k in ('frio','calor','electricidad','T_C','MAE_T','programadas','fuera','fuera_inicio','fuera_resto','Kh','Kh_inicio','Kh_resto','recuperacion_h','recuperados','censurados')},
                        abiertos=365-int(r['recuperados'])-int(float(r['censurados']))))
                for casa in ['AP','AM']:
                    ini=g[casa+'S50',m];p0=ap[casa+'S100',m]
                    for k in 'STM':
                        y=g[casa+k+'50',m];p1=ap[casa+k+'100',m]
                        def dif(a,b,key):return float(a[key])-float(b[key])
                        delta=dif(ini,y,'electricidad');dk=dif(p0,p1,'ahorro_kWh');dp=dif(p0,p1,'ahorro_pct')
                        tabiques.append(dict(caso=casa+k,modelo=m,clima=y['electricidad'],final=y['final'],
                         ahorro_kWh=p1['ahorro_kWh'],ahorro_pct=p1['ahorro_pct'],omitir_clima_kWh=delta,omitir_clima_pct=100*delta/float(y['electricidad']),
                         omitir_ahorro_kWh=dk,omitir_ahorro_pp=dp,admisible_clima=int(abs(delta)<=max(10,.15*float(y['electricidad']))),
                         admisible_ahorro=int(abs(dp)<=3 and abs(dk)<=max(10,.2*abs(float(p1['ahorro_kWh']))))))
        for m in ['C0','C1','C2']:
            a=[r for r in periodos if r['modelo']==m]
            if not a:continue
            b=[r for r in pares if r['modelo']==m and r['grupo']!='control' and r['medida'] not in ['rad_alta','rad_baja','lluvia','orden']]
            def tasa(f,k):
                vals=[int(r[k]) for r in f if r[k]]
                return str(sum(vals))+'/'+str(len(vals)) if vals else ''
            def media(f,k):return st.mean(abs(float(x[k])) for x in f if x[k])
            elegibles=[r for r in a if r['grupo']!='control' and float(r['electricidad'])-float(r['delta_elec'])>=10]
            orden=[r for r in b if r['par']=='patron']
            tablas.append(dict(grupo=serie,modelo=m,n=len(a),MAE_clima_pct=media(elegibles,'error_elec_pct'),
                  n_pares=len(b),MAE_ahorro_pp=media(b,'error_pp'),sesgo_pp=st.mean(float(x['error_pp']) for x in b),
                  **{k:tasa(a,k) for k in ['cumple_elec','cumple_final','cumple_perfil','cumple_2h','cumple_libre','cumple_IR','cumple_semana']},
                  **{k:tasa(b,k) for k in ['cumple_pp','cumple_kWh','signo_frio','signo_final','magnitud_frio','magnitud_final']},
                  spearman=spearman([float(r['ahorro_pct']) for r in orden],[float(r['ahorro_EP_pct']) for r in orden]) if orden else None))
            for r in a+b:
                for k,v in r.items():
                    if k.startswith(('cumple_','magnitud_','signo_')) and v=='0':
                        medidas.append(dict(grupo=serie,caso=r['caso'],modelo=m,regla=k))
    for nombre,tabla in [('sintesis',tablas),('incumplimientos',medidas),('servicio',serv),('particiones',tabiques)]:
        guardar(out/(nombre+'.csv'),tabla)

def verificar():
    assert __debug__
    historico={(r['caso'],r['modelo']):r for r in leer(ROOT.parent/'v06/resultados/periodos.csv')}
    for r in leer(out/'diagnostico-periodos.csv'):
        if r['caso'] in ('D2_50','D2_100','V0') and r['modelo'] in ('C0','EP'):
            k={'D2_50':'D2','D2_100':'D2_eps','V0':'patron'}[r['caso']]
            for col in ['frio','calor','final']:
                assert abs(float(r[col])-float(historico[k,'C' if r['modelo']=='C0' else 'EP'][col]))<1e-5
    checks=[]
    for nom in ['diagnostico','reserva','anterior']:
        p=leer(out/(nom+'-periodos.csv'));mm=leer(out/(nom+'-mensual.csv'))
        for r in p:
            ms=[t for t in mm if (r['caso'],r['modelo'])==(t['caso'],t['modelo'])]
            assert len(ms)==(1 if r['grupo']=='control' else 12)
            for k in ('frio','calor','final','electricidad','IR','fuera','Kh'):
                assert abs(sum(float(x[k]) for x in ms)-float(r[k]))<1e-6
        for r in leer(out/(nom+'-pares.csv')):
            assert abs(float(r['error_pp'])-float(r['ahorro_pct'])+float(r['ahorro_EP_pct']))<1e-7
    for f in sorted(ROOT.glob('manifiesto-*.csv')):
        for r in leer(f):
            n=r['caso']
            assert sha(ROOT/'entradas'/(n+'.idf'))==r['shaIDF']
            assert r['severos']=='0'
            if (work/'meteo'/r['epw']).exists():assert sha(work/'meteo'/r['epw'])==r['shaEPW']
            checks.append(n)
    assert len(set(checks))==56 and len(leer(ROOT/'matriz.csv'))==54
    for k in ['base','propuesta']:
        assert '0 Severe Errors' in (ROOT/'luque'/(k+'.err')).read_text()
    for f in (ROOT/'horas').glob('*.gz'):
        with gzip.open(f,'rt') as g:
            assert sum(1 for x in g)-1==(17520 if f.name.startswith('D2') and 'EP' not in f.name else 8760)
    n=[r for f in sorted(out.glob('numerico*.csv')) for r in leer(f)]
    assert all(float(x['residuo_kWh'])<=.001 for x in n)
    for m in ['C0','C1','C2']:
        el=[float(x['electricidad']) for x in n if x['caso']=='V0' and x['modelo']==m]
        assert len(el)==2 and abs(el[0]-el[1])<=max(10,.02*el[0])
        print('V0',m,'variación de paso',100*(el[1]/el[0]-1))
    print(len(n),'simulaciones JS, peor cierre W',max(float(x['max_W']) for x in n))
    assert '0 Severe Errors' in (ROOT/'fijo/oeste.err').read_text()
    fixed=leer(ROOT/'fijo/periodos.csv')
    assert {r['modelo'] for r in fixed}=={'EP','C0','C1','C2'}
    assert len(leer(ROOT/'fijo/mensual.csv'))==48
    print('59 referencias comprobadas. Se incluyen los dos estados de Luque y el giro de ventana con planta fija.')
if __name__=='__main__':
    verificar()
    sintesis()
