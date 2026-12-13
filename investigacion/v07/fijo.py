"""Ensayo posterior. Se cambia exclusivamente la posición del hueco, sin rotar la planta."""
from simular7 import *
from evaluar import evaluar,guardar as csvout,leer,out
def fijo():
    c=next(x for x in casos() if x['id']=='V0')
    c.update(id='OesteFijo',cara='O',wwr=.25,par='V0',medida='hueco_oeste')
    c['zonas']=list(zonas(c))
    assert sum(x['ventana'] for x in c['zonas'][0]['caras'])==3
    folder=ROOT/'fijo';d=work/c['id']
    guardar(folder/'oeste.json',json.dumps(c,ensure_ascii=False,indent=1)+'\n')
    guardar(folder/'oeste.idf',modelo(c))
    guardar(d/'in.idf',modelo(c))
    subprocess.run(['energyplus','-w','../meteo/AS.epw','-d','ep','in.idf'],cwd=d,check=True,stdout=subprocess.DEVNULL)
    err=(d/'ep/eplusout.err').read_text(errors='replace')
    assert '0 Severe Errors' in err
    guardar(folder/'oeste.err',err)
    datos(d,c)
    subprocess.run(['node','ejecutar.cjs','fijo'],cwd=ROOT,check=True)
    resumen=[];meses=[];diagnostico=[]
    for m in ['EP','C0','C1','C2']:
        r,a,z,b=evaluar(c,m)
        inicial=next(x for x in leer(out/'diagnostico-periodos.csv') if x['modelo']==m and x['caso']=='V0')
        r.update(delta_frio=r['frio']-float(inicial['frio']),delta_final=r['final']-float(inicial['final']))
        print(m,r['delta_frio'],r['delta_final'])
        resumen.append(r);meses+=a;diagnostico+=b
    for k,lista in [('periodos',resumen),('mensual',meses),('flujos',diagnostico)]:csvout(folder/(k+'.csv'),lista)
if __name__=='__main__':fijo()
