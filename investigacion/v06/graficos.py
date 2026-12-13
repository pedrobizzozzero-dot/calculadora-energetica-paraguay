"""Gráficos reproducibles y visor local sin paquetes ni servicios externos."""
from comparar import ROOT, leer, MODELOS, guardar
from html import escape
from pathlib import Path
import csv, statistics as st, gzip, json, math

carpeta=ROOT/'graficos'
carpeta.mkdir(exist_ok=True)
def data(nombre):return leer(ROOT/'resultados'/(nombre+'.csv'))
periodos=data('periodos')+data('giro-periodos')
anual={(r['caso'],r['modelo']):r for r in periodos}
mensual={(r['caso'],r['modelo'],int(r['mes'])):r for r in data('mensual')+data('giro-mensual')}
sintesis={(r['serie'],r['modelo']):r for r in data('sintesis')}
pares={(r['caso'],r['modelo']):r for r in data('pares')+data('giro-pares')}
pal={'EP':'#19334c','R':'#b64d26','A':'#7653af','B':'#3378b2','C':'#007862'}
negro=pal['EP']
nombres={'EP':'EnergyPlus','R':'R · Un nodo','A':'A · Aire y masa','B':'B · Balance exterior','C':'C · Capas'}
meses='Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic'.split()
def num(a,n=1):return f'{float(a):.{n}f}'.replace('.',',').replace('-','−')
def ini(titulo):
    global v
    v=[f'<svg viewBox="0 0 800 390" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{escape(titulo)}" font-family="Arial, sans-serif"><title>{escape(titulo)}</title><rect width="800" height="390" fill="white"/>']
    txt(25,31,titulo,20,peso=700)
def txt(x,y,t,tam=15,color=negro,alinear='start',peso=400):
    v.append(f'<text x="{x}" y="{y}" font-size="{tam}" font-weight="{peso}" text-anchor="{alinear}" fill="{color}">{escape(str(t))}</text>')
def linea(x,y,X,Y,color='#d8e2e3',ancho=1,estilo=''):
    v.append(f'<line x1="{x}" y1="{y}" x2="{X}" y2="{Y}" stroke="{color}" stroke-width="{ancho}" {estilo}/>')
def barra(x,y,b,h,color):
    v.append(f'<rect x="{x}" y="{y}" width="{b}" height="{h}" fill="{color}" rx="2"/>')
def graba(nombre):
    s=''.join(v)+'</svg>'
    (carpeta/(nombre+'.svg')).write_text(s+'\n',encoding='utf-8',newline='\n')
    return s

def error():
    ini('Error medio absoluto en electricidad de climatización')
    txt(25,57,'Porcentaje respecto a EnergyPlus  ·  Menor es mejor',16)
    for x,t in [(207,'Desarrollo  ·  9 casos'),(505,'Reserva  ·  12 casos')]:
        txt(x,97,t,16,peso=700)
        for i in [0,20,40,60]:
            linea(x+i*3,117,x+i*3,334)
        linea(x+30,114,x+30,330,'#83947e',1.7,'stroke-dasharray="4,3"')
    for i,m in enumerate('RABC'):
        y=124+i*55
        txt(25,y+21,nombres[m],16,pal[m],peso=700)
        for x,g in [(207,'vivienda'),(505,'reserva')]:
            dato=float(sintesis[g,m]['MAE_elec_pct'])
            barra(x,y,3*dato,29,pal[m])
            txt(x+3*dato+9,y+20,num(dato,2)+' %',15,peso=700)
    linea(26,360,59,360,'#83947e',2,'stroke-dasharray="4,3"')
    txt(68,365,'Objetivo previo del 10 % para la media del grupo. Se muestran solo las viviendas.',15)
    return graba('01-electricidad')
def arranque():
    ini('Descarga nocturna de calor en el recinto de ensayo')
    txt(25,57,'Frío por hora de uso, en kWh térmicos  ·  Media de la segunda semana',16)
    with gzip.open(ROOT/'horarios/lab_noche.csv.gz','rt') as f:
        d=[r for r in csv.DictReader(f) if int(r['incluida'])]
    tabla=[]
    for i in range(10):
        h=(21+i)%24
        tabla.append(dict(hora_inicio=h,**{m:st.mean(float(r[m+'_frio']) for r in d if int(r['hora'])%24==h) for m in MODELOS}))
    guardar(ROOT/'resultados/perfil-nocturno.csv',tabla)
    y=lambda k:320-k*58
    x=lambda k:62+k*58
    barra(43,87,108,233,'#eef4ef')
    for k in range(5):
        linea(43,y(k),600,y(k))
        txt(32,y(k)+5,k,14,alinear='end')
    for k,r in enumerate(tabla):txt(x(k),343,str(r['hora_inicio']).zfill(2)+' h',14,alinear='middle')
    txt(626,101,'Primeras 2 h',16,peso=700)
    for j,m in enumerate(['EP','R','A','B','C']):
        for i,r in enumerate(tabla):
            if i:linea(x(i-1),y(tabla[i-1][m]),x(i),y(r[m]),pal[m],4 if m=='EP' else 2.8,'stroke-dasharray="6,4"' if m=='C' else '')
            v.append(f'<circle cx="{x(i)}" cy="{y(r[m])}" r="{4.7 if m=="EP" else 3}" fill="{pal[m]}"/>')
        linea(629,131+39*j,646,131+39*j,pal[m],4)
        txt(653,136+39*j,m,15,pal[m],peso=700)
        txt(773,136+39*j,num(anual['lab_noche',m]['arranque_pct'])+' %',16,pal[m],'end',700)
    txt(25,375,'Hora de inicio del intervalo. La banda indica las dos primeras horas tras el encendido.',15)
    return graba('02-arranque')
def cubierta():
    ini('Aislamiento de cubierta en la vivienda liviana D2')
    txt(25,57,'Cambio del frío mensual al pasar de 50 a 100 mm de EPS, en kWh térmicos',16)
    y=lambda k:200-k*12
    for k in [-10,-5,0,5]:
        linea(62,y(k),770,y(k),'#8da2a4' if not k else '#d8e2e3',1.5 if not k else 1)
        txt(45,y(k)+5,num(k,0),14,alinear='end')
    for i,m in enumerate(['EP','C']):
        xx=65+i*323
        barra(xx,82,13,13,pal[m])
        txt(xx+20,94,nombres[m]+'   '+num(pares['D2_eps',m]['delta_frio'],2)+' kWh/año',16,pal[m],peso=700)
    for j,mes in enumerate(meses,1):
        x=91+(j-1)*59
        for i,m in enumerate(['EP','C']):
            delta=float(mensual['D2_eps',m,j]['frio'])-float(mensual['D2',m,j]['frio'])
            barra(x-18+19*i,min(y(0),y(delta)),16,abs(12*delta),pal[m])
        txt(x,345,mes,14,alinear='middle')
    txt(25,375,'Bajo cero disminuye el frío. El modelo C subestima la reducción de los meses más cálidos.',15)
    return graba('03-aislamiento')
def ahorro():
    ini('Ahorro anual de electricidad en los casos reservados')
    txt(25,57,'Diferencia respecto del estado inicial de cada vivienda, en kWh eléctricos',16)
    for x,m in [(210,'EP'),(365,'C')]:
        barra(x,78,14,14,pal[m])
        txt(x+21,91,nombres[m],16,pal[m],peso=700)
    for k in range(0,161,40):
        linea(209+3*k,121,209+3*k,359)
        txt(209+3*k,114,k,13,alinear='middle')
    for i,f in enumerate(['R1','R2','R3','R4']):
        for j,(s,med) in enumerate([('_eps','aislamiento'),('_color','color claro')]):
            y=133+60*i+26*j
            txt(25,y+9,f+'  ·  '+med,15)
            for a,m in enumerate(['EP','C']):
                k=float(pares[f+s,m]['ahorro_kWh'])
                barra(209,y-5+9*a,3*k,7,pal[m])
            txt(768,y+8,num(pares[f+s,'C']['ahorro_kWh']),14,pal['C'],'end',700)
    txt(25,381,'R1 y R2 en Encarnación. R3 y R4 en Mariscal Estigarribia. Cifras a la derecha del modelo C.',14)
    return graba('04-ahorro')
def crear():
    contenido=(ROOT/'plantilla.html').read_text(encoding='utf8')
    for k,func in enumerate([error,arranque,cubierta,ahorro],1):
        contenido=contenido.replace('@@G'+str(k)+'@@',func())
    lista={}
    for r in periodos:
        id,m=r['caso'],r['modelo']
        if r['grupo']=='control':continue
        valores=lista.setdefault(id,{})
        valores[m]=[float(r[k]) if r[k] else None for k in ('frio','calor','electricidad','final','arranque_pct','error_elec_pct')]
        valores[m].append([float(mensual[id,m,mes]['frio']) for mes in range(1,13)])
    contenido=contenido.replace('@@DATOS@@',json.dumps(lista,separators=(',',':')))
    (ROOT/'informe.html').write_text(contenido,encoding='utf8',newline='\n')
if __name__=='__main__':crear()
