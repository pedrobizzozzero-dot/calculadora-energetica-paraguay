"""Control suplementario de resolución, sin modificar la matriz previa."""
import simular7 as ep
from referencia import *
import subprocess,argparse
if __name__=='__main__':
    ep.version=subprocess.check_output(['energyplus','--version'],text=True).strip()
    ep.args=argparse.Namespace(leer=False)
    ep.modelo=lambda c:modelo(c).replace('Timestep,4;','Timestep,20;')
    lista=[]
    for c in casos():
        if c['id'].startswith('D2_'):
            c['id']=c['id'].replace('D2','CTF20')
            c['par']=c['par'].replace('D2','CTF20')
            c['grupo']='adicional'
            lista.append(ep.ejecutar(c))
    with (ROOT/'manifiesto-adicional.csv').open('w',newline='') as f:
        csv.writer(f,lineterminator='\n').writerows([['caso','version','epw','shaEPW','shaIDF','avisos','severos'],*lista])
