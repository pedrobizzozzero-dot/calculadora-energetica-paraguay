"""Convierte un EPW anual a los datos de cálculo y a un resumen mensual."""
import argparse
import calendar
import csv
import hashlib
import math
import json
from pathlib import Path

SOURCE = ("https://climate.onebuilding.org/WMO_Region_3_South_America/PRY_Paraguay/"
          "AS_Asuncion/PRY_AS_Asuncion-Pettirossi.Intl.AP.862180_TMYx.2007-2021.zip")
FIELDS = ["temperaturaC", "rocioC", "humedadPct", "presionPa", "ghiWh", "dniWh",
          "dhiWh", "vientoGrados", "vientoMs"]
COLUMNS = [6, 7, 8, 9, 13, 14, 15, 20, 21]
MISSING = [99.9, 99.9, 999, 999999, 9999, 9999, 9999, 999, 999]


def process(epw, source, period, out, json_path=None, estacion="pettirossi"):
    with epw.open(encoding="utf-8-sig", newline="") as handle:
        reader = csv.reader(handle)
        headers = [next(reader) for _ in range(8)]
        loc = headers[0]
        if loc[0] != "LOCATION" or headers[7][2] != "1":
            raise ValueError("Se requiere un EPW de un registro por hora")
        months = [[] for _ in range(12)]
        for row in reader:
            if not row:
                continue
            month, day, hour = map(int, row[1:4])
            if (month, day) == (2, 29):
                continue
            group = months[month - 1]
            if (day - 1) * 24 + hour != len(group) + 1:
                raise ValueError(f"Secuencia EPW inesperada en {month}/{day}, hora {hour}")
            values = [float(row[index]) for index in COLUMNS]
            if any(not math.isfinite(value) or value == sentinel
                   for value, sentinel in zip(values, MISSING)):
                raise ValueError(f"Dato faltante en {month}/{day}, hora {hour}")
            group.append([int(x) if x.is_integer() else x for x in values])
    assert [len(x) for x in months] == [calendar.monthrange(2001,m)[1]*24 for m in range(1,13)]
    data = {
        "id": loc[5], "nombre": loc[1], "tipo": loc[4], "periodo": period,
        "latitud": float(loc[6]), "longitud": float(loc[7]), "utc": float(loc[8]),
        "elevacionM": float(loc[9]), "inicioSemana": headers[7][4],
        "terreno05mC": [float(x) for x in headers[3][6:18]],
        "fuente": source, "observaciones": headers[5][1],
        "sha256EPW": hashlib.sha256(epw.read_bytes()).hexdigest(),
        "campos": FIELDS, "meses": months,
    }
    out.mkdir(parents=True, exist_ok=True)
    variable = "ClimaIncluido" if estacion == "pettirossi" else "Clima" + estacion.capitalize()
    (out / (estacion + ".js")).write_text(
        "globalThis." + variable + " = " + json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        + ";\n", encoding="utf-8")
    if json_path is not None:
        json_path.write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    with (out / ("resumen-" + estacion + ".csv")).open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.writer(handle, lineterminator="\n")
        writer.writerow(["mes", "horas", "temperatura_media_C", "rocio_medio_C",
                         "humedad_media_pct", "presion_media_Pa", "GHI_kWh_m2", "DNI_kWh_m2",
                         "DHI_kWh_m2", "viento_medio_m_s", "terreno_05m_C"])
        for i, group in enumerate(months):
            columns = list(zip(*group))
            values = [sum(columns[k]) / len(group) for k in [0, 1, 2, 3]]
            values += [sum(columns[k]) / 1000 for k in [4, 5, 6]]
            values += [sum(columns[8]) / len(group), data["terreno05mC"][i]]
            writer.writerow([i + 1, len(group), *(round(x, 4) for x in values)])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("epw", type=Path)
    parser.add_argument("--fuente", default=SOURCE)
    parser.add_argument("--periodo", default="2007–2021")
    parser.add_argument("--salida", type=Path, default=Path("data/clima"))
    parser.add_argument("--json", type=Path, help="JSON opcional para importar en un proyecto")
    parser.add_argument("--estacion", choices=["pettirossi", "encarnacion", "mariscal"],
                        default="pettirossi", help="Nombre de salida y enlace JS de una estación integrada")
    args = parser.parse_args()
    process(args.epw, args.fuente, args.periodo, args.salida, args.json, args.estacion)
