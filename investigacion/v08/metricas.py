"""Evaluación a partir de las series horarias. Los umbrales proceden de V0.6."""
from plan08 import *
from comparar import guardar,leer,par,comparar,spearman
import statistics as st,math,gzip,shutil
from collections import defaultdict
# Copia de evaluar.py V0.7. Fallos del límite horario se registran explícitamente en analizar.py.
out=ROOT/'resultados'
def evaluar(c,m,prev=False):
    id=c['id']
    zs={z['id']:z for z in c['zonas']}
    mens=defaultdict(lambda:defaultdict(float))
    zonas=defaultdict(lambda:defaultdict(float))
    meta=defaultdict(lambda:defaultdict(float))
    rec=defaultdict(list)
    tabla={}
    if m!='EP':
        with (work/(('prev-' if prev else '')+id+'-'+m+'.csv')).open() as f:
            for r in csv.DictReader(f):
                tabla.setdefault(r['zona'],[]).append(r)
    for u,z in zs.items():
        if prev:
            with gzip.open(ROOT.parent/'v06'/'horarios'/(id+'.csv.gz'),'rt',encoding='utf8') as f:
                ep=[{k:x['EP_'+k] for k in ('frio','calor','aire','ir')} for x in csv.DictReader(f) if x['zona']==u]
        else:ep=leer(work/id/(u+'.csv'))
        rows=ep if m=='EP' else tabla[u]
        assert len(rows)==len(ep)==24*c['dias']
        mando=z['mando']
        turno=None
        for i,(x,e) in enumerate(zip(rows,ep)):
            if c['dias']==14 and i<168:continue
            h=i%24
            if m!='EP':assert int(x['hora'])==i
            mes=next(j+1 for j,d in enumerate((31,59,90,120,151,181,212,243,273,304,334,365)) if i<d*24)
            factor=3600000 if not prev else 1
            f=float(x['frio'])/(factor if m=='EP' else 1)
            a=float(x['calor'])/(factor if m=='EP' else 1)
            t=float(x['aire']);error=abs(t-float(e['aire']))
            assert math.isfinite(t+f+a) and (mando[h] or f+a<1e-6)
            if c['limite'] and m!='EP':assert max(f,a)<=c['limite']/1000+1e-5
            ini=mando[h] and not (mando[h-1] and mando[h-2])
            ligado=z['modo'] in ('dia','noche')
            des=max(t-z.get('frio',c['frio']),c['calor']-t,0) if mando[h] else 0
            if mando[h] and not mando[h-1]:turno=0
            if turno!=None:
                if not mando[h]:
                    zonas[u]['censurados']+=1;turno=None
                else:
                    turno+=1
                    if des<=.1:
                        rec[u].append(turno);turno=None
            for b in (mens[mes],zonas[u]):
                b['frio']+=f;b['calor']+=a;b['T']+=t;b['n']+=1;b['errT']+=error
                b['IR']+=float(x['ir'] or 0)/1000 if 'ir' in x else 0
                b['luz']+=z['luz'][h]/1000;b['equipos']+=z['equipo'][h]/1000
                if ligado:b['turno']+=f
                if ini:b['inicio']+=f
                if z['modo']=='libre':b['libre']+=error;b['nl']+=1
                if mando[h]:
                    b['programadas']+=1;b['fuera']+=int(des>.1);b['Kh']+=des
                    if ini:
                        b['fuera_inicio']+=int(des>.1);b['Kh_inicio']+=des
            if prev:continue
            if c['grupo']=='ventana' or (u=='Z1' and c['grupo'] in ('techo','adicional')):
                b=meta[mes,'activo' if mando[h] else 'libre']
                b['n']+=1;b['frio']+=f;b['calor']+=a
                for k in ('Ts','Ti','aire'):b[k]+=float(x[k])
                for k in ('solar','ir','conv','alm','q','capaExt','capaMed','capaInt'):
                    if k in x:b[k]+=float(x[k])/1000
                if c['grupo']=='ventana':
                    A=sum(v['ventana'] for v in z['caras'])
                    haz=float(x['haz'])*(A if m=='EP' else 1)
                    total=float(x['total'])*(A if m=='EP' else 1)
                    b['haz']+=haz/1000;b['difusa']+=(total-haz)/1000
                    b['angulo']+=math.degrees(math.acos(min(1,max(0,float(x['mu'])))))*haz/1000
                    for k in ['trans','swP','swT','sol','absorb']:
                        if k in x:b[k]+=float(x[k])/1000
                    b['swM']+=sum(float(x['sw'+k]) for k in 'NESO')/1000 if m=='EP' else float(x['swM'])/1000
    def resumen(b,mes=0,z='Total'):
        el=b['frio']/c['copF']+b['calor']/c['copC']
        return dict(caso=id,grupo=c['grupo'],modelo=m,zona=z,mes=mes,frio=b['frio'],calor=b['calor'],electricidad=el,
                final=el+b['luz']+b['equipos'],T_C=b['T']/b['n'],MAE_T=b['errT']/b['n'],MAE_libre=b['libre']/b['nl'] if b['nl'] else None,
                arranque_pct=100*b['inicio']/b['turno'] if b['turno']>=1 else None,IR=b['IR'],programadas=b['programadas'],
                fuera=b['fuera'],fuera_inicio=b['fuera_inicio'],fuera_resto=b['fuera']-b['fuera_inicio'],
                Kh=b['Kh'],Kh_inicio=b['Kh_inicio'],Kh_resto=b['Kh']-b['Kh_inicio'])
    total=defaultdict(float)
    for a in mens.values():
        for k,v in a.items():total[k]+=v
    rr=[resumen(b,z=u)|dict(recuperacion_h=st.mean(rec[u]) if rec[u] else None,recuperados=len(rec[u]),censurados=b['censurados']) for u,b in zonas.items()]
    mm=[resumen(b,j) for j,b in mens.items()]
    def diag(b,mes,estado):
        solar=b['haz']+b['difusa']
        g=c['g']*c['sombra']
        # Aproximación del sumando secundario de EP con la fracción de resistencia hacia el exterior.
        tau=.085775*g*g+.963954*g-.084958
        return dict(caso=id,modelo=m,mes=mes,tramo=estado,horas=b['n'],**{k:b[k]/b['n'] for k in ['Ts','Ti','aire']},
            **{k:b.get(k) for k in ('frio','calor','solar','ir','conv','alm','q','capaExt','capaMed','capaInt','haz','difusa','trans','absorb','sol','swP','swT','swM')},
            angulo_grados=b['angulo']/b['haz'] if b['haz']>0 else None,
            tau_ef=b['trans']/solar if solar else None,g_ef=(b['sol'] if m!='EP' else b['trans']+(.04+.5*(1/c['ug']-.17))*c['ug']*b['absorb'])/solar if solar else None)
    anual=defaultdict(float)
    for a in meta.values():
        for k,v in a.items():anual[k]+=v
    dd=[diag(b,j,e) for (j,e),b in meta.items()]
    if meta:dd.append(diag(anual,0,'todo'))
    return resumen(total),mm,rr,dd
