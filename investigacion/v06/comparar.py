"""Indicadores calculados con precisión original. No modifica el protocolo ni las entradas."""
import csv, gzip, io, json, math, statistics as st, argparse, hashlib
from pathlib import Path
from collections import defaultdict
from plan import ROOT, matriz

MODELOS=['EP','R','A','B','C']
def guardar(f,rows):
    with f.open('w',encoding='utf8',newline='') as fd:
        w=csv.DictWriter(fd,fieldnames=list(rows[0]),lineterminator='\n')
        w.writeheader()
        w.writerows(rows)

def leer(f):
    with f.open(encoding='utf-8-sig',newline='') as fd:
        return list(csv.DictReader(fd))

def porcentaje(a,b):
    return 100*a/b if abs(b)>1e-9 else None

def diferencia(a,b):
    return a-b if a is not None and b is not None else None

def par(c,modelo,actual,antes,ref,ref0):
    def cambio(row,baseline,k):return row[k]-baseline[k]
    x=100*(1-actual['final']/antes['final'])
    y=100*(1-ref['final']/ref0['final'])
    real=cambio(ref,ref0,'final')
    est=cambio(actual,antes,'final')
    k=dict(caso=c['id'],grupo=c['grupo'],modelo=modelo,par=c['par'],medida=c['medida'],
           ahorro_kWh=-est,ahorro_EP_kWh=-real,ahorro_pct=x,ahorro_EP_pct=y,error_pp=x-y,
           cumple_pp=int(abs(x-y)<=3),cumple_kWh=int(abs(real-est)<=max(10,.2*abs(real))))
    for campo in ['frio','final']:
        v=cambio(actual,antes,campo)
        r=cambio(ref,ref0,campo)
        umbral=ref0[campo]*.02
        if c['medida']=='aislamiento' and campo=='frio':
            umbral=min(umbral,1 if c['dias']==365 else .1)
        k['delta_'+campo]=v
        k['delta_EP_'+campo]=r
        k['signo_'+campo]=int(v*r>0) if abs(r)>max(1e-9,umbral) else None
        k['magnitud_'+campo]=int(abs(v-r)<=max(.3*abs(r),.01*ref0[campo]))
    return k

def agrupar(c,work,fuera):
    ident=c['id']
    d=work/ident
    zonas={x['id']:x for x in c['zonas']}
    res=defaultdict(lambda:defaultdict(float))
    meteo=json.loads((work/'meteo'/(c['clima']+'.json')).read_text())
    n=0
    datos={m:leer(d/('ep.csv' if m=='EP' else m+'.csv')) for m in MODELOS}
    assert all(len(r)==24*c['dias']*len(zonas) for r in datos.values())
    assert json.loads((d/'registro.json').read_text())['sha256_idf']==hashlib.sha256((ROOT/'entradas'/(ident+'.idf')).read_bytes().replace(b'\r\n',b'\n')).hexdigest()
    # Una observación por hora y zona. No se redondea antes de agregar.
    campos=['hora','mes','dia','hora_fin','zona','activa','inicio_2h','luz_W','aparatos_W','personas_W','incluida']
    campos+=['EP_lluvia','EP_hc','EP_consigna','EP_consignaH','EP_ganancia','EP_cielo','EP_exterior','EP_bulbo']
    for m in MODELOS:
        campos+=[m+'_'+k for k in ('frio','calor','aire','Ts','ir')]
        if m!='EP':campos+=[m+'_'+k for k in ('sol_ventana','flujo_techo','conv_techo','residuo_abs','peor_W')]
    campos+=['BC_mojada','BC_bulbo']
    with (fuera/(ident+'.csv')).open('w',newline='',encoding='utf8') as fd:
        writer=csv.writer(fd,lineterminator='\n')
        writer.writerow(campos)
        for j,ep in enumerate(datos['EP']):
            i=int(ep['hora'])
            u=ep['zona']
            z=zonas[u]
            h=i%24
            mes=int(ep['mes'])
            ini=z['mando'][h] and not (z['mando'][h-1] and z['mando'][h-2])
            incluir=c['dias']==365 or i>=168
            fila=[i,mes,ep['dia'],ep['hora_fin'],u,int(float(ep['activa'])),int(ini),z['luz'][h],z['equipo'][h],z['persona'][h],int(incluir)]
            fila+=[ep[k] for k in ('lluvia','hc','consigna','consignaH','ganancia','cielo','exterior','bulbo')]
            te=meteo['horas'][i][0]
            for m in MODELOS:
                x=datos[m][j]
                assert (x['hora'],x['zona'])==(ep['hora'],u)
                for k in ('frio','calor','aire','Ts','ir'):
                    fila.append(x[k])
                if m!='EP':
                    for k in ('sol_ventana','flujo_techo','conv_techo','residuo_abs','peor_W'):
                        fila.append(x[k])
                if not incluir: continue
                q=float(x['frio'])
                p=float(x['calor'])
                T=float(x['aire'])
                irr=float(x['ir'] or 0)
                Ts=float(x['Ts'] or 0)
                errT=abs(T-float(ep['aire']))
                arranques=z['modo'] in ['noche','dia']
                for clave in [(m,'Total',0),(m,'Total',mes),(m,u,0)]:
                    r=res[clave]
                    r['n']+=1
                    r['frio']+=q
                    r['calor']+=p
                    r['ir']+=irr/1000
                    r['luz']+=z['luz'][h]/1000
                    r['equipos']+=z['equipo'][h]/1000
                    r['T']+=T
                    r['absT']+=errT
                    r['err_ext']+=abs(te-float(ep['exterior']))
                    r['mae_frio']+=abs(q-float(ep['frio']))
                    r['lluvia']+=float(ep['lluvia'])
                    r['wet']+=float(datos['C'][j]['mojada'])
                    r['max_frio']=max(r['max_frio'],q)
                    if x['Ts']:
                        r['error_Ts']+=abs(Ts-float(ep['Ts']))
                    if z['modo']=='libre':
                        r['libre']+=errT
                        r['horas_libres']+=1
                    if arranques:
                        r['turno']+=q
                        if ini:r['q2']+=q
            writer.writerow(fila+[datos['C'][j]['mojada'],datos['C'][j]['bulbo']])
            n+=1
    with (fuera/(ident+'.csv')).open('rb') as f, (ROOT/'horarios'/(ident+'.csv.gz')).open('wb') as fg:
        with gzip.GzipFile(filename='',mode='wb',fileobj=fg,compresslevel=4,mtime=0) as g:
            g.write(f.read())
    def registro(key):
        m,u,mes=key
        x=res[key]
        nt=x['n']
        el=x['frio']/c['copF']+x['calor']/c['copC']
        return dict(caso=ident,grupo=c['grupo'],modelo=m,zona=u,mes=mes,horas_zona=int(nt),
            frio=x['frio'],calor=x['calor'],electricidad=el,luz=x['luz'],equipos=x['equipos'],
            final=el+x['luz']+x['equipos'],frio_2h=x['q2'],arranque_pct=porcentaje(x['q2'],x['turno']) if x['turno']>=1 else None,
            T_media=x['T']/nt,MAE_aire=x['absT']/nt,MAE_libre=x['libre']/x['horas_libres'] if x['horas_libres'] else None,
            MAE_exterior_EP_vs_archivo=x['err_ext']/nt,MAE_frio_h=x['mae_frio']/nt,pico_frio_zona_kW=x['max_frio'],
            IR=x['ir'] if m in ('EP','B','C') and not c['control'] else None,
            MAE_Ts=x['error_Ts']/nt if m in ('EP','B','C') and not c['control'] else None,
            horas_zona_lluvia=x['lluvia'],horas_zona_mojada=x['wet'])
    return {k:registro(k) for k in res}

def comparar(c,r,e,series):
    anual=c['dias']==365
    df=r['frio']-e['frio']
    dh=r['calor']-e['calor']
    de=r['electricidad']-e['electricidad']
    dt=r['final']-e['final']
    pp=diferencia(r['arranque_pct'],e['arranque_pct'])
    mm=sum(abs(series[r['modelo'],'Total',m]['frio']-series['EP','Total',m]['frio']) for m in range(1,13)) if anual else None
    di=diferencia(r['IR'],e['IR'])
    return dict(delta_frio=df,delta_calor=dh,delta_elec=de,delta_final=dt,error_elec_pct=porcentaje(de,e['electricidad']),
       error_final_pct=porcentaje(dt,e['final']),error_2h_pp=pp,perfil_kWh=mm,perfil_pct=porcentaje(mm,e['frio']) if anual else None,
       delta_IR=di,cumple_elec=int(abs(de)<=max(.15*e['electricidad'],10)) if anual else None,
       cumple_final=int(abs(dt)<=max(.10*e['final'],10)) if anual else None,
       cumple_perfil=int(mm<=max(.15*e['frio'],10)) if anual else None,
       cumple_IR=int(abs(di)<=max(.2*abs(e['IR']),10)) if anual and di is not None else None,
       cumple_2h=int(abs(pp)<=10) if pp is not None else None,
       cumple_libre=int(r['MAE_libre']<=1.5) if r['MAE_libre'] is not None else None,
       cumple_semana=int(abs(df)<=max(.15*e['frio'],.2)) if c['id'] in ['lab_noche','lab_aislado'] else None)

def rango(x):
    return [1+sum(z<y for z in x)+(x.count(y)-1)/2 for y in x]

def spearman(x,y):
    a,b=rango(x),rango(y)
    mu=st.mean(a)
    return sum((i-mu)*(j-mu) for i,j in zip(a,b))/((len(a)-1)*st.stdev(a)*st.stdev(b))

def resumir(rs,pares,num,grupo,m):
    filas=[r for r in rs if r['grupo'] in grupo and r['modelo']==m]
    f=[r for r in filas if r['error_elec_pct'] is not None and r['electricidad']-r['delta_elec']>=10]
    pa=[r for r in pares if r['grupo'] in grupo and r['modelo']==m and r['medida'] not in ['rad_alta','rad_baja','lluvia','orden']]
    orden=[r for r in pa if r['par']=='patron']
    def tasa(f,k):
        a=[r[k] for r in f if r[k]!=None]
        return f'{sum(a)}/{len(a)}' if a else ''
    sesgo=st.mean(r['error_pp'] for r in pa)
    mn=st.mean(abs(r['error_elec_pct']) for r in f)
    return dict(serie='+'.join(grupo),modelo=m,n=len(filas),MAE_elec_pct=mn,sesgo_elec_pct=st.mean(r['error_elec_pct'] for r in f),
        MAE_frio_kWh=st.mean(abs(r['delta_frio']) for r in filas),MAE_calor_kWh=st.mean(abs(r['delta_calor']) for r in filas),
        MAE_2h_pp=st.mean(abs(r['error_2h_pp']) for r in filas if r['error_2h_pp']!=None),
        clima=tasa(filas,'cumple_elec'),final=tasa(filas,'cumple_final'),perfil=tasa(filas,'cumple_perfil'),
        primeras2h=tasa(filas,'cumple_2h'),libre=tasa(filas,'cumple_libre'),IR=tasa(filas,'cumple_IR'),
        MAE_ahorro_pp=st.mean(abs(r['error_pp']) for r in pa),sesgo_pp=sesgo,ahorro_pp=tasa(pa,'cumple_pp'),ahorro_kWh=tasa(pa,'cumple_kWh'),
        signo_frio=tasa(pa,'signo_frio'),signo_final=tasa(pa,'signo_final'),magnitud_frio=tasa(pa,'magnitud_frio'),magnitud_final=tasa(pa,'magnitud_final'),
        spearman=spearman([r['ahorro_pct'] for r in orden],[r['ahorro_EP_pct'] for r in orden]) if orden else None,
        ms_mediana=st.median(float(r['ms']) for r in num if r['modelo']==m and r['caso'] in {x['caso'] for x in filas} and r['pasos']=='4' and r['angular']=='true' and r['fraccion']=='0.9'))

def ejecutar(work,reserva,solo):
    fuera=work/'horarios'
    fuera.mkdir(exist_ok=True)
    (ROOT/'horarios').mkdir(exist_ok=True)
    out=ROOT/'resultados'
    out.mkdir(exist_ok=True)
    todo={};rs=[];pares=[];zs=[];mensual=[]
    grupos=['control','desarrollo','vivienda']+(['reserva'] if reserva else [])
    num=[r for g in grupos for r in leer(work/('numerico-'+g+'.csv'))]
    for c in matriz():
        if c['grupo'] not in grupos:continue
        id=c['id']
        cache=work/id/'agregados.json'
        if solo and cache.exists():
            series={tuple(k):v for k,v in json.loads(cache.read_text())}
        else:
            series=agrupar(c,work,fuera)
            cache.write_text(json.dumps(list(series.items())))
        for (_,u,mes),r in series.items():
            if u!='Total':zs.append(r)
            elif mes:mensual.append(r)
        for m in MODELOS:
            r=series[m,'Total',0]
            ref=series['EP','Total',0]
            todo[id,m]=r
            rs.append(r|comparar(c,r,ref,series))
            if c['par']:
                pares.append(par(c,m,r,todo[c['par'],m],ref,todo[c['par'],'EP']))
        print(id,flush=True)
    resumen=[]
    for grupo in [['desarrollo'],['vivienda']]+([['reserva'],['vivienda','reserva']] if reserva else []):
        for m in MODELOS[1:]:resumen.append(resumir(rs,pares,num,grupo,m))
    for nombre,tabla in [('periodos',rs),('pares',pares),('zonas',zs),('mensual',mensual),('numerico',num),('sintesis',resumen)]:
        guardar(out/(nombre+'.csv'),tabla)
    print(len(rs),'periodos y modelos',len(pares),'pares con modelos')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--work',type=Path,default=ROOT.parents[2]/'ep06')
    p.add_argument('--reserva',action='store_true')
    p.add_argument('--reusar',action='store_true',help='Reusar agregados locales de los grupos que no cambiaron')
    opt=p.parse_args()
    ejecutar(opt.work,opt.reserva,opt.reusar)
