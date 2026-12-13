"""Emisión de IDF autocontenidos para EnergyPlus 25.1."""
from plan import matriz, ROOT
from pathlib import Path

variables = {
    'frio':'Zone Ideal Loads Zone Sensible Cooling Energy',
    'calor':'Zone Ideal Loads Zone Sensible Heating Energy',
    'aire':'Zone Mean Air Temperature',
    'exterior':'Site Outdoor Air Drybulb Temperature',
    'bulbo':'Site Outdoor Air Wetbulb Temperature',
    'lluvia':'Site Rain Status',
    'cielo':'Site Sky Temperature',
    'ir':'Surface Outside Face Net Thermal Radiation Heat Gain Rate',
    'Ts':'Surface Outside Face Temperature',
    'hc':'Surface Outside Face Convection Heat Transfer Coefficient',
    'ganancia':'Zone Electric Equipment Total Heating Rate',
    'mando':'Schedule Value',
    'consigna':'Zone Thermostat Cooling Setpoint Temperature',
    'consignaH':'Zone Thermostat Heating Setpoint Temperature',
}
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
    obj('Schedule:Constant','Fria','Temp',c['frio'])
    obj('Schedule:Constant','Caliente','Temp',c['calor'])
    if c['control'] or len(c['zonas'])>1:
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
        for x in c['zonas'][0]['caras']:
            if x['tipo'] in ('techo','muro','piso') and x['id'] in ('T','N','P'):
                paquete(x['tipo'],x['capas'],x['emis'],x['alpha'])
    for j,z in enumerate(c['zonas']):
        u=z['id']
        L,W,Z=z['L'],z['W'],z['Z']
        obj('Zone',u,0,0,0,0,1,1,Z,z['V'],z['A'])
        horario('On'+u,z['mando'])
        horario('Control'+u,[4 if z['modo']=='libre' else 4*k for k in z['mando']],'Modo')
        obj('ZoneControl:Thermostat','Term'+u,u,'Control'+u,'ThermostatSetpoint:DualSetpoint','Set'+u)
        obj('ThermostatSetpoint:DualSetpoint','Set'+u,'Caliente','Fria')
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
            return [round(v,8) for x,y,z0 in pts for v in (x+j*L,y,z0)]
        for id in 'NESOTP':
            x=caras.get(id)
            peli=['Inside','Value',3]
            if not x:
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
            tipo={'T':'Roof','P':'Floor'}.get(id,'Wall')
            obj('BuildingSurface:Detailed',id+u,tipo,con,u,'',borde,ref,sol,viento,'',4,*coords(puntos(id,0,largo,0,Z)))
            obj('SurfaceProperty:ConvectionCoefficients',id+u,*peli)
            if x and x['ventana']:
                ancho=x['ventana']/(Z*.6)
                pts=puntos(id,(largo-ancho)/2,(largo+ancho)/2,.2*Z,.8*Z)
                obj('FenestrationSurface:Detailed','Vidrio'+u,'Window','Ventana',id+u,'','','',1,4,*coords(pts))
        for k in ['frio','calor','aire','consigna','consignaH','ganancia','mando','Ts','hc','ir']:
            if c['control'] and k in ['Ts','hc','ir']: continue
            key=('Ideal' if k in ['frio','calor'] else 'On' if k=='mando' else 'T' if k in ['Ts','hc','ir'] else '')+u
            obj('Output:Variable',key,variables[k],'Hourly')
    for k in ['exterior','bulbo','lluvia','cielo']:
        obj('Output:Variable','*',variables[k],'Hourly')
    obj('Output:SQLite','Simple')
    return '\n'.join(salida)+'\n'
