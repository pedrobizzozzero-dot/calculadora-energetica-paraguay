"""Entradas C2. Coordenadas del IDF y cómputo de comprobación en energia_plus.py."""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
P = json.loads((ROOT / 'propiedades.json').read_text(encoding='utf8'))
ESTACIONES = {'AS':'862180', 'IT':'862970', 'BQ':'860680'}
AZ = {'N':0, 'E':90, 'S':180, 'O':270}
Z = 2.6
RAD = (.3, .6, .3)
MODOS = {'dormitorio': lambda h: h >= 21 or h < 7,
         'sala': lambda h: 12 <= h < 14 or 18 <= h < 22,
         'libre': lambda h: False, 'continuo': lambda h: True}

def leer_epw(epw):
    with epw.open(encoding='utf-8-sig', newline='') as f:
        filas = list(csv.reader(f))
    lat, lon, utc = map(float, filas[0][6:9])
    assert filas[4] == ['HOLIDAYS/DAYLIGHT SAVINGS', 'No', '0', '0', '0']
    datos = filas[8:]
    assert len(datos) == 8760
    assert len({int(x[4]) for x in datos}) == 1 and int(datos[0][4]) in (0,60)
    assert all(int(x[3]) == i % 24 + 1 for i,x in enumerate(datos))
    return dict(latitud=lat, longitud=lon, utc=utc, horas=[
        [float(x[j]) for j in [6,7,8,9,12,13,14,15]]+[0] for x in datos])

def capas(nombres):
    return [dict(zip(('d','k','rho','cp'),P['capas'][n]),nombre=n) for n in nombres]

def resistencia(xs):
    return sum(x['d']/x['k'] for x in xs)

def conjunto(c):
    muro = capas(P['sistemas']['muro-hueco'][2])
    chapa = c['envolvente'] == 'chapa'
    techo = capas(P['sistemas']['chapa' if chapa else 'teja'][2])
    piso = capas(list(reversed(P['sistemas']['piso'][2])))
    v = P['ventana']
    f = v['fraccionVidrio']
    u, g = f*v['uVidrio']+(1-f)*v['uMarco'], f*v['gVidrio']
    a = P['acabados']
    alpha = a['chapa'] if chapa else a['teja']
    variante=c['envolvente']
    if variante in ('arke','arke-muro','arke-techo','arke-residencial'):
        if variante in ('arke','arke-muro'):
            ref = P['sensibilidad']['ARKE']
            muro[1]['k'] = muro[1]['d']/(1/ref['uMuro']-.17-resistencia([muro[0],muro[-1]]))
        if variante in ('arke','arke-techo','arke-residencial'):
            ref = P['sensibilidad']['ARKE_RESIDENCIAL' if variante=='arke-residencial' else 'ARKE']
            factor = resistencia(techo)/(1/ref['uTecho']-.14)
            for x in techo:
                x['k'] *= factor
    elif variante=='v08':
        for x,k,rho in zip(muro,(1,.42,1),(1900,900,1900)):
            x.update(k=k,rho=rho)
        techo = [dict(nombre='teja08',d=.02,k=.9,rho=1500,cp=920),
                 dict(nombre='tejuelon08',d=.05,k=.9,rho=1500,cp=920)]
    m, b = c['medida'], P['hipotesisBanco']
    if m in ('aislamiento','paquete'):
        techo[1 if chapa else -1:1 if chapa else -1] = capas(['eps'])
    if m in ('muro','paquete'):
        muro[1:1] = capas(['eps'])
    if m in ('reflectante','paquete'):
        alpha = a['reflectante']
    if m in ('vidrio','paquete'):
        u, g = b['uVidrioMejoradoConjunto'], b['gVidrioMejoradoConjunto']
    if m in ('sombra','paquete'):
        g *= b['factorSombra']
    return dict(muro=muro,techo=techo,piso=piso,u=u,g=g,alpha=alpha)

def perfiles(modo, offset, x, area):
    mando, persona, luz, equipo = [], [], [], []
    for i in range(24):
        h = (i + offset) % 24
        mando.append(int(MODOS[modo](h)))
        persona.append((110 if h < 7 or h >= 22 else 0) if x < 2 else (150 if x == 2 and (7 <= h < 9 or 12 <= h < 14 or 18 <= h < 22) else 0))
        luz.append(3*area if 18 <= h < 22 or h == 6 else 0)
        equipo.append(22 if x < 2 else (65+180*(h in (7,12,19)) if x == 2 else 10))
    return dict(mando=mando,persona=persona,luz=luz,equipo=equipo)

def crear(c, met):
    v = conjunto(c)
    offset = -3 - met['utc']
    assert offset == int(offset)
    n = 1 if c['patron'] == 'recinto' else 4
    area = 24 if n == 1 else 20
    L, W = (6,4) if n == 1 else (4,5)
    exteriores = ('NESO',) if n == 1 else ('SO','ES','NO','NE')
    ventanas = ('O',) if n == 1 else ('O','E','N','E')
    usos = ['dormitorio','dormitorio','sala','libre'] if c['uso'] != 'continuo' else ['continuo']*4
    xs = []
    for i in range(n):
        env = []
        for f in exteriores[i]+'TP':
            tipo = 'techo' if f == 'T' else 'piso' if f == 'P' else 'muro'
            bruta = (L if f in 'NS' else W)*Z if f in AZ else area
            ventana = bruta*c['wwr'] if f==ventanas[i] else 0
            env.append(dict(id=f,tipo=tipo,area=bruta-ventana,ventana=ventana,az=AZ.get(f,0),
                ri={'muro':.13,'piso':.17,'techo':.1}[tipo],
                alpha=v['alpha'] if tipo=='techo' else P['acabados']['muro'],
                emis=P['acabados']['emisividad'],capas=v[tipo]))
        xs.append(dict(id=f'Z{i+1}',A=area,V=area*Z,caras=env,
              ventanas=[dict(area=x['ventana'],az=x['az'],g=v['g'],u=v['u'],fraccion=1) for x in env if x['ventana']],
              modo=usos[i],**perfiles(usos[i],int(offset),i,area)))
    contactos = []
    if c['contactos'] != 'no':
        for i,j,largo in ((0,1,W),(0,2,L),(1,3,L),(2,3,W)):
            contactos.append(dict(i=i,j=j,area=largo*Z))
    return dict(c,zonas=xs,contactosTermicos=contactos,offset=int(offset),**v)

def matriz():
    with (ROOT/'matriz.csv').open(encoding='utf8',newline='') as f:
        return [dict(c,wwr=float(c['wwr'])) for c in csv.DictReader(f)]

