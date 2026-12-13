"""Métricas heredadas y contraste por intervalo. No altera el motor."""
from plan08 import *
from banco import tipo
from comparar import guardar,leer,par,comparar
import metricas as ev
import statistics as st,math,gzip,shutil
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
ev.work=work
out=ROOT/'resultados'
M=('EP','C1','C2')
def servicio(c,z):
    n=c['id'];u=z['id']
    if z['modo']=='libre':return [],[]
    data=[];ej=[]
    ep=leer(work/n/(u+'-15.csv'))
    js=n[1:] if n[0] in 'SK' else n
    assert len(ep)==35040
    for m in M:
        r=ep if m=='EP' else leer(work/js/(u+'-'+m+'-15.csv'))
        assert len(r)==35040
        b=defaultdict(float);rec=[];turn=None
        peak=peakS=0
        for i,(x,y) in enumerate(zip(r,ep)):
            h=i//4%24
            f,a,t=float(x['frio'])/900,float(x['calor'])/900,float(x['aire'])
            assert min(f,a)>-1e-5 and math.isfinite(f+a+t)
            b['frio']+=f/4000;b['calor']+=a/4000
            if not z['mando'][h]:
                if turn is not None:b['censura']+=1;turn=None
                assert f+a<.01
                continue
            if i%4==0 and not z['mando'][h-1]:turn=0
            dev=max(0,t-z['frio'],c['calor']-t)
            if turn is not None:
                turn+=.25
                if dev<=.1:rec.append(turn);turn=None
            idx='inicio' if not (z['mando'][h-1] and z['mando'][h-2]) else 'resto'
            for k,v in [('h',1),('fuera',dev>.1),('Kh',dev),('T',t),('MAE',abs(t-float(y['aire']))),('frioW',f),('calorW',a)]:
                b[idx+k]+=v*.25
            peak=max(peak,f)
            if c['limite']:
                b['saturada']+=.25*(max(f,a)>=.99*c['limite'])
                b['exceso']+=.25*(max(f,a)>c['limite']+.2)
            if m=='EP':
                s=float(x['suministro'])/900
                b['total']+=s/4000;peakS=max(peakS,s)
                b['pedido']+=max(0,-float(x['demanda']))/4000
                if c['limite']:b['sup']+=.25*(s>c['limite']+.2)
            if n=='P1500' and 21*4<=i<28*4:
                ej.append(dict(caso=n,zona=u,modelo=m,paso=i+1,T=t,frio_W=f,calor_W=a,suministro_W=s if m=='EP' else '',desvio_K=dev))
        def suma(k):return b['inicio'+k]+b['resto'+k]
        hs=suma('h')
        data.append(dict(caso=n,zona=u,modelo=m,limite_W=c['limite'] or '',frio=b['frio'],calor=b['calor'],electricidad=b['frio']/3.2+b['calor']/3,
            programadas=hs,fuera=suma('fuera'),porcentaje=100*suma('fuera')/hs,Kh=suma('Kh'),K_media=suma('Kh')/hs,T=suma('T')/hs,MAE=suma('MAE')/hs,
            **{t+'_'+(k[:-1]+'_kWh' if k.endswith('W') else k):b[t+k]/(1000 if k.endswith('W') else b[t+'h'] if k in ('T','MAE') else 1) for t in ('inicio','resto') for k in ('h','fuera','Kh','T','MAE','frioW','calorW')},
            recuperacion_h=st.mean(rec) if rec else None,recuperados=len(rec),censurados=b['censura'],abierto=int(turn!=None),
            pico_frio_W=peak,saturacion_h=b['saturada'],exceso_h=b['exceso'],suministro_total=b['total'] if m=='EP' else '',pico_suministro_W=peakS if m=='EP' else '',
            exceso_suministro_h=b['sup'] if m=='EP' else '',pedido_frio=b['pedido'] if m=='EP' else ''))
    return data,ej

def caso(c):
    n=c['id'];tab={};p=[];ms=[];zs=[];diag=[];srv=[];ej=[]
    if n[0] in 'KS':
        for m in M[1:]:shutil.copyfile(work/(n[1:]+'-'+m+'.csv'),work/(n+'-'+m+'.csv'))
    for m in M:
        a,b,d,e=ev.evaluar(tipo(c),m)
        for x in [a,*b,*d]:x['grupo']=c['grupo']
        tab.update({(m,'Total',x['mes']):x for x in b})
        a.update(comparar(c,a,p[0] if p else a,tab))
        p.append(a);ms+=b;zs+=d
        if c['grupo']=='diagnostico':diag+=e
    for z in c['zonas']:
        f,g=servicio(c,z)
        for a in f:
            orig=next(v for v in zs if v['zona']==a['zona'] and v['modelo']==a['modelo'])
            for k in ['frio','calor','programadas']:assert abs(orig[k]-a[k])<1e-5,(n,k)
        srv+=f;ej+=g
    return p,ms,zs,diag,srv,ej

def analizar():
    cases=[json.loads(f.read_text(encoding='utf8')) for f in sorted((ROOT/'entradas').glob('*.json'))]
    with ProcessPoolExecutor(3) as workers:
        t=[sum(blocks,[]) for blocks in zip(*workers.map(caso,cases))]
    p,ms,zs,diag,srv,ej=t
    por={(x['caso'],x['modelo']):x for x in p}
    for a in srv:
        n=a['caso']
        ideal=None if n.startswith('KR') else n if not a['limite_W'] else (n+'i' if n.startswith('R') else 'SP0' if n.startswith('S') else 'KP0' if n.startswith('K') else 'P0')
        # Los controles secos de la reserva son solo contrastes de potencia.
        ref=next((x for x in srv if x['caso']==ideal and a['modelo']==x['modelo'] and a['zona']==x['zona']),None)
        for k in ('frio','calor','electricidad'):a[k+'_ideal']=ref[k] if ref else ''
    pares=[];dudas=[]
    for c in cases:
        b=c['par'];n=c['id']
        if c['grupo']=='ideal' and n.endswith('bi'):
            b=n[:-2]+'i'
            c=dict(c,par=b,medida=next(x['medida'] for x in cases if x['id']==n[:-1]))
        if not b:continue
        assert c['grupo']==por[b,'EP']['grupo']
        for m in M:
            pares.append(par(c,m,por[n,m],por[b,m],por[n,'EP'],por[b,'EP']))
        for k in ('frio','final'):
            ep,u,v=[por[n,m][k]-por[b,m][k] for m in M]
            ext=max(10,.01*por[b,'C2'][k])
            lo=min(u,v)-ext;hi=max(u,v)+ext
            dudas.append(dict(caso=n,variable=k,EP=ep,C1=u,C2=v,margen=ext,inf=lo,sup=hi,marginal=int(lo<=0<=hi),cubre_EP=int(lo<=ep<=hi)))
    reglas=[]
    for r in p+pares:
        if r['modelo']=='EP':continue
        for k,x in r.items():
            if k.startswith(('cumple_','signo_','magnitud_')) and x==0:
                reglas.append(dict(grupo=r['grupo'],caso=r['caso'],modelo=r['modelo'],regla=k))
    for c in cases:
        if not c['limite']:continue
        for z in c['zonas']:
            serie=leer(work/c['id']/(z['id']+'.csv'))
            pot=[max(float(x['frio']),float(x['calor']))/3600 for x in serie]
            if max(pot)>c['limite']+.01:
                reglas.append(dict(grupo=c['grupo'],caso=c['id'],modelo='EP',regla='limite horario +0,01 W '+z['id']+' · máximo '+str(max(pot))+' W'))
    for r in leer(V7/'resultados/incumplimientos.csv'):
        if r['modelo'] in M:r['grupo']='V07-'+r['grupo'];reglas.append(r)
    # Resúmenes por conjunto. Los casos de potencia repetidos no se suman a la reserva.
    resumen=[]
    for g in sorted(set(r['grupo'] for r in p)):
        for m in M[1:]:
            a=[x for x in p if x['grupo']==g and x['modelo']==m]
            b=[x for x in pares if x['grupo']==g and x['modelo']==m]
            def mae(rows,k):return st.mean(abs(x[k]) for x in rows if x[k]!=None) if any(x[k]!=None for x in rows) else None
            e=mae([x for x in a if por[x['caso'],'EP']['electricidad']>=10],'error_elec_pct')
            bias=st.mean(x['error_pp'] for x in b) if b else None
            resumen.append(dict(grupo=g,modelo=m,n=len(a),clima_pct=e,final_pct=mae(a,'error_final_pct'),perfil_pct=mae(a,'perfil_pct'),
                T=mae(a,'MAE_T'),libre=mae(a,'MAE_libre'),inicio_pp=mae(a,'error_2h_pp'),pares=len(b),ahorro_pp=mae(b,'error_pp'),sesgo_pp=bias))
            for k,fail in [('media_elec',e>10),('sesgo_ahorro',bias!=None and abs(bias)>=1)]:
                if fail:reglas.append(dict(grupo=g,caso='conjunto',modelo=m,regla=k))
    out.mkdir(exist_ok=True)
    for name,rows in zip(['anual','mensual','zonas','flujos','servicio15','arranque','pares','marginal','incumplimientos','resumen'],t+[pares,dudas,reglas,resumen]):
        guardar(out/(name+'.csv'),rows)
    folder=ROOT/'series';folder.mkdir(exist_ok=True)
    for n in ('P1500','KP1500','SP1500'):
        for m in (M if n=='P1500' else ['EP']):
            f=work/n/('Z1'+('-'+m if m!='EP' else '')+'-15.csv')
            (folder/(n+'-'+m+'.csv.gz')).write_bytes(gzip.compress(f.read_bytes(),compresslevel=5,mtime=0))
    print(len(p),'anuales',len(ms),'meses',len(srv),'resúmenes de servicio')
if __name__=='__main__':analizar()
