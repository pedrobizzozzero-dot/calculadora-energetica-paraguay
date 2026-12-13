from plan7 import *
from plan import capas,capa
from idf import variables
def zonas(c):
    casa = c['uso'] in ('mixto','parcial','casa24')
    for i in range(2 if casa else 1):
        modo = dict(mixto=['noche','dia'],parcial=['noche','libre'],casa24=['continuo']*2).get(c['uso'], [c['uso']])[i]
        L, W, Z = c['L'],c['W'],c['Z']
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
            if (casa and nombre==(('T' if not i else 'P') if c['apilada'] else ('E' if not i else 'O'))) or (control and nombre!='E'):
                continue
            Av = 0 if control else Abruta*c['wwr'] if nombre==(c['cara'] if not i else 'S') else 0
            capas_solidas = [] if control else capas(c,elem)
            if c['metal'] and elem=='techo':
                capas_solidas[0]=capa('acero',.0006,55,7800,460)
            ri = dict(muro=.13,techo=.1,piso=.17)[elem]
            re = 0 if elem=='piso' else .04
            R = .83 if control else sum(x['d']/x['k'] for x in capas_solidas)
            caras.append(dict(id=nombre,area=Abruta-Av,ventana=Av,az=(az+c['azimut'])%360,tipo=elem,ri=ri,re=re,R=R,
                         U=1/(R+ri+re),capas=capas_solidas,alpha=0 if control else c['alpha'] if elem=='techo' else .4,
                         emis=c['emis'] if elem=='techo' else .9))
        yield dict(id='Z'+str(i+1),frio=c['segunda'] if i else c['frio'],L=L,W=W,Z=Z,A=A,V=A*Z,modo=modo,mando=mando,caras=caras,
                   muebles=[] if control else capas(c,'mueble'),luz=luces,persona=personas,equipo=equipo,
                   ren=0 if control else .65)


def modelo(c):
    salida=[]
    def obj(tipo,*args):
        salida.append(','.join(map(str,[tipo,*args]))+';')
    def horario(id,val,tipo='Fraccion'):
        obj('Schedule:Compact',id,tipo,'Through: 12/31','For: AllDays',
            *(v for h,x in enumerate(val,1) for v in (f'Until: {h:02d}:00',x)))
    def paquete(id,capas,emis=.9,absortancia=.6):
        nombres=[]
        for i,m in enumerate(capas):
            nombres.append(id+str(i))
            obj('Material',nombres[-1],'MediumRough',m['d'],m['k'],m['rho'],m['cp'],
                emis if i==0 else .9,absortancia if i==0 else .6,.6)
        obj('Construction',id,*nombres)
    obj('Version','25.1')
    obj('Timestep',4)
    if c['condfd']:obj('HeatBalanceAlgorithm','ConductionFiniteDifference')
    obj('ZoneAirHeatBalanceAlgorithm','AnalyticalSolution','No','No')
    obj('SimulationControl','No','No','No','No','Yes')
    obj('Building',c['id'],0,'Suburbs',.001,.001,'FullExterior',150,20)
    obj('RunPeriod','Banco',1,1,'',12 if c['dias']==365 else 1,31 if c['dias']==365 else 14,'',
        'Sunday','No','No','No','Yes' if c['lluvia'] else 'No','No')
    obj('GlobalGeometryRules','UpperLeftCorner','Counterclockwise','World')
    obj('Site:GroundTemperature:BuildingSurface',*[23]*12)
    obj('Site:GroundReflectance',*[.2]*12)
    obj('ScheduleTypeLimits','Fraccion',0,1,'Continuous')
    obj('ScheduleTypeLimits','Modo',0,4,'Discrete')
    obj('ScheduleTypeLimits','Temp',-100,150,'Continuous','Temperature')
    obj('Schedule:Constant','Uno','Fraccion',1)
    obj('Schedule:Constant','Caliente','Temp',c['calor'])
    if c['contacto']:
        obj('Material:NoMass','Tabique','Smooth',.25,.9,.6,.6)
        obj('Construction','Comun','Tabique')
        if c['mezcla']:
            obj('ZoneCrossMixing','Mezcla','Z1','Uno','Flow/Zone',c['mezcla']/1000,'','','','Z2',0)
    elif c['control'] or len(c['zonas'])>1:
        obj('Material:NoMass','Aislado','Smooth',2,.001,.001,.001)
        obj('Construction','Adiabatico','Aislado')
    if c['control']:
        tb={'caliente':35,'frio':10,'ganancia':25}[c['control']]
        obj('SurfaceProperty:OtherSideCoefficients','Borde',25,tb,1,0,0,0,0,'','No',24,0)
        obj('Material:NoMass','Resistencia','Smooth',.83,.001,.001,.001)
        obj('Construction','Referencia','Resistencia')
    else:
        obj('WindowMaterial:SimpleGlazingSystem','Vidrio',c['ug'],round(c['g']*c['sombra'],6))
        obj('Construction','Ventana','Vidrio')
        muebles=c['zonas'][0]['muebles']
        paquete('Muebles',muebles)
        for x in c['zonas'][0]['caras']+([a for a in c['zonas'][1]['caras'] if a['id']=='T'] if c['apilada'] else []):
            if x['tipo'] in ('techo','muro','piso') and x['id'] in ('T','N','P'):
                paquete(x['tipo'],x['capas'],x['emis'],x['alpha'])
    for j,z in enumerate(c['zonas']):
        u=z['id']
        L,W,Z=z['L'],z['W'],z['Z']
        obj('Schedule:Constant','Fria'+u,'Temp',z['frio'])
        obj('Zone',u,0,0,0,0,1,1,Z,z['V'],z['A'])
        horario('On'+u,z['mando'])
        horario('Control'+u,[4 if z['modo']=='libre' else 4*k for k in z['mando']],'Modo')
        obj('ZoneControl:Thermostat','Term'+u,u,'Control'+u,'ThermostatSetpoint:DualSetpoint','Set'+u)
        obj('ThermostatSetpoint:DualSetpoint','Set'+u,'Caliente','Fria'+u)
        obj('ZoneHVAC:EquipmentConnections',u,'Equipo'+u,'Imp'+u,'','Aire'+u,'Ret'+u)
        obj('ZoneHVAC:EquipmentList','Equipo'+u,'SequentialLoad','ZoneHVAC:IdealLoadsAirSystem','Ideal'+u,1,1)
        cap=c['limite'] or ''
        lim='LimitCapacity' if cap else 'NoLimit'
        obj('ZoneHVAC:IdealLoadsAirSystem','Ideal'+u,'On'+u,'Imp'+u,'','',50,13,.015,.009,
            lim,'',cap,lim,'',cap,'','','None','','None')
        if not c['control']:
            obj('InternalMass','Int'+u,'Muebles',u,'',z['A'])
            obj('SurfaceProperty:ConvectionCoefficients','Int'+u,'Inside','Value',3)
            obj('ZoneInfiltration:DesignFlowRate','Inf'+u,u,'Uno','Flow/Zone',z['ren']*z['V']/3600,'','','',1,0,0,0,'Standard')
        for k,rad in zip(['persona','luz','equipo'],c['rad']):
            p=max(z[k])
            if p:
                horario(k+u,[w/p for w in z[k]])
                obj('ElectricEquipment','Perfil'+k+u,u,k+u,'EquipmentLevel',p,'','',0,0 if c['control'] else rad,0,'CargaSensible')
        caras={x['id']:x for x in z['caras']}
        def puntos(id,l,r,b,t):
            if id=='T': return [(0,W,Z),(0,0,Z),(L,0,Z),(L,W,Z)]
            if id=='P': return [(0,0,0),(0,W,0),(L,W,0),(L,0,0)]
            def xy(d):
                return {'N':(L-d,W),'E':(L,d),'S':(d,0),'O':(0,W-d)}[id]
            return [(*xy(d),h) for d,h in [(l,t),(l,b),(r,b),(r,t)]]
        def coords(pts):
            import math
            a=math.radians(c['azimut'])
            def rot(x,y,z0):
                X=x if c['apilada'] else x+j*L
                return (X*math.cos(a)+y*math.sin(a),y*math.cos(a)-X*math.sin(a),z0+(j*Z if c['apilada'] else 0))
            return [round(v,8) for pt in pts for v in rot(*pt)]
        for id in 'NESOTP':
            x=caras.get(id)
            peli=['Inside','Value',3]
            if not x and c['contacto']:
                opuesto={'T':'P','P':'T','E':'O','O':'E'}[id]
                con,borde,ref,sol,viento='Comun','Surface',opuesto+('Z1' if j else 'Z2'),'NoSun','NoWind'
            elif not x:
                con,borde,ref,sol,viento='Adiabatico','Adiabatic','','NoSun','NoWind'
            elif c['control']:
                con,borde,ref,sol,viento='Referencia','OtherSideCoefficients','Borde','NoSun','NoWind'
                peli[-1]=1/x['ri']
            elif id=='P':
                con,borde,ref,sol,viento='piso','Ground','','NoSun','NoWind'
            else:
                con,borde,ref,sol,viento=x['tipo'],'Outdoors','','SunExposed','WindExposed'
                peli+=['','','Outside','Value',20]
            largo=L if id in 'NS' else W
            tipo={'T':'Ceiling' if not x else 'Roof','P':'Floor'}.get(id,'Wall')
            obj('BuildingSurface:Detailed',id+u,tipo,con,u,'',borde,ref,sol,viento,'',4,*coords(puntos(id,0,largo,0,Z)))
            obj('SurfaceProperty:ConvectionCoefficients',id+u,*peli)
            if x and x['ventana']:
                ancho=x['ventana']/(Z*.6)
                pts=puntos(id,(largo-ancho)/2,(largo+ancho)/2,.2*Z,.8*Z)
                obj('FenestrationSurface:Detailed','Vidrio'+u,'Window','Ventana',id+u,'','','',1,4,*coords(pts))

        for k,(key,var) in columnas(c,z).items():
            obj('Output:Variable',key,var,'Hourly')
    obj('Output:SQLite','Simple')
    return '\n'.join(salida)+'\n'

def columnas(c,z):
    u=z['id']
    out={k:(('Ideal' if k in ['frio','calor'] else 'On' if k=='mando' else '')+u,variables[k]) for k in ['frio','calor','aire','consigna','consignaH','ganancia','mando']}
    if any(x['id']=='T' for x in z['caras']):
        for k,v in dict(Ts='Outside Face Temperature',Ti='Inside Face Temperature',ir='Outside Face Net Thermal Radiation Heat Gain Rate',
            conv='Outside Face Convection Heat Gain Rate',solar='Outside Face Solar Radiation Heat Gain Rate',
            q='Inside Face Conduction Heat Transfer Rate',alm='Heat Storage Rate').items():out[k]=('T'+u,'Surface '+v)
    if c['grupo']=='ventana':
        for k,v in dict(haz='Outside Face Incident Beam Solar Radiation Rate per Area',total='Outside Face Incident Solar Radiation Rate per Area',
            mu='Outside Face Beam Solar Incident Angle Cosine Value',trans='Window Transmitted Solar Radiation Rate',absorb='Window Total Glazing Layers Absorbed Solar Radiation Rate').items():
            out[k]=('Vidrio'+u,'Surface '+v)
        for k in 'NESOTP':
            out['sw'+k]=(k+u,'Surface Inside Face Solar Radiation Heat Gain Rate')
    return out
