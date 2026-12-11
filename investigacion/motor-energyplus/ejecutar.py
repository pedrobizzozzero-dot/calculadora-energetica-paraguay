"""Ejecuta el banco con Node y EnergyPlus 25.1. Resultados CSV sin dependencias."""
import argparse
import concurrent.futures
import csv
from datetime import date, timedelta
import gzip
import hashlib
import itertools
import json
import re
import sqlite3
import statistics as st
import subprocess
from pathlib import Path
from experimentos import (
    casos, generar_epw, epw_horas, generate_idf, adaptar_historico, f_mando, f_frio,
    REFRIGERACION, CALEFACCION, TEMPERATURA, AIRE_EXTERIOR, RAD_HORIZONTAL, RAD_DIR, SOL_VID,
    TERM_SUPERF, SOL_SUPERF, TEMP_EXT_SUPERF, TEMP_INT_SUPERF, H_EXT_SUPERF, IR_EXT_SUPERF,
    APORTE, APORTE_RAD, HORARIO, INFILTRACION, VENTILACION, LLUVIA, CIELO, H_CIELO, H_INTERIOR,
)

AQUI=Path(__file__).resolve().parent
REPO=AQUI.parent.parent
CALC=AQUI/"calcular.cjs"
VARIANTES=("original","nodo","nodo_analitico","continuo","nodo_analitico_continuo","sin_lluvia","sin_lluvia_peliculas")


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def ruta_modelos(casos_, epw, root):
    historicos=root/"historicos_generados"
    subprocess.run(["node",str(REPO/"scripts/generar-energyplus.cjs"),str(historicos)],cwd=REPO,check=True)
    climas={"pettirossi":epw}
    for c in casos_:
        nombre=c["clima"]
        if nombre not in climas:
            climas[nombre]=root/(nombre+".epw")
            generar_epw(epw,climas[nombre],nombre)
    jobs=[]
    for c in casos_:
        carpeta=root/c["id"]
        carpeta.mkdir(exist_ok=True)
        clima=climas[c["clima"]]
        idf=carpeta/"modelo.idf"
        idf.write_text(generate_idf(c,clima,carpeta))
        jobs.append((c,carpeta,idf,clima))
    for variante in VARIANTES:
        for nombre in ("base","propuesta","propuesta-eps-cubierta-100mm"):
            fuente=historicos/(nombre+".idf")
            id_=f"luque_{variante}_{nombre}"
            carpeta=root/id_
            carpeta.mkdir(exist_ok=True)
            idf=carpeta/"modelo.idf"
            idf.write_text(adaptar_historico(fuente.read_text(),variante))
            jobs.append((dict(id=id_,grupo="Reconstrucción histórica",variante=variante,
                              caso=nombre,dias=365,clima="pettirossi",pasos=4,area_techo=50.42),carpeta,idf,epw))
    return jobs


def solver(exe,job):
    c,d,idf,epw=job
    with (d/"proceso.log").open("w") as log:
        subprocess.run([str(exe),"-w",str(epw),"-d",str(d),str(idf)],stdout=log,stderr=subprocess.STDOUT,check=False)
    err=(d/"eplusout.err").read_text(errors="replace")
    final=re.search(r"EnergyPlus Completed Successfully--\s*(\d+) Warning;\s*(\d+) Severe Errors",err)
    if not final or int(final[2]):
        raise RuntimeError(f"{c['id']} · EnergyPlus no concluyó sin errores severos. Ver {d/'eplusout.err'}")
    return {"avisos":int(final[1]),"idf_sha256":sha(idf),"epw_sha256":sha(epw)}


def ep_resultado(db,c):
    with sqlite3.connect(db.as_uri()+"?mode=ro",uri=True) as cx:
        reloj=cx.execute("""SELECT TimeIndex,Month,Day,Hour FROM Time
            WHERE IntervalType=1 AND COALESCE(WarmupFlag,0)=0 ORDER BY TimeIndex""").fetchall()
        serie={t[0]:{} for t in reloj}
        for idx,clave,variable,valor in cx.execute("""
            SELECT r.TimeIndex,d.KeyValue,d.Name,r.Value FROM ReportData r
            JOIN ReportDataDictionary d USING(ReportDataDictionaryIndex)
            JOIN Time t USING(TimeIndex)
            WHERE d.ReportingFrequency='Hourly' AND t.IntervalType=1 AND COALESCE(t.WarmupFlag,0)=0
        """):
            serie[idx][clave.upper(),variable]=valor
    fechas=[(m,d,h) for _,m,d,h in reloj]
    dias=[date(2001,1,1)+timedelta(days=i) for i in range(c["dias"])]
    if fechas!=[(d.month,d.day,h) for d in dias for h in range(1,25)]:
        raise ValueError(f"Calendario irregular: {db}, {len(reloj)} horas")
    def valor(s,v,k,default=None):
        return s.get((k,v),default)
    def suma_var(s,v):
        return sum(val for (_,var),val in s.items() if v==var)
    salida=[]
    for idx,mes,dia,h in reloj:
        s=serie[idx]
        frio=valor(s,REFRIGERACION,"IDEAL")
        calor=valor(s,CALEFACCION,"IDEAL")
        t=valor(s,TEMPERATURA,"RECINTO",valor(s,TEMPERATURA,"CASA"))
        if frio is None or calor is None or t is None:
            raise ValueError(f"Variables obligatorias ausentes: {db}, hora {idx}")
        techo="TECHO" if ("TECHO",TERM_SUPERF) in s else "CUBIERTA"
        este="ESTE" if ("ESTE",TERM_SUPERF) in s else "MURO E"
        # EnergyPlus informa convección en superficie: signo positivo hacia la superficie.
        fila=dict(mes=mes,dia=dia,hora_fin=h,frio=frio/3_600_000,calor=calor/3_600_000,media=t,
                  ext=valor(s,AIRE_EXTERIOR,"ENVIRONMENT"),ghi_difusa=valor(s,RAD_HORIZONTAL,"ENVIRONMENT"),
                  dni=valor(s,RAD_DIR,"ENVIRONMENT"),act=valor(s,HORARIO,"DISPONIBILIDAD",
                        valor(s,HORARIO,"SIEMPRE" if c.get("variante", "").endswith("continuo") else "CLIMATIZACION")),
                  consigna=valor(s,HORARIO,"CONSIGNA FRIA",valor(s,HORARIO,"CONSIGNA FRIO")),
                  interno_conv=suma_var(s,APORTE),interno_rad=suma_var(s,APORTE_RAD),
                  vidrio_transmitido=suma_var(s,SOL_VID),
                  techoW=-valor(s,TERM_SUPERF,techo,0),esteW=-valor(s,TERM_SUPERF,este,0),
                  pisoW=-valor(s,TERM_SUPERF,"PISO",0),
                  rad_techo=valor(s,SOL_SUPERF,techo),ir_techo=valor(s,IR_EXT_SUPERF,techo),
                  h_techo=valor(s,H_EXT_SUPERF,techo),temp_ext_techo=valor(s,TEMP_EXT_SUPERF,techo),
                  lluvia=valor(s,LLUVIA,"ENVIRONMENT"),cielo_C=valor(s,CIELO,"ENVIRONMENT"),
                  techo_h_cielo=valor(s,H_CIELO,techo),masa_h=valor(s,H_INTERIOR,"MASA SEPARADA"),
                  temp_int_techo=valor(s,TEMP_INT_SUPERF,techo),temp_ext_este=valor(s,TEMP_EXT_SUPERF,este),
                  temp_ext_piso=valor(s,TEMP_EXT_SUPERF,"PISO"),
                  rad_ventana=valor(s,SOL_SUPERF,"VENTANA"),
                  borde_equivalente=valor(s,HORARIO,"SOL AIRE HORARIO"),
                  caudal_inf_est=suma_var(s,INFILTRACION),caudal_vent_est=suma_var(s,VENTILACION))
        salida.append(fila)
    return salida


def guardar_csv(ruta, filas):
    op=gzip.open if ruta.suffix==".gz" else open
    with op(ruta,"wt",encoding="utf-8-sig",newline="") as f:
        w=csv.DictWriter(f,fieldnames=list(filas[0]),lineterminator="\n")
        w.writeheader()
        w.writerows({k:float(f"{v:.9g}") if isinstance(v,float) else v for k,v in x.items()} for x in filas)


def diferencia(x,y):
    return abs(x-y) if x is not None and y is not None else None


def media(xs):
    ls=[x for x in xs if x is not None]
    return st.mean(ls) if ls else None


def unir(c,js,ep):
    assert len(js)==len(ep),c["id"]
    filas=[]
    for i,(a,b) in enumerate(zip(js,ep)):
        a=a | {"rad_"+k:a.get("rad_"+k) for k in ("frio","calor","media","masa","cierre")}
        fila=dict(caso=c["id"],mes=b["mes"],dia=b["dia"],hora_fin=b["hora_fin"])
        fila.update(("js_"+k,v) for k,v in a.items())
        fila.update(("ep_"+k,v) for k,v in b.items() if k not in ("mes","dia","hora_fin"))
        filas.append(fila)
    return filas


def metricas(c,filas,periodo):
    n=len(filas)
    def datos(k): return [r[k] for r in filas]
    def suma(k): return sum(d for d in datos(k) if d is not None)
    def pico(k): return max(datos(k))*1000
    def mae(a,b): return media(diferencia(x,y) for x,y in zip(datos(a),datos(b)))
    js=suma("js_frio")
    ep=suma("ep_frio")
    arranques=[i for i,x in enumerate(filas) if x["js_activo"] and i and not filas[i-1]["js_activo"]]
    tramos=[k for i in arranques for k in range(i,min(i+2,n))]
    noche=[i for i,r in enumerate(filas) if not r["js_activo"]]
    return dict(caso=c["id"],grupo=c["grupo"],periodo=periodo,horas=n,
        frio_js_kWh=js,frio_ep_kWh=ep,delta_frio_kWh=js-ep,delta_frio_pct=100*(js-ep)/ep if ep>1e-6 else None,
        calor_js_kWh=suma("js_calor"),calor_ep_kWh=suma("ep_calor"),
        frio_pico_horario_js_W=pico("js_frio"),frio_pico_horario_ep_W=pico("ep_frio"),
        arranques=len(arranques),frio_dos_horas_arranque_js_kWh=sum(filas[k]["js_frio"] for k in tramos),
        frio_dos_horas_arranque_ep_kWh=sum(filas[k]["ep_frio"] for k in tramos),
        frio_dos_horas_arranque_rc_kWh=sum(filas[k]["js_rc_frio"] for k in tramos) if datos("js_rc_frio")[0] is not None else None,
        frio_rc_kWh=suma("js_rc_frio") if datos("js_rc_frio")[0] is not None else None,
        calor_rc_kWh=suma("js_rc_calor") if datos("js_rc_calor")[0] is not None else None,
        frio_rc_rad_kWh=suma("js_rad_frio") if datos("js_rad_frio")[0] is not None else None,
        frio_rc_sensor_agregado_kWh=suma("js_sensor_frio"),
        calor_rc_rad_kWh=suma("js_rad_calor") if datos("js_rad_calor")[0] is not None else None,
        error_temp_rc_rad_mae_C=mae("js_rad_media","ep_media"),
        error_temp_rc_mae_C=mae("js_rc_media","ep_media"),
        error_frio_js_mae_kWh=mae("js_frio","ep_frio"),error_frio_rc_mae_kWh=mae("js_rc_frio","ep_frio"),
        frio_ep_fuera_horario_js_kWh=sum(filas[i]["ep_frio"] for i in noche),
        error_temp_interior_mae_C=mae("js_media","ep_media"),
        error_fuerza_ext_mae_C=mae("js_ext","ep_ext"),error_habilitado_mae=mae("js_activo","ep_act"),
        error_consigna_mae_C=mae("js_consigna","ep_consigna"),
        techo_js_kWh=suma("js_techoW")/1000,techo_ep_conv_kWh=suma("ep_techoW")/1000,
        techo_ep_ir_kWh=suma("ep_ir_techo")/1000,techo_ep_incidente_kWh_m2=suma("ep_rad_techo")/1000,
        techo_h_ep_media_W_m2K=media(datos("ep_h_techo")),
        masa_h_ep_media_W_m2K=media(datos("ep_masa_h")),
        horas_lluvia_ep=suma("ep_lluvia"),
        techo_ep_ir_cielo_aprox_kWh=sum((r["ep_techo_h_cielo"] or 0)*((r["ep_cielo_C"] or 0)-(r["ep_temp_ext_techo"] or 0))
            for r in filas)*c.get("area_techo",20)/1000,
        este_js_kWh=suma("js_esteW")/1000,este_ep_conv_kWh=suma("ep_esteW")/1000,
        piso_js_kWh=suma("js_pisoW")/1000,piso_ep_conv_kWh=suma("ep_pisoW")/1000,
        vidrio_ganancia_js_kWh=suma("js_solVidrio")/1000,vidrio_transmitido_ep_kWh=suma("ep_vidrio_transmitido")/1000,
        interior_js_kWh=suma("js_interna")/1000,interior_ep_conv_kWh=suma("ep_interno_conv")/1000,
        interior_ep_rad_kWh=suma("ep_interno_rad")/1000,
        caudal_inf_ep_est_m3_s=media(datos("ep_caudal_inf_est")),caudal_vent_ep_est_m3_s=media(datos("ep_caudal_vent_est")),
        error_balance_js_max_kWh=max(abs(x) for x in datos("js_cierre")),
        error_balance_rc_max_kWh=max(abs(x) for x in datos("js_rc_cierre")) if datos("js_rc_cierre")[0] is not None else None)


def correr(args):
    root=args.trabajo.resolve()
    resultados=args.salida.resolve()
    root.mkdir(parents=True,exist_ok=True)
    resultados.mkdir(parents=True,exist_ok=True)
    exec_ep=args.energyplus.resolve()
    epw=args.epw.resolve()
    version=subprocess.check_output([str(exec_ep),"--version"],text=True).strip()
    if "25.1" not in version:
        raise ValueError("El generador requiere EnergyPlus 25.1.")
    cubierta=json.loads(subprocess.check_output(["node",str(CALC),"parametros"],text=True))
    entradas=casos(cubierta)
    jobs=ruta_modelos(entradas,epw,root)
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.procesos) as executor:
        flags=list(executor.map(lambda j: solver(exec_ep,j),jobs))
    print(f"{len(jobs)} simulaciones EnergyPlus concluidas sin errores severos.",flush=True)

    historico={}
    resumen,meses,proveniencia=[],[],[]
    conteo=0
    def registros(job,flag):
        c,d,idf,clima=job
        ep=ep_resultado(d/"eplusout.sql",c)
        if "variante" in c:
            nombre=c["caso"]+(":continuo" if c["variante"].endswith("continuo") else "")
            if nombre not in historico:
                out=root/(nombre+"-horas.json")
                subprocess.run(["node",str(CALC),"historico",nombre,str(out)],check=True)
                historico[nombre]=json.loads(out.read_text())
            js=historico[nombre]["seguir"]
        else:
            entrada=d/"js-entrada.json"
            entrada.write_text(json.dumps(c | {"horas":epw_horas(clima)}))
            out=d/"js-horas.json"
            subprocess.run(["node",str(CALC),"banco",str(entrada),str(out)],check=True)
            js=json.loads(out.read_text())
        proveniencia.append(c | flag)
        yield c, unir(c,js,ep)
        if c.get("variante")=="original":
            for geometria in ("muros","plano"):
                nombre=c["caso"]+":"+geometria
                out=root/(nombre+"-horas.json")
                subprocess.run(["node",str(CALC),"historico",nombre,str(out)],check=True)
                historico[nombre]=json.loads(out.read_text())
                variante=dict(c,id=c["id"].replace("original",geometria+"_js"))
                yield variante,unir(variante,historico[nombre]["seguir"],ep)

    with gzip.open(resultados/"horario.csv.gz","wt",encoding="utf-8-sig",newline="") as f:
        writer=None
        for job, flag in zip(jobs,flags):
            for c,filas in registros(job,flag):
                if writer is None:
                    writer=csv.DictWriter(f,fieldnames=list(filas[0]),lineterminator="\n")
                    writer.writeheader()
                writer.writerows({k:float(f"{v:.9g}") if isinstance(v,float) else v for k,v in x.items()} for x in filas)
                conteo+=len(filas)
                resumen.append(metricas(c,filas,"anual" if c["dias"]==365 else "14_dias"))
                if c["dias"]!=365:
                    resumen.append(metricas(c,filas[-168:],"dias_8_a_14"))
                for m,rs in itertools.groupby(filas,key=lambda x:x["mes"]):
                    meses.append(metricas(c,list(rs),f"mes_{m:02d}"))
    controles=("00_neutro","01_muro_calor","02_muro_frio","03_cubierta_baja_R","04_cubierta_alta_R","05_suelo_frio","06_suelo_caliente",
        "r09_anual_prescrito_50mm","r09_anual_prescrito_100mm")
    for control in controles:
        periodo="anual" if control.startswith("r09_") else "dias_8_a_14"
        x=next(s for s in resumen if s["caso"]==control and s["periodo"]==periodo)
        diferencia_=abs(x["frio_js_kWh"]-x["frio_ep_kWh"])+abs(x["calor_js_kWh"]-x["calor_ep_kWh"])
        e=x["frio_js_kWh"]+x["calor_js_kWh"]
        if diferencia_>(.10 if periodo=="anual" else max(.02,.005*e)):
            raise ValueError(f"{control}: el control de equivalencia en régimen excede el umbral: {diferencia_} kWh")
    if any(x["error_habilitado_mae"]!=0 or x["error_consigna_mae_C"]!=0 for x in resumen):
        raise ValueError("Los horarios o las consignas difieren entre las series comparadas.")
    guardar_csv(resultados/"resumen.csv",resumen)
    guardar_csv(resultados/"mensual.csv",meses)
    (resultados/"manifiesto.json").write_text(json.dumps(dict(energyplus=version,
        nodo_C_j_K=450000,cubierta_U_W_m2K=cubierta,referencia_hist=historico_totales(historico),
        ejecuciones=proveniencia),ensure_ascii=False,indent=2)+"\n")
    print(f"{conteo} filas horarias alineadas. Controles de régimen aceptados.",flush=True)


def historico_totales(datos):
    return {k:{i:v for i,v in a.items() if i!="seguir"} for k,a in datos.items()}


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--energyplus",type=Path,required=True)
    p.add_argument("--epw",type=Path,required=True)
    p.add_argument("--trabajo",type=Path,required=True)
    p.add_argument("--salida",type=Path,required=True)
    p.add_argument("--procesos",type=int,default=4)
    correr(p.parse_args())


if __name__=="__main__":
    main()
