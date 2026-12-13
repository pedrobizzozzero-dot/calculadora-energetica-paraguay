"""Recursos locales. Se reutiliza exactamente la preparación de las zonas V0.5."""
from plan7 import *
from simular import sha
repo=ROOT.parents[1]
clima=repo.parent/'ep07/meteo'
def escribir(nombre,s):
    (ROOT/nombre).write_text(s.strip()+'\n',encoding='utf8',newline='\n')
datos={}
for k in ['AS','IT','BQ']:
    met=json.loads((clima/(k+'.json')).read_text())
    datos[sha(clima/(k+'.epw'))]=[h[4] for h in met['horas']]
escribir('cielo.js','globalThis.IR07='+json.dumps(datos,separators=(',',':'))+';')
src=(repo/'src/multizona.js').read_text(encoding='utf8')
pre=src[src.index('  function preparar'):src.index('  function simular')]
pre=pre.replace(',estadistica:estadistica()','')
assert pre.count('ganancias:luz+')==1
pre=pre.replace('ganancias:luz+','rad:.6*luz+.3*(interno+ocupantes+fan),ganancias:luz+')
escribir('preparar.js','// Generado por recursos.py desde src/multizona.js. No editar.\nglobalThis.preparar07=(()=>{\n  const suma=(a,f)=>a.reduce((s,x)=>s+f(x),0);\n'+pre+'return preparar;})();')
