import csv
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np

carpeta=Path(__file__).resolve().parent
with (carpeta/'resultados/resumen.csv').open(encoding='utf-8-sig') as f:
    rr={r['caso']:r for r in csv.DictReader(f) if r['periodo']=='anual'}
base=rr['luque_original_propuesta']
fig,(ax,bx)=plt.subplots(1,2,figsize=(12.7,4.75),gridspec_kw={'width_ratios':[1,1.30]})
fig.patch.set_facecolor('#fcfbf7')
for a in (ax,bx):
    a.set_facecolor('#fcfbf7'); a.set_axisbelow(True)
    a.grid(axis='x' if a is bx else 'y',color='#e1e4dd')
    a.spines[['top','right','left']].set_visible(False)
    a.tick_params(axis='both',which='both',length=0,pad=6)
verde,azul,ambar='#166b5d','#4273a3','#d49b52'
series=[('JavaScript','js',verde),('EnergyPlus','ep',azul),('R-C, aire','rc',ambar)]
for i,(nom,key,color) in enumerate(series):
    total=float(base[f'frio_{key}_kWh']); tramo=float(base[f'frio_dos_horas_arranque_{key}_kWh']);
    ax.bar(i,tramo,color=color,width=.64)
    ax.bar(i,total-tramo,bottom=tramo,color=color,width=.64,alpha=.27)
    ax.text(i,total+75,f'{total:,.0f}'.replace(',','.'),ha='center',weight='bold',color='#28322b')
    ax.text(i,tramo/2,f'{tramo:,.0f}'.replace(',','.'),ha='center',va='center',weight='bold',color=('white' if i<2 else '#28322b'))
ax.set_xticks(range(3),[s[0] for s in series]); ax.set_ylim(0,3800)
ax.set_ylabel('Refrigeración sensible (kWh/año)')
ax.set_title('Propuesta de Luque',loc='left',weight='bold',fontsize=13,pad=24)
ax.text(0,1.015,'Tono sólido · primeras dos horas de funcionamiento',transform=ax.transAxes,color='#566259',fontsize=9)
pares=[('IR residual, película fija','r03_fisico_fijo'),('IR activo, película fija','r04_fisico_ir'),('IR activo, película variable','r05_fisico_variable'),('IR y masa separada','r06_masa_superficie')]
for i,(_,clave) in enumerate(pares):
    a,z=rr[clave+'_50mm'],rr[clave+'_100mm'];
    for signo,key,color in ((-.16,'js',verde),(.16,'ep',azul)):
        val=float(z[f'frio_{key}_kWh'])-float(a[f'frio_{key}_kWh'])
        bx.barh(i+signo,val,height=.28,color=color,label=key.upper() if i==0 else None)
        bx.text(val+(.9 if val>=0 else -.9),i+signo,f'{val:+.1f}'.replace('.',','),ha='left' if val>=0 else 'right',va='center',fontsize=8,color='#28322b')
bx.set_yticks(np.arange(len(pares)),[x[0] for x in pares]); bx.invert_yaxis(); bx.set_xlim(-63,25)
bx.axvline(0,linewidth=.9,color='#86948a'); bx.set_xlabel('Cambio de frío anual (kWh/año)')
bx.set_title('Cubierta de 50 a 100 mm de EPS',loc='left',weight='bold',fontsize=13,pad=24)
bx.text(0,1.015,'Recinto idéntico · operación nocturna · Pettirossi',transform=bx.transAxes,color='#566259',fontsize=9)
handles,labels=bx.get_legend_handles_labels(); bx.legend(handles,['JavaScript','EnergyPlus'],loc='lower left',fontsize=8,frameon=False)
fig.subplots_adjust(left=.085,right=.97,top=.83,bottom=.15,wspace=.67)
fig.savefig(carpeta/'resultados'/'arranque-y-cubierta.png',dpi=185,facecolor=fig.get_facecolor())
