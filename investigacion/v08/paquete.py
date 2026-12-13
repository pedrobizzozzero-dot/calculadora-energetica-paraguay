"""Exporta una selección trazable de archivos guardados en Git y series de trabajo."""
from pathlib import Path
import subprocess,sys,csv,json,hashlib,zipfile,os
d=Path(__file__).resolve().parent
repo=d.parents[1]
work=repo.parent/'ep08'
def git(*args):return subprocess.check_output(['git',*args],cwd=repo).decode().strip()
def sha(f):
    with f.open('rb') as fl:return hashlib.file_digest(fl,'sha256').hexdigest()
def crear(dest):
    rev=git('rev-parse','HEAD')
    if git('status','--porcelain'):raise RuntimeError('Comprobar qué archivos están pendientes de registro')
    dest.mkdir(parents=True,exist_ok=False)
    publico=['Informe-tecnico-V08.html','Calculadora-experimental-V08.html','respuesta-25.csv','referencia.csv','resultados/materiales.csv','resultados/incumplimientos.csv']
    for f in publico:(dest/Path(f).name).write_bytes((d/f).read_bytes())
    guia=f"""EVALUACIÓN RESIDENCIAL DE ENERGÍA EN PARAGUAY
V0.8 experimental · 13 de diciembre de 2026

Abra Informe-tecnico-V08.html en Chrome o Edge. Los anexos se despliegan al pulsar sus títulos.
La calculadora funciona sin conexión. En Resultados se utiliza C2. La referencia histórica V0.5 permanece disponible.
En la primera apertura se utiliza el ejemplo de 80 m². Se puede importar un JSON de una edición previa.
La carpeta calculadora/investigacion/v08 contiene el índice README.md, la metodología y las tablas completas.

La revisión breve reúne el informe autónomo, la aplicación y las matrices con resultados de lectura.
La revisión completa añade fuentes, IDF, avisos, ejemplos y salidas horarias y de 15 minutos.
Para comprobar las tablas desde las series, extraer la revisión completa en una carpeta nueva y seguir el índice.
Para repetir la simulación física se requieren EnergyPlus 25.1 y los tres EPW originales, externos por condiciones de distribución.

Puntos para la segunda revisión
1. Verificar la equivalencia del servicio en P1500, SP1500 y KP1500, incluido el exceso de suministro total.
2. Contrastar las diferencias de vidrio N35 y R2b y la inversión de aislamiento de C1 en R1b.
3. Revisar si el alcance preliminar de C2 es razonable ante los incumplimientos conservados.
4. Revisar la separación de humedad, consumo operativo, referencia de servicio y clasificación.
5. Identificar los datos paraguayos que requieren un relevamiento independiente.

La revisión no acredita certificación ni sustituye una medición de potencia o consumo.
Rama investigacion/consolidacion-residencial-v08
Revisión {rev}
https://github.com/pedrobizzozzero-dot/calculadora-energetica-paraguay/tree/{rev}/investigacion/v08
"""
    (dest/'LEER PRIMERO.txt').write_text(guia,encoding='utf-8-sig')
    files=git('ls-files','-z','--','investigacion/v08','investigacion/v07','investigacion/v06','src','data','tests','casos','documentacion/datos','Calculadora-GBC.html','FUENTES.md','DICCIONARIO_DATOS.md','METODOLOGIA.md','VALIDACION.md').split('\0')
    brief=['LEER PRIMERO.txt','Informe-tecnico-V08.html','Calculadora-experimental-V08.html']
    for full in (False,True):
        name=dest/('Revision-completa-V08.zip' if full else 'Revision-breve-V08.zip')
        with zipfile.ZipFile(name,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
            for f in brief:z.write(dest/f,f)
            for rel in files:
                if not rel:continue
                if not full and (not rel.startswith('investigacion/v08/') or Path(rel).suffix not in ['.csv','.svg','.md']):continue
                if rel.startswith(('investigacion/v06/horarios/','investigacion/v07/horas/')):continue
                z.write(repo/rel,'calculadora/'+rel)
            if full:
                for f in (work/'proyectos').glob('*.json'):z.write(f,'ep08/proyectos/'+f.name)
                for f in sorted((d/'entradas').glob('*.json')):
                    c=json.loads(f.read_text(encoding='utf8'));n=f.stem
                    for zona in c['zonas']:
                        for suf in (['','-15']+(['-C1-15','-C2-15'] if n[0] not in 'SK' else [])):
                            rel=n+'/'+zona['id']+suf+'.csv'
                            z.write(work/rel,'ep08/'+rel)
                    if n[0] not in 'SK':
                        for m in ['C1','C2']:
                            rel=n+'-'+m+'.csv'
                            z.write(work/rel,'ep08/'+rel)
        with zipfile.ZipFile(name) as z:
            assert z.testzip() is None
            assert len(z.namelist())==len(set(z.namelist()))
            for f in brief:assert z.read(f)==(dest/f).read_bytes()
            print(name.name,len(z.namelist()),name.stat().st_size,flush=True)
    (dest/'SHA256.txt').write_text(''.join(sha(f)+'  '+f.name+'\n' for f in sorted(dest.iterdir())),encoding='utf8')
if __name__=='__main__':crear(Path(sys.argv[1]).resolve())
