"""Ensayo anual de sensibilidad. python scripts/particiones.py clima.epw carpeta_nueva"""
import csv, sqlite3, subprocess, sys, shutil, hashlib
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from itertools import product
from banco_energyplus import generar, VARIABLE

def modelo(plantilla, uso, modo, mejora):
    objetos=[]
    def add(*v):
        objetos.append(','.join(map(str,v))+';')
    for mat,d,k in [('Ladrillo',.12,.72),('Mitad',.06,.72),('EPS',.05,.04)]:
        add('Material',mat,'MediumRough',d,k,20 if mat=='EPS' else 1600,840,.9,.6,.6)
        add('Construction','C'+mat,mat)
    add('Construction','Techo',*(['EPS','Ladrillo'] if mejora else ['Ladrillo']))
    add('WindowMaterial:SimpleGlazingSystem','Simple',5.7,.65)
    add('Construction','Vidrio','Simple')
    add('Site:GroundTemperature:BuildingSurface',*([23]*12))
    for i,z in enumerate('AB'):
        x=i*4+1
        add('FenestrationSurface:Detailed','Vent'+z,'Window','Vidrio',z+'S','','','',1,4,
            x,0,2,x,0,1,x+2,0,1,x+2,0,2)
        add('ZoneInfiltration:DesignFlowRate','Inf'+z,z,'Siempre','AirChanges/Hour','','','',.5,1,0,0,0)
        if z=='B' and uso=='parcial':
            add('Schedule:Constant',z+'On','Fraccion',0)
        else:
            tramos=['Until: 07:00',1,'Until: 22:00',0,'Until: 24:00',1] if z=='A' else ['Until: 12:00',0,'Until: 20:00',1,'Until: 24:00',0]
            add('Schedule:Compact',z+'On','Fraccion','Through: 12/31','For: AllDays',*tramos)
    if modo=='aire':
        add('ZoneCrossMixing','Mezcla','A','Siempre','Flow/Zone',.03,'','','','B',0)
    for obj in plantilla.split(';'):
        v=[f.strip() for f in obj.split(',')]
        t=v[0]
        if not t or t in ('SurfaceProperty:ConvectionCoefficients','Material:NoMass','Construction'): continue
        if t=='RunPeriod': v[1],v[5]='Anual',12
        if t=='Schedule:Constant' and v[1].startswith('Consigna'): v[3]=24 if v[1].endswith('A') else 25
        if t=='ZoneHVAC:IdealLoadsAirSystem': v[2]=v[1][-1]+'On'
        if t=='ElectricEquipment': v[5]=100
        if t=='BuildingSurface:Detailed':
            v[3]='Techo' if v[2]=='Roof' else 'CLadrillo'
            if v[7]:
                if modo in ('mitad','ligera'):
                    v[6:8]=['Adiabatic','']
                    v[3]='CMitad' if modo=='mitad' else 'SinMasa'
            elif v[2]=='Floor': v[6]='Ground'
            else: v[6],v[8],v[9]='Outdoors','SunExposed','WindExposed'
        add(*v)
    if modo=='ligera':
        add('Material:NoMass','R','MediumRough',.06/.72,.9,.6,.6)
        add('Construction','SinMasa','R')
    return '\n'.join(objetos)

def correr(caso):
    uso,modo,mejora=caso
    d=raiz/f'{uso}-{modo}-{mejora}'
    d.mkdir()
    idf=d/'casa.idf'
    idf.write_text(modelo(plantilla,*caso),encoding='ascii')
    with (d/'log.txt').open('w') as log:
        subprocess.run(['energyplus','-w',epw,'-d',d,idf],stdout=log,stderr=subprocess.STDOUT,check=True)
    with sqlite3.connect(d/'eplusout.sql') as db:
        datos=db.execute('SELECT KeyValue,count(*),sum(Value)/3600000 FROM ReportData JOIN ReportDataDictionary USING(ReportDataDictionaryIndex) WHERE Name=? GROUP BY KeyValue ORDER BY KeyValue',(VARIABLE,)).fetchall()
    assert len(datos)==2 and all(n==12 for _,n,_ in datos),datos
    a,b=[v for _,_,v in datos]
    assert a>0 and (b==0 if uso=='parcial' else b>0)
    return a/3+b/3.2

if __name__=='__main__':
    epw,raiz=map(Path,sys.argv[1:])
    assert not epw.is_absolute() and not raiz.is_absolute()
    assert hashlib.sha256(epw.read_bytes()).hexdigest()=='73be086ea6ac602a31489c232023e847e60fbbaF651c4242e4e245972c92347d'.lower()
    raiz.mkdir()
    generar(raiz/'plantilla.idf')
    plantilla=(raiz/'plantilla.idf').read_text().split('\n',1)[1]
    usos=['parcial','alterno']
    modos=['acoplado','mitad','ligera','aire']
    casos=list(product(usos,modos,[0,1]))
    with ThreadPoolExecutor(4) as pool:
        datos=dict(zip(casos,pool.map(correr,casos)))
    with (raiz/'comparacion.csv').open('w',newline='') as f:
        w=csv.writer(f)
        w.writerow(['uso','pared','base_kWh','EPS_kWh','ahorro_pct','delta_base_pct','delta_EPS_pct','delta_ahorro_pp','total_base_kWh','total_EPS_kWh','ahorro_total_pct','delta_ahorro_total_pp'])
        for uso in usos:
            for modo in modos:
                a,b=[datos[uso,modo,i] for i in (0,1)]
                if modo=='acoplado': x,y=a,b
                f=2*.1*8760  # ElectricEquipment de 100 W por recinto durante todo el año
                ahorro=100*(a-b)/(a+f)
                w.writerow([uso,modo]+[round(v,4) for v in [a,b,100*(1-b/a),100*(a/x-1),100*(b/y-1),100*(y/x-b/a),a+f,b+f,ahorro,ahorro-100*(x-y)/(x+f)]])

