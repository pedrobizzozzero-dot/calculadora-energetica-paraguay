"""Criterios de aceptación históricamente registrados y resultados de aplicación."""
import argparse
import csv
import math
from pathlib import Path
import statistics as st
import sys
from casos import ROOT,matriz
from ejecutar import publicar
sys.path.insert(0,str(ROOT.parent/'v06'))
from comparar import par,spearman

R=ROOT/'resultados'

def leer(nombre):
    with (R/nombre).open(encoding='utf8',newline='') as f:
        return list(csv.DictReader(f))

def num(r):
    return {k:(float(v) if k not in ('caso','grupo','modelo') and v else v) for k,v in r.items()}

def resultados(fases):
    for base in ('anual','mensual','manifiesto','numerico'):
        filas=[r for fase in fases for r in leer(base+fase+'.csv')]
        if len(fases)>1:
            publicar(base+'.csv',filas)
        yield filas

def analizar(fases):
    anual,mensual,_,numerico=resultados(fases)
    A={(r['caso'],r['modelo']):num(r) for r in anual}
    MM={}
    for fila in mensual:
        r=num(fila)
        MM[r['caso'],r['modelo'],int(r['mes'])]=r
    Pares=[]
    flags=[]
    estrategia=[]
    sensibilidad=[]
    contactos=[]
    def guardar_control(id,k,a,b,umbral,unidad):
        flags.append(dict(caso=id,criterio=k,C2=a,EP=b,diferencia=a-b,tolerancia=umbral,unidad=unidad,cumple=int(abs(a-b)<=umbral)))
    esquema=matriz()
    for c in esquema:
        id,base=c['id'],c['base']
        en=A.get((id,'EP'))
        if not en:
            continue
        js=A[id,'C2']
        guardar_control(id,'electricidad de climatización',js['clima'],en['clima'],max(.15*en['clima'],10),'kWh')
        guardar_control(id,'energía final común',js['final'],en['final'],max(.10*en['final'],10),'kWh')
        acum=sum(abs(MM[id,'C2',m]['frio']-MM[id,'EP',m]['frio']) for m in range(1,13))
        guardar_control(id,'perfil mensual de frío (L1)',acum,0,max(.15*en['frio'],10),'kWh térmicos')
        guardar_control(id,'infrarrojo neto de cubierta',js['infrarrojo'],en['infrarrojo'],max(.20*abs(en['infrarrojo']),10),'kWh térmicos')
        if en['arranque_pct']!='' and js['arranque_pct']!='':
            guardar_control(id,'frío en las dos primeras horas',js['arranque_pct'],en['arranque_pct'],10,'puntos porcentuales')
        r4=next(x for x in numerico if x['caso']==id and x['modelo']=='C2' and x['pasos']=='4')
        guardar_control(id,'cierre absoluto',float(r4['residuo_kWh']),0,max(.0001*(js['frio']+js['calor']),.001),'kWh térmicos')
        if not base:continue
        e0=A[base,'EP'];j0=A[base,'C2']
        measure='aislamiento' if c['medida']=='muro' else c['medida']
        p=par(dict(c,par=base,dias=365,medida=measure),'C2',js,j0,en,e0)
        Pares.append(p)
        if base=='CASA':
            ahorro=j0['clima']-js['clima'];ref=e0['clima']-en['clima']
            estrategia.append(dict(estrategia=c['medida'],convencional_C2=j0['clima'],mejorado_C2=js['clima'],
               convencional_EP=e0['clima'],mejorado_EP=en['clima'],ahorro_C2_kWh=ahorro,
               ahorro_EP_kWh=ref,diferencia_C2_menos_EP_kWh=ahorro-ref,ahorro_C2_pct=100*ahorro/j0['clima'],
               ahorro_EP_pct=100*ref/e0['clima']))
    for m in ('C2','EP'):
        cero=A['CASA',m]
        for v in ('CASA','ARK','V08','AR-MURO','AR-TECHO','AR-RES'):
            for s in ('T','M','P') if v in ('CASA','ARK','V08') else ('P',):
                if (v+'-'+s,m) not in A:continue
                a,b=A[v,m],A[v+'-'+s,m]
                a0,b0=cero,A['CASA-'+s,m]
                save=a['clima']-b['clima'];pct=100*save/a['clima']
                sensibilidad.append(dict(hipotesis=v,medida=s,modelo=m,frio_base=a['frio'],calor_base=a['calor'],
                     frio_mejorado=b['frio'],calor_mejorado=b['calor'],clima_base=a['clima'],clima_mejorado=b['clima'],
                     ahorro_kWh=save,ahorro_pct=pct,delta_base_kWh=a['clima']-a0['clima'],
                     delta_ahorro_kWh=save-(a0['clima']-b0['clima']),
                     delta_ahorro_pp=pct-100*(a0['clima']-b0['clima'])/a0['clima']))
        for id,base,mejora in [('CASA','CASA','CASA-P'),('TAB','CASA','TAB-P'),('AIRE','CASA','AIRE-P'),
                              ('TODO','TODO',None),('TODO-A','TODO',None)]:
            a,b=A[id,m],A[base,m]
            z=A[mejora,m] if mejora else None
            contactos.append(dict(caso=id,modelo=m,frio=a['frio'],calor=a['calor'],clima=a['clima'],delta_kWh=a['clima']-b['clima'],
                delta_T=a['T']-b['T'],mae_libre_frente_EP=a['mae_libre'],
                ahorro_paquete_kWh=a['clima']-z['clima'] if z else None,
                ahorro_paquete_pct=100*(1-z['clima']/a['clima']) if z else None))
    controles=[(j,A[id,'EP']) for (id,m),j in A.items() if m=='C2' and A[id,'EP']['clima']>=10]
    mae=st.mean(abs(j['clima']/e['clima']-1)*100 for j,e in controles)
    guardar_control('conjunto','media absoluta relativa de climatización',mae,0,10,'%')
    # El sesgo de ahorro histórico se aplica al conjunto de pares de confirmación,
    # y se conserva también por grupo para evitar ocultar fallas.
    for gr in sorted({r['grupo'] for r in Pares}):
        x=[r['error_pp'] for r in Pares if r['grupo']==gr]
        if not x:continue
        y=st.mean(x)
        guardar_control(gr,'sesgo de ahorro',y,0,1,'puntos porcentuales')
        flags[-1]['cumple']=int(abs(y)<1)
    js=A['CASA-REG','C2']; otro=A['CASA-REG','C2-8']
    guardar_control('CASA-REG','estabilidad 4 vs 8 pasos',js['clima'],otro['clima'],max(.02*otro['clima'],10),'kWh')
    medidas=[x for x in Pares if x['par']=='CASA' and x['medida']!='paquete']
    rho=spearman([x['ahorro_kWh'] for x in medidas],[x['ahorro_EP_kWh'] for x in medidas])
    guardar_control('CASA','orden de medidas (Spearman)',rho,1,.2,'1')
    for r in Pares:
        for k in ('cumple_pp','cumple_kWh','signo_frio','signo_final','magnitud_frio','magnitud_final'):
            if r[k]==0:
                flags.append(dict(caso=r['caso'],criterio=k,C2='',EP='',diferencia='',tolerancia='',unidad='',cumple=0))
    publicar('pares.csv',Pares)
    publicar('criterios.csv',flags)
    publicar('incumplimientos.csv',[r for r in flags if not r['cumple']])
    publicar('estrategias.csv',estrategia)
    publicar('sensibilidad.csv',sensibilidad)
    publicar('particiones.csv',contactos)
    print('casos:',len(controles),'pares:',len(Pares),'incumplimientos:',sum(not r['cumple'] for r in flags))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--sin-reserva',action='store_true')
    a=p.parse_args()
    analizar(['-desarrollo'] if a.sin_reserva else ['-desarrollo','-comprobacion'])
