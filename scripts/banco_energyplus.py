"""Banco de dos recintos con carga constante y una sola partición compartida.

Uso: python scripts/banco_energyplus.py generar banco.idf
     python scripts/banco_energyplus.py leer salidas/eplusout.sql comparacion.csv
"""
import argparse
import csv
import sqlite3
from pathlib import Path

AREA = 12
RESISTENCIA = 0.5
PELICULA = 3
CONSIGNAS = {"A": 24, "B": 28}
GANANCIA_W = 400
DIAS = 31
VARIABLE = "Zone Ideal Loads Zone Sensible Cooling Energy"


def generar(ruta):
    lineas = ["! Banco V0.3: dos recintos adiabaticos salvo una particion."]
    def add(tipo, *campos):
        lineas.append(tipo + ",\n  " + ",\n  ".join(map(str, campos)) + ";")

    add("Version", "25.1")
    add("Timestep", 4)
    add("SimulationControl", "No", "No", "No", "No", "Yes")
    add("Building", "Banco de dos zonas", 0, "Suburbs", 0.001, 0.002, "FullExterior", 50, 10)
    add("RunPeriod", "Enero", 1, 1, "", 1, 31, "", "Sunday", "No", "No", "No", "Yes", "Yes")
    add("GlobalGeometryRules", "UpperLeftCorner", "Counterclockwise", "World")
    add("ScheduleTypeLimits", "Fraccion", 0, 1, "Continuous")
    add("ScheduleTypeLimits", "Mando", 0, 4, "Discrete")
    add("ScheduleTypeLimits", "Temperatura", -100, 100, "Continuous", "Temperature")
    add("Schedule:Constant", "Siempre", "Fraccion", 1)
    add("Schedule:Constant", "Modo frio", "Mando", 2)
    add("Material:NoMass", "R", "MediumRough", RESISTENCIA, 0.001, 0.3, 0.3)
    add("Construction", "Conjunto", "R")
    for i, (zona, t) in enumerate(CONSIGNAS.items()):
        izquierda, derecha, norte, z = 4*i, 4*(i+1), 4, 3
        add("Zone", zona, 0, 0, 0, 0, 1, 1, z, 48, 16)
        add("Schedule:Constant", "Consigna "+zona, "Temperatura", t)
        add("ZoneControl:Thermostat","T "+zona,zona,"Modo frio","ThermostatSetpoint:SingleCooling","Frio "+zona)
        add("ThermostatSetpoint:SingleCooling","Frio "+zona,"Consigna "+zona)
        add("ZoneHVAC:EquipmentConnections",zona,"Lista "+zona,"Imp "+zona,"","Aire "+zona,"Ret "+zona)
        add("ZoneHVAC:EquipmentList","Lista "+zona,"SequentialLoad","ZoneHVAC:IdealLoadsAirSystem","Ideal "+zona,1,1)
        add("ZoneHVAC:IdealLoadsAirSystem","Ideal "+zona,"Siempre","Imp "+zona,"","",50,13,0.015,0.009,
            "NoLimit","","","NoLimit","","","","","None","","None")
        add("ElectricEquipment","Ganancia "+zona,zona,"Siempre","EquipmentLevel",GANANCIA_W,"","",0,0,0,"Banco")
        superficies = {
            "N": ("Wall",[(derecha,norte,z),(derecha,norte,0),(izquierda,norte,0),(izquierda,norte,z)]),
            "E": ("Wall",[(derecha,0,z),(derecha,0,0),(derecha,norte,0),(derecha,norte,z)]),
            "S": ("Wall",[(izquierda,0,z),(izquierda,0,0),(derecha,0,0),(derecha,0,z)]),
            "O": ("Wall",[(izquierda,norte,z),(izquierda,norte,0),(izquierda,0,0),(izquierda,0,z)]),
            "T": ("Roof",[(izquierda,norte,z),(izquierda,0,z),(derecha,0,z),(derecha,norte,z)]),
            "P": ("Floor",[(izquierda,0,0),(izquierda,norte,0),(derecha,norte,0),(derecha,0,0)]),
        }
        for lado,(tipo,vertices) in superficies.items():
            otro = "BO" if zona+lado=="AE" else ("AE" if zona+lado=="BO" else "")
            add("BuildingSurface:Detailed",zona+lado,tipo,"Conjunto",zona,"",
                "Surface" if otro else "Adiabatic",otro,"NoSun","NoWind","",4,*(coor for vert in vertices for coor in vert))
            add("SurfaceProperty:ConvectionCoefficients",zona+lado,"Inside","Value",PELICULA)
    add("Output:Variable","*",VARIABLE,"Monthly")
    add("Output:SQLite","Simple")
    ruta.write_text("\n\n".join(lineas)+"\n")


def leer(sql, salida):
    h = AREA / (RESISTENCIA + 2/PELICULA)
    q = h * (CONSIGNAS["B"] - CONSIGNAS["A"])
    manual = {"A": (GANANCIA_W+q)*24*DIAS/1000, "B": (GANANCIA_W-q)*24*DIAS/1000}
    with sqlite3.connect(sql.resolve().as_uri()+"?mode=ro", uri=True) as conn:
        filas = conn.execute("""
          SELECT d.KeyValue,SUM(r.Value)/3600000
          FROM ReportData r JOIN ReportDataDictionary d USING (ReportDataDictionaryIndex)
          WHERE d.Name=? AND d.ReportingFrequency='Monthly' GROUP BY d.KeyValue ORDER BY d.KeyValue
        """,(VARIABLE,)).fetchall()
    observados={k.removeprefix("IDEAL "):v for k,v in filas}
    if observados.keys()!=manual.keys():
        raise ValueError(f"Reporte de zonas incompleto: {observados}")
    with salida.open("w",newline="",encoding="utf-8-sig") as f:
        w=csv.writer(f,lineterminator="\n")
        w.writerow(["zona","manual_e_implicito_kWh","energyplus_kWh","diferencia_kWh","diferencia_pct"])
        for zona,base in manual.items():
            ep=observados[zona]
            w.writerow([zona,round(base,6),round(ep,6),round(ep-base,6),round(100*(ep/base-1),6)])
    print(observados)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    sub=p.add_subparsers(dest="accion",required=True)
    sub.add_parser("generar").add_argument("archivo",type=Path)
    r=sub.add_parser("leer")
    r.add_argument("archivo",type=Path)
    r.add_argument("salida",type=Path)
    a=p.parse_args()
    if a.accion=="generar": generar(a.archivo)
    else: leer(a.archivo,a.salida)
