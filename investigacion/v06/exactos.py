"""Problemas con solución independiente del programa de simulación."""
import math
from pathlib import Path
import json
import cmath

def exactos():
    H, C, duracion = 50, 1_800_000, 3600
    z = H / (H + 1j*2*math.pi*C/86400)
    # Dos capacidades aisladas. En evolución libre decae la diferencia.
    ca, cm, h = 72000, 1800000, 90
    t0, m0 = 25, 32
    media = (t0*ca + m0*cm)/(ca+cm)
    dif = (m0-t0)*math.exp(-duracion*h*(1/ca+1/cm))
    a = media-cm*dif/(ca+cm)
    m = media+ca*dif/(ca+cm)
    # Al habilitar control, el aire se fija en 24 y la masa se descarga 2 h.
    q = (ca*(a-24)+cm*(m-24)*(1-math.exp(-2*duracion*h/cm)))/3600000
    # Ciclo estacionario 22 horas sin servicio con calor G constante al aire,
    # 2 horas de servicio a 24. Mapa afín de una vuelta y punto fijo.
    def ciclo(T):
        G = 100
        s = ca+cm
        D = G*cm/(h*s)
        d = D+(24-T-D)*math.exp(-22*3600*h*(1/ca+1/cm))
        m = (24*ca+T*cm+G*22*3600-ca*d)/s
        return 24 + (m-24)*math.exp(-2*3600*h/cm)
    x=ciclo(0)/(1-(ciclo(1)-ciclo(0)))
    assert abs(ciclo(x)-x)<1e-8
    return dict(escalon_C=35-10*math.exp(-H*duracion/C),amplitud_K=10*abs(z),fase_rad=cmath.phase(z),
                libre_aire_C=a,libre_masa_C=m,arranque_kWh=q,masa_ciclo_C=x,frio_dia_kWh=2.4,
                cielo_W_m2=.9*5.670374419e-8*(280**4-300**4),
                semana_kWh=dict(caliente=120*168/1000,frio=180*168/1000,ganancia=300*168/1000))

if __name__=='__main__':
    print(exactos())
    Path(__file__).with_name('exactos.json').write_text(json.dumps(exactos(),indent=2)+'\n')
