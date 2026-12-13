"""Estudio posterior. No participa en los criterios ni en la reserva."""
import argparse, subprocess, json
from pathlib import Path
from plan import ROOT, matriz, zonas
from comparar import guardar, leer, agrupar, par, comparar, MODELOS
import simular as ep

def diagnostico():
    p=argparse.ArgumentParser()
    p.add_argument('--work',type=Path,default=ROOT.parents[2]/'ep06')
    args=p.parse_args()
    work=args.work.resolve()
    out=ROOT/'resultados'
    # Se utiliza el mismo generador IDF y el mismo programa previamente congelado.
    ep.work=work
    ep.args=argparse.Namespace(leer=False)
    ep.version=subprocess.check_output(['energyplus','--version'],text=True).strip()
    assert '25.1.0' in ep.version
    c=next(x for x in matriz() if x['id']=='p_orientacion')
    c.update(id='oeste_3m2',wwr=.25,grupo='diagnostico',medida='giro_area_fija')
    c['zonas']=list(zonas(c))
    assert sum(x['ventana'] for x in c['zonas'][0]['caras'])==3
    guardar(ROOT/'manifiesto-diagnostico.csv',[ep.ejecutar(c)])
    subprocess.run(['node','ejecutar.cjs',str(work),'diagnostico'],cwd=ROOT,check=True)
    r=agrupar(c,work,work/'horarios')
    original={tuple(k):v for k,v in json.loads((work/'patron/agregados.json').read_text())}
    tabla=[];pares=[]
    ref=r['EP','Total',0]
    for m in MODELOS:
        x=r[m,'Total',0]
        tabla.append(x|comparar(c,x,ref,r))
        pares.append(par(c,m,x,original[m,'Total',0],ref,original['EP','Total',0]))
    guardar(out/'giro-periodos.csv',tabla)
    guardar(out/'giro-pares.csv',pares)
    guardar(out/'giro-mensual.csv',[v for (m,u,i),v in r.items() if i and u=='Total'])
    guardar(out/'giro-numerico.csv',leer(work/'numerico-diagnostico.csv'))
    subprocess.run(['node','refinar.cjs',str(work)],cwd=ROOT,check=True)

if __name__=='__main__':diagnostico()
