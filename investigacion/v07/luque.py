"""Contraste secundario del rectángulo de Luque. Geometría modificada solo en copias."""
from simular7 import *
def emitir(k,s):
    texto=(ROOT.parents[1]/'casos/vivienda-urbana-luque/energyplus'/(k+'.idf')).read_text(encoding='utf8')
    lineas=[]
    for obj in texto.split(';'):
        if not obj.strip():continue
        vals=[x.strip() for x in obj.split(',')]
        tipo=vals[0]
        if tipo in ('Material','Material:NoMass','Construction','InternalMass') and not (vals[1].startswith(('R Abertura','Abertura'))):continue
        if tipo=='RunPeriod':vals[-2:]=['No','No']
        if tipo=='Lights':vals[9:11]=['0.6','0']
        lineas.append(','.join(vals)+';')
    for j,x in enumerate(s['caras']):
        tipo=x['tipo']
        nombre='Muro '+x['id'] if tipo=='muro' else dict(techo='Techo',mueble='Muebles',piso='Suelo')[tipo]
        ids=[]
        for i,m in enumerate(x['capas']):
            mat='C'+str(j)+'L'+str(i)
            ids.append(mat)
            eps=x.get('emis',.9) if i==0 else .9
            alpha=x.get('alpha',.6) if i==0 else .6
            if 'r' in m:lineas.append(f'Material:NoMass,{mat},MediumRough,{m["r"]},{eps},{alpha},0.6;')
            else:lineas.append(f'Material,{mat},MediumRough,{m["d"]},{m["k"]},{m["rho"]},{m["cp"]},{eps},{alpha},0.6;')
        lineas.append('Construction,'+nombre+','+','.join(ids)+';')
        srf={'techo':'Cubierta','piso':'Piso'}.get(tipo,nombre)
        if tipo=='mueble':lineas.append('InternalMass,Muebles,Muebles,Casa,,45;')
        ext=',,,Outside,Value,20' if tipo in ('muro','techo') else ''
        lineas.append(f'SurfaceProperty:ConvectionCoefficients,{srf},Inside,Value,3{ext};')
    lineas.append('ZoneAirHeatBalanceAlgorithm,AnalyticalSolution,No,No;')
    return '\n'.join(lineas)+'\n'

if __name__=='__main__':
    js=json.loads(subprocess.check_output(['node','luque.cjs'],cwd=ROOT))
    out=ROOT/'luque'
    guardar(out/'rectangulo.json',json.dumps(js,indent=1,ensure_ascii=False)+'\n')
    rows=[];anuales={}
    for k in ['base','propuesta']:
        s=js[k]
        f=out/(k+'.idf')
        guardar(f,emitir(k,s))
        d=work/('luque-'+k)
        guardar(d/'in.idf',emitir(k,s))
        subprocess.run(['energyplus','-w','../meteo/AS.epw','-d','ep','in.idf'],cwd=d,stdout=subprocess.DEVNULL,check=True)
        err=(d/'ep/eplusout.err').read_text(errors='replace')
        guardar(out/(k+'.err'),err)
        with sqlite3.connect((d/'ep/eplusout.sql').resolve().as_uri()+'?mode=ro',uri=True) as cx:
            qs={key:[v*s['factor']/3600000 for (v,) in cx.execute('SELECT Value FROM ReportData JOIN ReportDataDictionary USING(ReportDataDictionaryIndex) WHERE Name=? ORDER BY TimeIndex',(variables[key],))] for key in ('frio','calor')}
        assert len(qs['frio'])==len(qs['calor'])==12
        final=0
        for j,r in enumerate(js['resultado']['nuevo'][k]['meses']):
            a,b=qs['frio'][j],qs['calor'][j]
            el=a/s['copF']+b/s['copC']
            rows.append([k,j+1,a,b,el,el+r['otros'],r['frio'],r['calor'],r['clima'],r['total']])
            final+=el+r['otros']
        anuales[k]=final
        print(k,final,js['resultado']['nuevo'][k]['anual']['total'])
    print('Ahorro EP',100*(1-anuales['propuesta']/anuales['base']))
    with (out/'contraste.csv').open('w',newline='') as ff:
        csv.writer(ff,lineterminator='\n').writerows([['escenario','mes','frio_EP','calor_EP','clima_EP','final_EP','frio_C2','calor_C2','clima_C2','final_C2'],*rows])
