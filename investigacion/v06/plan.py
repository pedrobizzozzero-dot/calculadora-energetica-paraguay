"""Plan fijo. Los pares cambian exclusivamente el parámetro indicado."""
import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# Cada capa sigue el orden exterior-interior, en m, W/(m·K), kg/m³ y J/(kg·K).
def capa(nombre, d, k, rho, cp):
    return dict(nombre=nombre, d=d, k=k, rho=rho, cp=cp)

def capas(c, elemento):
    eps = capa('EPS', c['eps']/1000, .04, 20, 1400)
    revoque = capa('mortero', .015, 1, 1800, 840)
    ceramico = capa('ladrillo', .12, .6, 1500, 840)
    losa = capa('hormigon', .12, 1.4, 2300, 900)
    yeso = capa('yeso', .012, .25, 800, 1090)
    panel = capa('tablero', .015, .14, 600, 1500)
    if elemento == 'piso':
        return [capa('aislantePiso', .052, .04, 20, 1400), capa('basePiso', .08, 1.4, 2300, 900)]
    if elemento == 'mueble':
        return [capa('madera', .020, .14, 600, 1500)]
    if elemento == 'muro':
        return [panel, capa('lana', .04, .04, 40, 900), yeso] if c['tipo']=='ligera' else [revoque, ceramico, revoque]
    if c['tipo']=='ligera':
        return [panel, eps, yeso]
    if c['tipo']=='ceramica':
        return [capa('teja', .02, .8, 1800, 840), revoque, eps, capa('tejuelon', .05, .6, 1500, 840)]
    return [revoque, losa, eps] if c['inverso'] else [revoque, eps, losa]

def zonas(c):
    casa = c['uso'] in ('mixto','parcial','casa24')
    for i in range(2 if casa else 1):
        modo = dict(mixto=['noche','dia'],parcial=['noche','libre'],casa24=['continuo']*2).get(c['uso'], [c['uso']])[i]
        L, W, Z = (5, 6, 2.7) if casa else (5, 4, 3)
        A = L*W
        luces = [A*4.5*int(18<=h<23 or h==6) for h in range(24)]
        personas = [2*(55 if h<7 or h>=22 else 75*int(h<9 or h>=18)) if not i else 2*75*int(12<=h<18) for h in range(24)]
        equipo = [(30 if not i else 90+400*int(h in (7,12,19))) for h in range(24)]
        control = c['control']
        if control:
            luces = personas = [0]*24
            equipo = [300 if control=='ganancia' else 0]*24
        mando = [int(modo=='continuo' or (modo=='noche' and (h>=21 or h<7)) or (modo=='dia' and 12<=h<20)) for h in range(24)]
        caras = []
        for nombre,Abruta,az,elem in [('N',L*Z,0,'muro'),('E',W*Z,90,'muro'),('S',L*Z,180,'muro'),('O',W*Z,270,'muro'),('T',A,0,'techo'),('P',A,0,'piso')]:
            if (casa and nombre==('E' if not i else 'O')) or (control and nombre!='E'):
                continue
            Av = 0 if control else Abruta*c['wwr'] if nombre==(c['cara'] if not i else 'S') else 0
            capas_solidas = [] if control else capas(c,elem)
            ri = dict(muro=.13,techo=.1,piso=.17)[elem]
            re = 0 if elem=='piso' else .04
            R = .83 if control else sum(x['d']/x['k'] for x in capas_solidas)
            caras.append(dict(id=nombre,area=Abruta-Av,ventana=Av,az=az,tipo=elem,ri=ri,re=re,R=R,
                         U=1/(R+ri+re),capas=capas_solidas,alpha=0 if control else c['alpha'] if elem=='techo' else .4,
                         emis=c['emis'] if elem=='techo' else .9))
        yield dict(id='Z'+str(i+1),L=L,W=W,Z=Z,A=A,V=A*Z,modo=modo,mando=mando,caras=caras,
                   muebles=[] if control else capas(c,'mueble'),luz=luces,persona=personas,equipo=equipo,
                   ren=0 if control else .65)

def matriz():
    lista=[]
    def add(id,grupo='desarrollo',par='',medida='',**kw):
        c=dict(id=id,grupo=grupo,par=par,medida=medida,uso='noche',tipo='losa',eps=50,alpha=.55,emis=.9,wwr=.20,
               g=.65,sombra=1,cara='N',clima='AS',lluvia=False,inverso=False,control='',limite=0,rad=[.30,.60,.30],
               frio=25,calor=18,copF=3.2,copC=3,ug=2.8,dias=365)
        c.update(kw)
        c['zonas']=list(zonas(c))
        lista.append(c)
    for nombre in ('caliente','frio','ganancia'):
        add('lab_'+nombre,'control',uso='continuo',control=nombre,clima='CT',dias=14,calor=25)
    add('lab_noche','control',clima='CT',dias=14)
    add('lab_aislado','control','lab_noche','aislamiento',clima='CT',dias=14,eps=100)
    add('lab_libre','control',clima='CT',dias=14,uso='libre')
    add('lab_24','control',clima='CT',dias=14,uso='continuo')
    add('patron')
    for medida,kw in [('aislamiento',dict(eps=100)),('color',dict(alpha=.25)),('emisividad',dict(emis=.35)),
                      ('area',dict(wwr=.35)),('factor',dict(g=.4)),('sombra',dict(sombra=.6)),
                      ('orientacion',dict(cara='O')),('orden',dict(inverso=True)),('lluvia',dict(lluvia=True)),
                      ('rad_baja',dict(rad=[.1,.4,.1])),('rad_alta',dict(rad=[.5,.8,.5]))]:
        add('p_'+medida,par='patron',medida=medida,**kw)
    add('oeste_g',par='p_orientacion',medida='factor',cara='O',g=.4)
    add('estacion_libre',uso='libre')
    add('capacidad',limite=1500)
    for id,clima,uso,tipo in [('D1','AS','mixto','losa'),('D2','AS','parcial','ligera'),('D3','AS','casa24','ceramica'),
                              ('R1','IT','parcial','ceramica'),('R2','IT','mixto','ligera'),
                              ('R3','BQ','casa24','losa'),('R4','BQ','mixto','ceramica')]:
        for cambio,datos in [('',{}),('_eps',dict(eps=100)),('_color',dict(alpha=.25))]:
            add(id+cambio,'reserva' if id[0]=='R' else 'vivienda',id if cambio else '',
                {'':'','_eps':'aislamiento','_color':'color'}[cambio],clima=clima,uso=uso,tipo=tipo,**datos)
    return lista

if __name__=='__main__':
    with (ROOT/'matriz.csv').open('w',encoding='utf-8',newline='') as f:
        rows=matriz()
        w=csv.DictWriter(f,fieldnames=[x for x in rows[0] if x!='zonas'],extrasaction='ignore',lineterminator='\n')
        w.writeheader()
        w.writerows(rows)
    print(len(rows),'escenarios')
