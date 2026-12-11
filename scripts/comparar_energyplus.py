"""Lee las salidas SQLite de EnergyPlus y compara el alcance sensible."""
import argparse
import csv
import json
import sqlite3
from pathlib import Path

VARIABLES = {
    "frio": "Zone Ideal Loads Zone Sensible Cooling Energy",
    "calor": "Zone Ideal Loads Zone Sensible Heating Energy",
    "luz": "Zone Lights Electricity Energy",
    "luz_exterior": "Exterior Lights Electricity Energy",
    "equipos": "Zone Electric Equipment Electricity Energy",
    "temperatura": "Zone Mean Air Temperature",
}
QUERY = """
SELECT Time.Month, ReportDataDictionary.Name, SUM(ReportData.Value)
FROM ReportData
JOIN Time ON ReportData.TimeIndex = Time.TimeIndex
JOIN ReportDataDictionary USING (ReportDataDictionaryIndex)
WHERE ReportingFrequency = 'Monthly' AND COALESCE(WarmupFlag, 0) = 0
GROUP BY Time.Month, ReportDataDictionary.Name
ORDER BY Time.Month
"""


def monthly(sql_file):
    by_name = {label: key for key,label in VARIABLES.items()}
    rows = {}
    with sqlite3.connect(sql_file.as_uri() + "?mode=ro", uri=True) as db:
        for month, name, value in db.execute(QUERY):
            key = by_name[name]
            rows.setdefault(month, {})[key] = value if key == "temperatura" else value / 3_600_000
    if len(rows) != 12 or any(set(x) != set(VARIABLES) for x in rows.values()):
        raise ValueError(f"Resultado mensual incompleto: {sql_file}")
    return rows


def compare(control, results, destination):
    rows = []
    for name, series in control.items():
        months = monthly((results / name / "eplusout.sql").resolve())
        monthly_rows = []
        for m in series["meses"]:
            values = months[m["mes"]]
            heat = values["calor"] * series["fraccion"]
            cool = values["frio"] * series["fraccion"]
            cooling = cool / series["copFrio"]
            heating = heat / series["copCalor"]
            light = values["luz"] + values["luz_exterior"]
            dhw = m["consumo"]["acs"]  # servicio compartido, externo a EnergyPlus
            total = cooling + heating + light + values["equipos"] + dhw
            monthly_rows.append([name, m["mes"], m["memoria"]["frio"], cool,
                                 m["memoria"]["calor"], heat,
                                 m["consumo"]["refrigeracion"], cooling,
                                 m["consumo"]["calefaccion"], heating,
                                 m["consumo"]["iluminacion"], light,
                                 m["consumo"]["equipos"], values["equipos"],
                                 dhw, m["total"], total, total - m["total"],
                                 m["memoria"]["interiorC"], values["temperatura"]])
        anual = [sum(row[i] for row in monthly_rows) for i in range(2,18)]
        rows.extend(monthly_rows)
        rows.append([name,"anual",*anual,None,None])
    with destination.open("w",encoding="utf-8-sig",newline="") as handle:
        writer = csv.writer(handle, lineterminator="\n")
        writer.writerow(["escenario","mes","frio_util_JS_kWh","frio_util_EP_kWh",
                         "calor_util_JS_kWh","calor_util_EP_kWh","frio_final_JS_kWh",
                         "frio_final_EP_con_COP_kWh","calor_final_JS_kWh","calor_final_EP_con_COP_kWh",
                         "iluminacion_JS_kWh","iluminacion_EP_kWh","equipo_JS_kWh","equipo_EP_kWh",
                         "ACS_compartida_kWh","total_JS_kWh","total_hibrido_EP_kWh",
                         "EP_menos_JS_kWh","temperatura_media_JS_C","temperatura_media_EP_C"])
        for row in rows:
            writer.writerow([round(x,6) if isinstance(x,float) else x for x in row])
            if row[1] == "anual":
                print(row[0],f"total {row[15]:.2f}/{row[16]:.2f} kWh, frío {row[2]:.2f}/{row[3]:.2f}, calor {row[4]:.2f}/{row[5]:.2f}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("control", type=Path)
    parser.add_argument("resultados", type=Path)
    parser.add_argument("salida", type=Path)
    args = parser.parse_args()
    compare(json.loads(args.control.read_text()),args.resultados,args.salida)
