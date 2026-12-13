"""Diseño prospectivo. No contiene el solucionador."""
from pathlib import Path
import csv,json,sys,copy
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent/'v06'))
import plan as antiguo

def casos():
    p={x['id']:x for x in antiguo.matriz()}
    casos=[]
    def agregar(id,modelo='patron',grupo='ventana',par='',medida='',**kw):
        c=dict(id=id,grupo=grupo,origen=modelo,par=par,medida=medida,L=5,W=4,Z=3,
               azimut=0,contacto=False,mezcla=0,apilada=False,segunda=25,metal=False,condfd=False)
        c.update(kw)
        casos.append(c)
    for az in (0,45,90,135,180,225,270,315):
        agregar('V'+str(az),azimut=az,par='V0' if az else '',medida='giro' if az else '')
    for id,ch in [('area',dict(wwr=.3)),('factor',dict(g=.4)),('sombra',dict(sombra=.55))]:
        agregar('V'+id,azimut=270,par='V270',medida=id,**ch)
    for watts in (750,1500,2250):
        agregar('P'+str(watts),grupo='servicio',limite=watts)
    for id,tipo,kw in [('D2','ligera',{}),('FD','ligera',dict(condfd=True)),('ML','ligera',dict(metal=True)),('LH','losa',{}),('LI','losa',dict(inverso=True))]:
        for n in [50,100]:
            agregar(id+'_'+str(n),'D2','techo',id+'_50' if n==100 else '','aislamiento' if n==100 else '',L=5,W=6,Z=2.7,tipo=tipo,eps=n,**kw)
    for id,uso in [('AP','parcial'),('AM','mixto')]:
        for k,ct,aire in [('S',False,0),('T',True,0),('M',True,25)]:
            for n in [50,100]:
                agregar(id+k+str(n),'D1','particion',id+k+'50' if n==100 else '','aislamiento' if n==100 else '',
                        uso=uso,L=6,W=6,Z=2.8,segunda=26,contacto=ct,mezcla=aire,eps=n)
    # Reserva nueva. El lado mayor de cada zona puede variar con la familia.
    for id,clima,L,W,uso,tipo,wwr,kw in [
        ('H1','AS',4,6,'parcial','ceramica',.14,{}),
        ('H2','IT',7,7,'mixto','losa',.32,dict(apilada=True,contacto=True,segunda=26)),
        ('H3','BQ',6,8,'casa24','ligera',.22,dict(metal=True)),
        ('H4','AS',6,7,'mixto','losa',.27,dict(inverso=True,contacto=True,mezcla=18,segunda=24)),
        ('H5','IT',5,7,'parcial','ligera',.36,dict(metal=True,contacto=True)),
        ('H6','BQ',8,7,'mixto','ceramica',.18,dict(azimut=45))]:
        for suf,m,d in [('', '',{}),('a','aislamiento',dict(eps=100)),('b','color',dict(alpha=.25))]:
            agregar(id+suf,'D1','reserva',id if suf else '',m,L=L,W=W,Z=2.8,clima=clima,uso=uso,tipo=tipo,wwr=wwr,**kw,**d)
    return [{**{k:v for k,v in p[s['origen']].items() if k!='zonas'},**s} for s in casos]
if __name__=='__main__':
    with (ROOT/'matriz.csv').open('w',newline='',encoding='utf8') as f:
        w=csv.DictWriter(f,fieldnames=list(casos()[0]),lineterminator='\n')
        w.writeheader()
        w.writerows(casos())
    print(len(casos()))
