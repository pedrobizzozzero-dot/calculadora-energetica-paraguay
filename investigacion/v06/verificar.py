"""Auditoría reproducible y sin EnergyPlus de los archivos publicados."""
from comparar import leer, guardar, ROOT, MODELOS, matriz
from exactos import exactos
import csv, gzip, hashlib, json, statistics as st, math
from collections import defaultdict
from datetime import date, timedelta

base=ROOT/'resultados'
def tabla(nombre):
    return leer(base/(nombre+'.csv'))
def check(x,y,t=1e-6):
    if not math.isclose(float(x),float(y),abs_tol=t,rel_tol=1e-10):
        raise AssertionError((x,y))

def verificar(c,registro,datos,meses):
    nombre=c['id']
    f=ROOT/'entradas'/nombre
    assert json.loads(f.with_suffix('.json').read_text(encoding='utf8'))==c
    idf=f.with_suffix('.idf').read_bytes().replace(b'\r\n',b'\n')
    assert hashlib.sha256(idf).hexdigest()==registro['sha256_idf']
    assert '25.1.0' in registro['version'] and int(registro['severos'])==0
    err=(ROOT/'avisos'/(nombre+'.err')).read_text()
    assert f"EnergyPlus Completed Successfully-- {registro['avisos']} Warning; 0 Severe Errors" in err
    mensajes=err.count('** Warning **')
    # EnergyPlus no suma al contador final la variable solicitada sin objeto.
    extra=c['control'] in ('frio','caliente')
    assert mensajes==int(registro['avisos'])+int(extra)
    if extra:
        assert 'ZONE ELECTRIC EQUIPMENT TOTAL HEATING RATE' in err and 'ElectricEquipment,' not in idf.decode()
    assert int(registro['horas'])==24*c['dias']
    assert int(registro['avisos'])==int(bool(c['control']))
    zs=c['zonas']
    tot=defaultdict(float)
    with gzip.open(ROOT/'horarios'/(nombre+'.csv.gz'),'rt',encoding='utf8') as fp:
        lector=csv.reader(fp)
        col={k:j for j,k in enumerate(next(lector))}
        grupos=[(m,*(col[m+'_'+k] for k in ('frio','calor','aire'))) for m in MODELOS]
        for n,r in enumerate(lector,1):
            i,j=divmod(n-1,len(zs))
            z=zs[j]
            h=i%24
            if not h and not j:dia=date(2001,1,1)+timedelta(days=i//24)
            assert len(col)==len(r) and int(r[0])==i and r[4]==z['id']
            assert (int(r[1]),int(r[2]),int(r[3]))==(dia.month,dia.day,h+1)
            act=z['mando'][h]
            assert int(r[5])==act
            ini=int(act and not(z['mando'][h-1] and z['mando'][h-2]))
            assert int(r[6])==ini and int(r[10])==int(c['dias']==365 or i>=168)
            if act:
                check(r[col['EP_consigna']],c['frio'],.001)
                check(r[col['EP_consignaH']],c['calor'],.001)
            check(r[col['EP_ganancia']],sum(z[k][h] for k in ('persona','equipo','luz')),.01)
            if not c['control']:check(r[col['EP_hc']],20)
            for m,q,p,T in grupos:
                frio,calor=float(r[q]),float(r[p])
                assert frio>=-1e-9 and calor>=-1e-9 and math.isfinite(float(r[T]))
                assert act or max(frio,calor)<1e-6
                assert not c['limite'] or max(frio,calor)<=c['limite']/1000+1e-6
                if int(r[10]):
                    tot[m,dia.month,'frio']+=frio
                    tot[m,dia.month,'calor']+=calor
                    if ini:tot[m,'inicio']+=frio
    assert n==len(zs)*24*c['dias']
    for m in MODELOS:
        a=datos[nombre,m]
        check(a['frio_2h'],tot[m,'inicio'])
        for k in ('frio','calor'):
            suma=0
            for mes in range(1,13 if c['dias']==365 else 2):
                valor=tot[m,mes,k]
                check(valor,meses[nombre,m,mes][k])
                suma+=valor
            check(suma,a[k])
        el=float(a['frio'])/c['copF']+float(a['calor'])/c['copC']
        check(el,a['electricidad'])
        check(el+float(a['luz'])+float(a['equipos']),a['final'])
        if c['control']:
            e=exactos()['semana_kWh'][c['control']]
            check(float(a['frio'])+float(a['calor']),e,max(.02,.005*e))
    return n

def criterios(rs,ps,ns):
    filas=[]
    for m in MODELOS[1:]:
        series=[r for r in rs if r['modelo']==m]
        anuales=[r for r in series if r['grupo']!='control']
        pares=[r for r in ps if r['modelo']==m and r['grupo']!='control' and r['medida'] not in ('orden','lluvia','rad_baja','rad_alta')]
        ens=[r for r in ns if r['modelo']==m]
        res=max(float(r['residuo_kWh']) for r in ens)
        assert all(float(r['residuo_kWh'])<=max(.001,.0001*(float(r['frio'])+float(r['calor']))) for r in ens)
        cuatro,ocho=[float(r['electricidad']) for r in sorted(ens,key=lambda r:r['pasos']) if r['caso']=='patron' and r['fraccion']=='0.9' and r['angular']=='true']
        def tasa(lista,k):
            v=[int(r[k]) for r in lista if r[k]!='']
            return str(sum(v))+'/'+str(len(v)) if v else ''
        s=next(r for r in tabla('sintesis') if r['serie']=='desarrollo' and r['modelo']==m)
        rel=[abs(float(r['error_elec_pct'])) for r in anuales if float(r['electricidad'])-float(r['delta_elec'])>=10]
        fila=dict(modelo=m,ejecuciones=len(ens),residuo_max_kWh=res,potencia_max_W=max(float(r['max_W']) for r in ens),
              variacion_8_vs_4_pct=100*(ocho/cuatro-1),estable=int(abs(ocho-cuatro)<=max(10,.02*cuatro)),
              semana=tasa(series,'cumple_semana'),libre=tasa(series,'cumple_libre'),arranque=tasa(series,'cumple_2h'),
              anuales=len(anuales),con_referencia_10=len(rel),MAE_elec_pct=st.mean(rel),clima=tasa(anuales,'cumple_elec'),
              final=tasa(anuales,'cumple_final'),perfil=tasa(anuales,'cumple_perfil'),IR=tasa(anuales,'cumple_IR'),
              sesgo_ahorro_pp=st.mean(float(r['error_pp']) for r in pares),
              MAE_ahorro_pp=st.mean(abs(float(r['error_pp'])) for r in pares),
              ahorro_pp=tasa(pares,'cumple_pp'),ahorro_kWh=tasa(pares,'cumple_kWh'),
              signo_frio=tasa(pares,'signo_frio'),signo_final=tasa(pares,'signo_final'),
              magnitud_frio=tasa(pares,'magnitud_frio'),magnitud_final=tasa(pares,'magnitud_final'),
              signo_frio_semana=tasa([r for r in ps if r['modelo']==m and r['grupo']=='control'],'signo_frio'),
              spearman=s['spearman'],rss_proceso_max_MiB=max(float(r['rss_MiB']) for r in ens))
        filas.append(fila)
    guardar(base/'criterios.csv',filas)

def main():
    assert __debug__,'Ejecutar sin la opción -O'
    casos=matriz()
    assert len(casos)==43 and len(leer(ROOT/'respuesta-25.csv'))==25
    casos.append(json.loads((ROOT/'entradas/oeste_3m2.json').read_text(encoding='utf8')))
    manifiesto={r['caso']:r for f in ROOT.glob('manifiesto-*.csv') if f.name!='manifiesto-todo.csv' for r in leer(f)}
    rs,ps,ns=tabla('periodos'),tabla('pares'),tabla('numerico')
    assert (len(rs),len(ps),len(ns))==(215,135,185)
    datos={(r['caso'],r['modelo']):r for r in rs+tabla('giro-periodos')}
    meses={(r['caso'],r['modelo'],int(r['mes'])):r for r in tabla('mensual')+tabla('giro-mensual')}
    assert len(datos)==220 and len(meses)==(37*12+7)*5
    n=sum(verificar(c,manifiesto[c['id']],datos,meses) for c in casos)
    for r in ps+tabla('giro-pares'):
        for m,k in [(r['modelo'],'ahorro_'),('EP','ahorro_EP_')]:
            inicial=float(datos[r['par'],m]['final'])
            fin=float(datos[r['caso'],m]['final'])
            check(r[k+'kWh'],inicial-fin)
            check(r[k+'pct'],100*(1-fin/inicial))
        check(float(r['ahorro_pct'])-float(r['ahorro_EP_pct']),r['error_pp'])
    for r in tabla('D2-refinamiento'):
        if r['pasos']=='4' and r['mes']=='0':
            check(r['frio'],datos[r['caso'],'C']['frio'])
    criterios(rs,ps,ns)
    print('Integridad comprobada en',len(casos),'archivos horarios y',n,'filas de hora y zona.')
    print('La verificación de integridad no califica un modelo. Ver los resultados de criterios.csv.')

if __name__=='__main__':main()
