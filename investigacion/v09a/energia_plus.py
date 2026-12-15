"""Emisor IDF y lectura de series. La planta IDF tiene geometría propia."""
import math
import sqlite3
from casos import P, RAD, Z

def geometria(patron):
    planta = [(0,0,6,4)] if patron=='recinto' else [(0,0,4,5),(4,0,8,5),(0,5,4,10),(4,5,8,10)]
    for x,y,X,Y in planta:
        esquinas = [(x,y),(X,y),(X,Y),(x,Y)]
        caras = {}
        for i,direccion in enumerate('SENO'):
            a,b = esquinas[i],esquinas[(i+1)%4]
            caras[direccion] = [(*a,Z),(*a,0),(*b,0),(*b,Z)]
        caras['T'] = [(x,Y,Z),(x,y,Z),(X,y,Z),(X,Y,Z)]
        caras['P'] = [(x,y,0),(x,Y,0),(X,Y,0),(X,y,0)]
        yield caras

def area(pts):
    a,b,c,d = pts
    return math.dist(a,b)*math.dist(b,c)

def hueco(pts,wwr):
    a,b,c,d = pts
    m = (1-wwr/.6)/2
    interp = lambda p,q,t: tuple(v+t*(w-v) for v,w in zip(p,q))
    izq,der = interp(b,c,m),interp(c,b,m)
    return [(izq[0],izq[1],.8*Z),(izq[0],izq[1],.2*Z),
            (der[0],der[1],.2*Z),(der[0],der[1],.8*Z)]

def modelo(c):
    filas = []
    absint = P['hipotesisBanco']['absortanciaInterior']
    def obj(tipo,*args):
        filas.append(','.join(map(str,(tipo,*args)))+';')
    def horario(id, val, tipo='Fraccion'):
        obj('Schedule:Compact',id,tipo,'Through: 12/31','For: AllDays',
            *(v for h,x in enumerate(val,1) for v in (f'Until: {h:02d}:00',x)))
    def paquete(id,capas,emis=.9,alpha=.6):
        names = [f'{id}{i}' for i in range(len(capas))]
        for i,(name,x) in enumerate(zip(names,capas)):
            obj('Material',name,'MediumRough',x['d'],x['k'],x['rho'],x['cp'],
                emis if i==0 else .9,alpha if i==0 and len(capas)>1 else absint,absint)
        obj('Construction',id,*names)
    obj('Version','25.1')
    obj('Timestep',4)
    obj('ZoneAirHeatBalanceAlgorithm','AnalyticalSolution','No','No')
    obj('SimulationControl','No','No','No','No','Yes')
    obj('Building',c['id'],0,'Suburbs',.001,.001,'FullInteriorAndExterior',150,20)
    obj('RunPeriod','Banco',1,1,'',12,31,'','Sunday','No','No','No','No','No')
    obj('GlobalGeometryRules','UpperLeftCorner','Counterclockwise','World')
    obj('Site:GroundTemperature:BuildingSurface',*[23]*12)
    obj('Site:GroundReflectance',*[.2]*12)
    obj('ScheduleTypeLimits','Fraccion',0,1,'Continuous')
    obj('ScheduleTypeLimits','Modo',0,4,'Discrete')
    obj('ScheduleTypeLimits','Temp',-100,150,'Continuous','Temperature')
    obj('Schedule:Constant','Uno','Fraccion',1)
    obj('Schedule:Constant','Caliente','Temp',20)
    obj('Schedule:Constant','Fria','Temp',24)
    obj('Material:NoMass','Tabique','Smooth',P['hipotesisBanco']['rTabique'],.9,absint,absint)
    obj('Construction','Comun','Tabique')
    obj('Material:NoMass','Aislado','Smooth',2,.001,absint,absint)
    obj('Construction','Adiabatico','Aislado')
    obj('WindowMaterial:SimpleGlazingSystem','Vidrio',c['u'],c['g'])
    obj('Construction','Ventana','Vidrio')
    paquete('muro',c['muro'],alpha=P['acabados']['muro'])
    paquete('piso',c['piso'])
    paquete('techo',c['techo'],alpha=c['alpha'])
    if len(c['techo'])==1:
        filas[-2] = filas[-2].replace(f',{absint},{absint};', f',{c["alpha"]},{absint};')
    paquete('Mueble',[dict(zip(('d','k','rho','cp'),P['capas']['mueble']))])
    planos = list(geometria(c['patron']))
    uniones = {}
    for i,plano in enumerate(planos):
        for lado,pts in plano.items():
            if lado in 'TP': continue
            for j in range(i+1,len(planos)):
                for otra,pol in planos[j].items():
                    if set(pts)==set(pol):
                        uniones[i,lado] = j,otra
                        uniones[j,otra] = i,lado
                        if c['contactos']=='mezcla':
                            obj('ZoneCrossMixing',f'Mezcla{i}{j}',f'Z{i+1}','Uno','Flow/Zone',
                                 P['hipotesisBanco']['aireContactoLs']/1000,'','','',f'Z{j+1}',0)
    for i,(plano,z) in enumerate(zip(planos,c['zonas'])):
        u=z['id']
        obj('Zone',u,0,0,0,0,1,1,Z,area(plano['P'])*Z,area(plano['P']))
        horario('On'+u,z['mando'])
        if any(z['mando']):
            horario('Control'+u,[4*x for x in z['mando']],'Modo')
            obj('ZoneControl:Thermostat','Term'+u,u,'Control'+u,'ThermostatSetpoint:DualSetpoint','Set'+u)
            obj('ThermostatSetpoint:DualSetpoint','Set'+u,'Caliente','Fria')
        obj('ZoneHVAC:EquipmentConnections',u,'Equipo'+u,'Imp'+u,'','Aire'+u,'Ret'+u)
        obj('ZoneHVAC:EquipmentList','Equipo'+u,'SequentialLoad','ZoneHVAC:IdealLoadsAirSystem','Ideal'+u,1,1)
        obj('ZoneHVAC:IdealLoadsAirSystem','Ideal'+u,'On'+u,'Imp'+u,'','',50,13,.015,.009,
            'NoLimit','','','NoLimit','','','','','ConstantSensibleHeatRatio',1,'None')
        obj('InternalMass','Int'+u,'Mueble',u,'',area(plano['P']))
        obj('SurfaceProperty:ConvectionCoefficients','Int'+u,'Inside','Value',3)
        obj('ZoneInfiltration:DesignFlowRate','Inf'+u,u,'Uno','Flow/Zone',.65*z['V']/3600,'','','',1,0,0,0,'Standard')
        for k,rad in zip(('persona','luz','equipo'),RAD):
            potencia = max(z[k])
            if potencia:
                horario(k+u,[v/potencia for v in z[k]])
                obj('ElectricEquipment','Perfil'+k+u,u,k+u,'EquipmentLevel',potencia,'','',0,rad,0,'Sensible')
        conHueco = ('O',) if len(planos)==1 else ('O','E','N','E')
        for lado,pts in plano.items():
            nombre = lado+u
            uso,tipo = {'T':('Roof','techo'),'P':('Floor','piso')}.get(lado,('Wall','muro'))
            borde,ref,sol,viento = ('Ground','','NoSun','NoWind') if lado=='P' else ('Outdoors','','SunExposed','WindExposed')
            contacto = uniones.get((i,lado))
            if contacto:
                j,otra=contacto
                if c['contactos']=='no':
                    tipo,borde,ref='Adiabatico','Adiabatic',''
                else:
                    tipo,borde,ref='Comun','Surface',otra+f'Z{j+1}'
                sol,viento='NoSun','NoWind'
            obj('BuildingSurface:Detailed',nombre,uso,tipo,u,'',borde,ref,sol,viento,'',len(pts),*(v for pt in pts for v in pt))
            peli = ['Inside','Value',1/.13 if contacto and c['contactos']!='no' else 3]
            if borde=='Outdoors':
                peli += ['','','Outside','Value',20]
            obj('SurfaceProperty:ConvectionCoefficients',nombre,*peli)
            if not contacto and lado==conHueco[i]:
                w=hueco(pts,c['wwr'])
                obj('FenestrationSurface:Detailed','Vidrio'+u,'Window','Ventana',nombre,'','','',1,4,*(round(v,9) for pt in w for v in pt))
    for key,var in VARIABLES.values():
        obj('Output:Variable','*',var,'Hourly')
    obj('Output:SQLite','Simple')
    return '\n'.join(filas)+'\n'

VARIABLES = {
 'aire': ('','Zone Mean Air Temperature'),
 'frio': ('Ideal','Zone Ideal Loads Zone Sensible Cooling Energy'),
 'calor': ('Ideal','Zone Ideal Loads Zone Sensible Heating Energy'),
 'mando': ('On','Schedule Value'),
 'fria': ('','Zone Thermostat Cooling Setpoint Temperature'),
 'caliente': ('','Zone Thermostat Heating Setpoint Temperature'),
 'trans': ('Vidrio','Surface Window Transmitted Solar Radiation Energy'),
 'ir': ('T','Surface Outside Face Net Thermal Radiation Heat Gain Rate'),
 'sw': ('','Surface Inside Face Solar Radiation Heat Gain Rate')
}

def leer(ruta, zonas):
    with sqlite3.connect(ruta.resolve().as_uri()+'?mode=ro',uri=True) as db:
        cols={(name.upper(),var):ix for ix,name,var in db.execute('SELECT ReportDataDictionaryIndex,KeyValue,Name FROM ReportDataDictionary WHERE ReportingFrequency="Hourly"')}
        ids = {}
        for z in zonas:
            u=z['id']
            for campo,(pref,var) in VARIABLES.items():
                if not any(z['mando']) and campo in ('fria','caliente'):
                    continue
                llaves = [f'{f}{u}' for f in 'NESOTP' if f in [x['id'] for x in z['caras']]]+['INT'+u] if campo=='sw' else [pref+u]
                for key in llaves:
                    ids[cols[key.upper(),var]] = (u,campo)
        tiempos = {ix:i for i,(ix,) in enumerate(db.execute('SELECT TimeIndex FROM Time WHERE IntervalType=1 AND COALESCE(WarmupFlag,0)=0 ORDER BY TimeIndex'))}
        assert len(tiempos)==8760
        out={z['id']:[dict.fromkeys(VARIABLES,0.) for i in tiempos] for z in zonas}
        campos={i:0 for i in ids}
        for ix,t,v in db.execute('SELECT ReportDataDictionaryIndex,TimeIndex,Value FROM ReportData'):
            if ix in ids and t in tiempos:
                u,k=ids[ix]
                out[u][tiempos[t]][k] += v/3600000 if k in ('frio','calor','trans') else v/1000 if k in ('ir','sw') else v
                campos[ix]+=1
        assert set(campos.values())=={8760}
    for z in zonas:
        for h,x in enumerate(out[z['id']]):
            assert x['mando']==z['mando'][h%24]
            if x['mando']:
                assert abs(x['fria']-24)<.001 and abs(x['caliente']-20)<.001
            else:
                assert x['frio']+x['calor']<1e-6
    return out

