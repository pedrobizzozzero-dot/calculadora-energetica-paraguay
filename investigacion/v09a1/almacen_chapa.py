"""Verificación posterior sin simulaciones. Solo lámina desnuda de ASM."""
import json
import numpy as np
import pandas as pd
from banco import OLD, OUT
from controles import guardar


def revisar(motor, caso, d, area, capa):
    assert len(d) == 8760 and not d.isna().any().any()
    capacidad = area * capa['d'] * capa['rho'] * capa['cp']
    conductancia = area * capa['k'] / capa['d']
    media = (d.Ts + d.Ti) / 2
    potencia = capacidad * media.diff() / 3600
    caras = 2 * (conductancia * (d.Ts - d.Ti) - d.q)
    exterior = d.solar + d.conv + d.ir - d.q
    residuo = exterior - d.alm
    # Las medias consecutivas no son temperaturas exactas de fin de hora.
    # La primera hora no tiene una media anterior registrada.
    assert potencia.count() == 8759
    bloques = residuo.to_numpy().reshape(365, 24).sum(axis=1)
    return dict(motor=motor, caso=caso, horas=len(d), C_J_K=capacidad, G_W_K=conductancia,
                mae_caras_W=(caras-d.alm).abs().mean(),
                pico_caras_W=(caras-d.alm).abs().max(),
                mae_temperatura_alm_W=(potencia-d.alm).abs().mean(),
                mae_temperatura_exterior_W=(potencia-exterior).abs().mean(),
                r_temperatura_alm=potencia.corr(d.alm),
                r_temperatura_exterior=potencia.corr(exterior),
                mae_exterior_alm_W=residuo.abs().mean(),
                mae_con_sol_W=residuo[d.solar > 0].abs().mean(),
                mae_sin_sol_W=residuo[d.solar == 0].abs().mean(),
                absoluto_horario_kWh=residuo.abs().sum()/1000,
                absoluto_diario_kWh=np.abs(bloques).sum()/1000,
                saldo_anual_kWh=residuo.sum()/1000)


if __name__ == '__main__':
    c = json.loads((OLD/'ASM/entrada.json').read_text(encoding='utf8'))
    capa, = c['techo']
    assert capa['nombre'] == 'chapa'
    area, = [x['area'] for x in c['zonas'][0]['caras'] if x['tipo'] == 'techo']
    series = pd.read_csv(OUT/'techos.csv')
    datos = series[series.caso.isin(['ASM', 'E-ASM'])]
    assert set(datos.groupby(['motor','caso']).groups) == {('EP','ASM'), ('EP','E-ASM'), ('C2','ASM')}
    guardar('almacen-chapa', [revisar(m, i, d, area, capa)
                             for (m,i),d in datos.groupby(['motor','caso'])])
