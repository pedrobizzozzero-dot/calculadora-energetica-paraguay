"""Balance auxiliar. No escribe en los resultados energéticos del núcleo."""
from plan08 import *
from comparar import leer,guardar
from math import exp
from collections import defaultdict
def ps(t):return 610.78*exp(17.2694*t/(237.3+t))
def razon(pv,p):return .62198*pv/(p-pv)
def ensayar(c,met,series,shr,perfil):
    # Ensayo Z1. Los tres recintos elegidos carecen de mezcla entre zonas.
    z=c['zonas'][0];assert not c['mezcla']
    aire=1.2*z['V'];flujo=aire*z['ren']/3600
    W=.012;meses=[defaultdict(float) for i in range(13)]
    for i in range(-744,8760):
        h=i%24
        te,tr,rh,p=met[i][:4]
        assert -60<tr<60 and 80000<p<110000 and 0<=rh<=110
        we=razon(ps(min(te,tr)),p)
        # Dos personas del horario del banco. Supuesto de ensayo, kg/h por persona.
        G=(.04 if z['persona'][h]==110 else .06 if z['persona'][h] else 0)*2*perfil/3600
        x=series[i];t=float(x['aire']);sensible=float(x['frio'])*1000
        objetivo=razon(.60*ps(t),p)
        dt=3600
        libre=(aire*W+dt*(flujo*we+G))/(aire+dt*flujo)
        ideal=max(0,(libre-objetivo)*(aire/dt+flujo))*2450000 if sensible>0 else 0
        potencial=min(max(0,c['limite']-sensible),sensible*(1-shr)/shr)
        q=min(ideal,potencial) if shr else 0
        w=libre-q/2450000/(aire/dt+flujo)
        sat=razon(ps(t),p)
        condensado=max(w-sat,0)*(aire/dt+flujo)
        w=min(w,sat)
        ingreso=flujo*(we-w)
        cierre=aire*(w-W)-dt*(ingreso+G-q/2450000-condensado)
        assert abs(cierre)<1e-9
        W=w
        if i<0:continue
        j=next(j+1 for j,d in enumerate((31,59,90,120,151,181,212,243,273,304,334,365)) if i<d*24)
        for r in [meses[0],meses[j]]:
            r['horas']+=1
            hr=100*W*p/(.62198+W)/ps(t)
            r['HR_int']+=hr;r['Wext_gkg']+=1000*we;r['HR_ext']+=rh
            r['sobre60']+=hr>60.0001;r['horas_saturacion']+=condensado>0;r['exceso_kg']+=3600*condensado
            r['vent_neta_kg']+=3600*ingreso;r['ocup_kg']+=3600*G
            r['latente_kWh_termicos']+=q/1000
            r['no_cubierto_kWh_termicos']+=(ideal-q)/1000
            r['sin_margen_h']+=sensible>=c['limite']-.01
            r['frio_h']+=sensible>0
            r['residuo_abs_kg']+=abs(cierre)
    for i,r in enumerate(meses):
        for k in ['HR_int','HR_ext','Wext_gkg']:r[k]/=r['horas']
        yield dict(caso=c['id'],estacion=c['clima'],zona=z['id'],mes=i,SHR=shr,ocupacion_rel=perfil,**r)

if __name__=='__main__':
    rows=[]
    for c in lista():
        if c['id'] not in ('P1500','R3','R4'):continue
        met=json.loads((work/'meteo'/(c['clima']+'.json')).read_text())['horas']
        s=[x for x in leer(work/(c['id']+'-C2.csv')) if x['zona']=='Z1']
        for a,p in [(1,1),(.7,1),(.8,1),(.9,1),(.8,.5),(.8,1.5)]:
            rows.extend(ensayar(c,met,s,a,p))
    guardar(ROOT/'resultados/humedad.csv',rows)
