"""Medidores independientes. Nunca escribe en las campañas históricas."""
from pathlib import Path
from hashlib import sha256
import csv, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

D = Path(__file__).resolve().parent
W = D.parents[2]
OLD = W/'ep09a/campana'
V8 = D.parent/'v08'
OUT = W/'ep09a1'
RES = D/'resultados'
RES.mkdir(exist_ok=True)
EPW = next((W/'clima').rglob('*862180*2007-2021.epw'))
def sha(p):
    return sha256(p.read_bytes()).hexdigest()

hist = {}
for f in [*V8.glob('manifiesto-*.csv'),D.parent/'v09a/resultados/manifiesto.csv']:
    with f.open(encoding='utf8') as file:
        hist.update({x['caso']:x for x in csv.DictReader(file)})
repro = 'ASM ASM-A N35 R2i R2bi AS30 CASA CASA-V CASA-S TAB AIRE TODO-A'.split()
plan = dict.fromkeys(repro,'')
for pref,base in [('P','AIRE'),('C','TODO-A')]:
    for k in ('SUP','MIX','H3'):
        plan[pref+'-'+k] = base
plan['C-TAB']='TODO-A'
plan.update({'P-SUP3':'AIRE','C-SUP3':'TODO-A','PAQ-SUP':'AIRE-P','E-ASM':'ASM','E-ASM-A':'ASM-A'})
pares = [('EZ1','OZ2',13),('NZ1','SZ3',10.4),('NZ2','SZ4',10.4),('EZ3','OZ4',13)]
caras = [x for a,b,_ in pares for x in (a,b)]
techo = ['Surface Outside Face Temperature','Surface Inside Face Temperature',
         'Surface Outside Face Convection Heat Gain Rate','Surface Outside Face Solar Radiation Heat Gain Rate',
         'Surface Inside Face Conduction Heat Transfer Rate','Surface Heat Storage Rate',
         'Surface Outside Face Thermal Radiation to Sky Heat Transfer Rate']
vidrio = ['Surface Window Transmitted Beam Solar Radiation Rate',
          'Surface Window Transmitted Diffuse Solar Radiation Rate',
          'Surface Window Total Glazing Layers Absorbed Solar Radiation Rate',
          'Surface Outside Face Incident Beam Solar Radiation Rate per Area',
          'Surface Outside Face Incident Solar Radiation Rate per Area',
          'Surface Outside Face Beam Solar Incident Angle Cosine Value',
          'Surface Window System Solar Absorptance',
          'Surface Window Net Heat Transfer Rate',
          'Surface Inside Face Initial Transmitted Diffuse Transmitted Out Window Solar Radiation Rate',
          'Surface Window Shortwave from Zone Back Out Window Heat Transfer Rate',
          'Surface Window Inside Face Glazing Zone Convection Heat Gain Rate',
          'Surface Window Inside Face Glazing Net Infrared Heat Transfer Rate']
tabique = ['Surface Inside Face '+k for k in ['Conduction Heat Transfer Rate','Convection Heat Transfer Coefficient',
           'Temperature','Convection Heat Gain Rate','Net Surface Thermal Radiation Heat Gain Rate',
           'Internal Gains Radiation Heat Gain Rate']]
mezcla = ['Zone Mixing Sensible Heat Gain Energy','Zone Mixing Sensible Heat Loss Energy']
def preparar(id):
    if id=='AS30-instrumentacion':
        return ''.join(l for l in preparar('AS30').splitlines(True) if not any(v in l for v in vidrio[9:]))
    base=plan[id] or id
    f=V8/'entradas'/(base+'.idf') if base in ('N35','R2i','R2bi') else OLD/base/'in.idf'
    assert sha(f)==hist[base]['shaIDF'] and sha(EPW)==hist[base]['shaEPW']
    t=f.read_text(encoding='utf8')
    if plan[id]:
        if id.startswith('E-'):
            assert 'AnalyticalSolution' in t
            t=t.replace('AnalyticalSolution','EulerMethod')
        if id.endswith(('SUP','SUP3','TAB')):
            t,n=re.subn(r'ZoneCrossMixing,.*\n','',t)
            assert n==4
        if id.endswith(('SUP','SUP3','MIX')):
            t,n=re.subn(r',Surface,[NESO]Z\d,',',Adiabatic,,',t)
            assert n==8
        if id.endswith(('H3','SUP3')):
            assert t.count(str(1/.13))==8
            t=t.replace(str(1/.13),'3')
    def med(key,var,freq='Hourly'):
        return f'Output:Variable,{key},{var},{freq};\n'
    t+='\nOutput:VariableDictionary,Regular;\nOutput:Constructions,Constructions;\n'
    if base.startswith('ASM'):
        t+=''.join(med('TZ1',v) for v in (techo if id=='ASM' else techo[:-1]))
    elif base in ('AIRE','TODO-A','TAB','AIRE-P'):
        t+=''.join(med(k,v) for k in caras for v in tabique)
        if 'ZoneCrossMixing,' in t:
            t+=''.join(med('*',v) for v in mezcla)
    else:
        t+='Output:Diagnostics,DisplayAdvancedReportVariables;\n'
        t+=''.join(med(k,v,'Timestep') for k in re.findall(r'FenestrationSurface:Detailed,(\w+),',t) for v in vidrio)
        if 'Surface Inside Face Solar Radiation Heat Gain Rate,Hourly' not in t:
            t+=med('*','Surface Inside Face Solar Radiation Heat Gain Rate')
        elif base=='N35':
            t+=med('IntZ1','Surface Inside Face Solar Radiation Heat Gain Rate')
    return t

def run(id):
    d=OUT/id
    d.mkdir(exist_ok=True,parents=True)
    t=preparar(id)
    p=d/'in.idf'
    if (d/'eplusout.end').exists() and p.read_text(encoding='utf8')==t and 'Successfully' in (d/'eplusout.end').read_text():
        return
    p.write_text(t,encoding='utf8',newline='\n')
    with (d/'log.txt').open('w') as log:
        subprocess.run(['energyplus','-w',str(EPW),'in.idf'],cwd=d,stdout=log,stderr=subprocess.STDOUT,check=True)
    print(id,(d/'eplusout.end').read_text().strip(),flush=True)
if __name__=='__main__':
    assert '25.1.0-68a4a7c774' in subprocess.check_output(['energyplus','--version'],text=True)
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(run,sys.argv[1:] or [*plan,'AS30-instrumentacion']))
