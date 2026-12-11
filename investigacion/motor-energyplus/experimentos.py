"""Matriz de ensayos y generación de modelos EnergyPlus del banco de investigación."""
import calendar
import csv
import datetime
import math
import re
from pathlib import Path

L, W, Z = 5.0, 4.0, 3.0
AREA, VOLUMEN = L*W, L*W*Z
H_INT, H_EXT = 8.0, 20.0
C_NODO = 450_000.0
RHO, CP = 1.2, 1006.0
ZONA = "RECINTO"
DIAS_CONTROL = 14
REFRIGERACION = "Zone Ideal Loads Zone Sensible Cooling Energy"
CALEFACCION = "Zone Ideal Loads Zone Sensible Heating Energy"
TEMPERATURA = "Zone Mean Air Temperature"
AIRE_EXTERIOR = "Site Outdoor Air Drybulb Temperature"
RAD_HORIZONTAL = "Site Diffuse Solar Radiation Rate per Area"
RAD_DIR = "Site Direct Solar Radiation Rate per Area"
SOL_VID = "Enclosure Windows Total Transmitted Solar Radiation Rate"
TERM_SUPERF = "Surface Inside Face Convection Heat Gain Rate"
SOL_SUPERF = "Surface Outside Face Incident Solar Radiation Rate per Area"
TEMP_EXT_SUPERF = "Surface Outside Face Temperature"
TEMP_INT_SUPERF = "Surface Inside Face Temperature"
H_EXT_SUPERF = "Surface Outside Face Convection Heat Transfer Coefficient"
IR_EXT_SUPERF = "Surface Outside Face Net Thermal Radiation Heat Gain Rate"
LLUVIA = "Site Rain Status"
CIELO = "Site Sky Temperature"
H_CIELO = "Surface Outside Face Thermal Radiation to Sky Heat Transfer Coefficient"
H_INTERIOR = "Surface Inside Face Convection Heat Transfer Coefficient"
APORTE = "Zone Electric Equipment Convective Heating Rate"
APORTE_RAD = "Zone Electric Equipment Radiant Heating Rate"
HORARIO = "Schedule Value"
INFILTRACION = "Zone Infiltration Standard Density Volume Flow Rate"
VENTILACION = "Zone Ventilation Standard Density Volume Flow Rate"

VARIABLES = [REFRIGERACION, CALEFACCION, TEMPERATURA, AIRE_EXTERIOR, RAD_HORIZONTAL, RAD_DIR, SOL_VID,
             TERM_SUPERF, SOL_SUPERF, TEMP_EXT_SUPERF, TEMP_INT_SUPERF, H_EXT_SUPERF, IR_EXT_SUPERF,
             APORTE, APORTE_RAD, HORARIO, INFILTRACION, VENTILACION, LLUVIA, CIELO, H_CIELO, H_INTERIOR]


def casos(cubierta):
    """Los atributos de cada par se comparten entre el calculador y el generador IDF."""
    def caso(id_, grupo, **kw):
        return dict(id=id_, grupo=grupo, dias=DIAS_CONTROL, clima="calido", pasos=4,
                    superficies={}, modo="continuo", consigna=25, fraccion_radiante=0,
                    caudal=0, tipo_aire="", carga=0, perfil_carga="continuo", masa="nodo",
                    C=C_NODO, emisividad=.001, h_fija=True, hi=H_INT, he=H_EXT, lluvia=False,
                    ) | kw
    muro = {"orientacion": "Este", "u": 1.2, "borde": "temperatura", "alpha": 0}
    techo = {"orientacion": "Techo", "u": cubierta[0], "borde": "temperatura", "alpha": 0}
    piso = {"orientacion": "Piso", "u": .65, "borde": "suelo", "alpha": 0}
    sol = techo | {"borde": "equivalente", "alpha": .55}
    vidrio = {"orientacion": "Sur", "u": 2.8, "borde": "exterior", "alpha": 0}
    lista = [
        caso("00_neutro", "Control neutro", clima="templado"),
        caso("01_muro_calor", "Muro", superficies={"Este": muro}),
        caso("02_muro_frio", "Muro", clima="frio", superficies={"Este": muro}),
        caso("03_cubierta_baja_R", "Cubierta estable", superficies={"Techo": techo}),
        caso("04_cubierta_alta_R", "Cubierta estable", superficies={"Techo": techo | {"u": cubierta[1]}}),
        caso("05_suelo_frio", "Suelo", clima="templado", terreno=18, superficies={"Piso": piso}),
        caso("06_suelo_caliente", "Suelo", clima="templado", terreno=32, superficies={"Piso": piso}),
        caso("07_sol_opaco_equivalente", "Solar opaco", clima="solar", superficies={"Techo": sol}),
        caso("08_sol_opaco_superficie", "Solar opaco", clima="solar", superficies={"Techo": sol | {"borde": "exterior"}}),
        caso("09_vidrio_sin_sol", "Solar por ventana", superficies={"Sur": vidrio}, ventana={"u": 2.8, "g": .55, "area": 2}),
        caso("10_vidrio_sol_difuso", "Solar por ventana", clima="solar",
             superficies={"Sur": vidrio}, ventana={"u": 2.8, "g": .55, "area": 2}),
        caso("11_vidrio_sol_directo", "Solar por ventana", clima="directo",
             superficies={"Sur": vidrio}, ventana={"u": 2.8, "g": .55, "area": 2}),
        caso("12_interna_constante", "Ganancias internas", clima="templado", carga=300),
        caso("13_interna_convectiva", "Ganancias internas", clima="templado", carga=600, perfil_carga="dia"),
        caso("14_interna_radiante", "Ganancias internas", clima="templado", carga=600, perfil_carga="dia",
             fraccion_radiante=.6),
        caso("15_masa_nodo", "Inercia", clima="templado", carga=600, perfil_carga="dia", modo="libre",
             superficies={"Este": muro}),
        caso("16_masa_superficie", "Inercia", clima="templado", carga=600, perfil_carga="dia", modo="libre",
             masa="superficie", superficies={"Este": muro}),
        caso("17_infiltracion_constante", "Aire exterior", caudal=.03, tipo_aire="infiltracion"),
        caso("18_ventilacion_constante", "Aire exterior", caudal=.03, tipo_aire="ventilacion"),
        caso("19_mando_60min", "Horario y consigna", clima="templado", pasos=1, carga=900, perfil_carga="dia",
             modo="nocturno", superficies={"Este": muro}),
        caso("20_mando_15min", "Horario y consigna", clima="templado", carga=900, perfil_carga="dia",
             modo="nocturno", superficies={"Este": muro}),
        caso("21_mando_5min", "Horario y consigna", clima="templado", pasos=12, carga=900, perfil_carga="dia",
             modo="nocturno", superficies={"Este": muro}),
        caso("23_masa_reducida", "Inercia", clima="templado", carga=600, perfil_carga="dia", modo="libre",
             C=C_NODO/2, superficies={"Este": muro}),
        caso("24_masa_aumentada", "Inercia", clima="templado", carga=600, perfil_carga="dia", modo="libre",
             C=C_NODO*2, superficies={"Este": muro}),
        caso("22_consigna_variable", "Horario y consigna", clima="templado", carga=900, perfil_carga="dia",
             modo="consigna_variable", superficies={"Este": muro}),
        caso("25_arranque_nodo", "Arranque y masa", clima="templado", carga=900, perfil_carga="dia",
             modo="nocturno", pasos=12, superficies={"Este": muro}),
        caso("26_arranque_superficie", "Arranque y masa", clima="templado", carga=900, perfil_carga="dia",
             modo="nocturno", pasos=12, masa="superficie", superficies={"Este": muro}),
        caso("27_arranque_radiante", "Arranque y masa", clima="templado", carga=900, perfil_carga="dia",
             modo="nocturno", pasos=12, masa="superficie", fraccion_radiante=.6, superficies={"Este": muro}),
        caso("28_masa_mando_continuo", "Arranque y masa", clima="templado", carga=900, perfil_carga="dia",
             pasos=12, masa="superficie", fraccion_radiante=.6, superficies={"Este": muro}),
        caso("29_mando_1min", "Horario y consigna", clima="templado", carga=900, perfil_carga="dia",
             modo="nocturno", pasos=60, superficies={"Este": muro}),
    ]
    # Serie anidada. Dentro de cada par se modifica únicamente U de cubierta.
    base_anual = dict(dias=365, clima="pettirossi", carga=350, perfil_carga="dia", caudal=.015, tipo_aire="infiltracion")
    variantes = [
        ("r01_eq_continuo", "Cubierta anual equivalente, continuo", {"modo": "continuo"}, "equivalente"),
        ("r02_eq_noche", "Cubierta anual equivalente, nocturno", {"modo": "nocturno"}, "equivalente"),
        ("r03_fisico_fijo", "Cubierta física, h fijo, IR residual", {"modo": "nocturno"}, "exterior"),
        ("r04_fisico_ir", "Cubierta física, h fijo, IR completo", {"modo": "nocturno", "emisividad": .9}, "exterior"),
        ("r05_fisico_variable", "Cubierta física, h variable, IR completo", {"modo": "nocturno", "emisividad": .9, "h_fija": False}, "exterior"),
        ("r06_masa_superficie", "Cubierta física, masa de superficie", {"modo": "nocturno", "emisividad": .9, "h_fija": False, "masa": "superficie"}, "exterior"),
        ("r07_eq_masa_superficie", "Cubierta equivalente, masa de superficie", {"modo": "nocturno", "masa": "superficie"}, "equivalente"),
        ("r08_fisico_lluvia", "Cubierta física, h variable e indicador de lluvia", {"modo": "nocturno", "emisividad": .9, "h_fija": False, "lluvia": True}, "exterior"),
        ("r09_anual_prescrito", "Control anual con bordes y consigna prescritos",
         {"modo": "continuo", "consigna_calor": 25, "caudal": 0, "tipo_aire": ""}, "equivalente"),
    ]
    for prefijo, grupo, opciones, borde in variantes:
        for nombre, u in zip(("50mm", "100mm"), cubierta):
            superficies = {"Este": muro, "Techo": techo | {"u": u, "borde": borde, "alpha": .30}}
            lista.append(caso(prefijo+"_"+nombre, grupo, **(base_anual | opciones), superficies=superficies))
    return lista


def generar_epw(original, destino, nombre):
    """Reutiliza calendario/localidad; reemplaza forzantes con entradas de laboratorio."""
    def cambia(fila):
        h = int(fila[3])-1
        t = {"calido": 35, "templado": 25, "frio": 10, "solar": 25, "directo": 25}[nombre]
        solar = 400 if nombre in {"solar", "directo"} and 9 <= h < 16 else 0
        dni = solar if nombre == "directo" else 0
        dhi = solar if nombre == "solar" else 0
        for indice, valor in {6:t, 7:t-10, 8:45, 9:101325, 12:390, 13:dhi, 14:dni, 15:dhi,
                              20:0, 21:1, 22:0, 23:0, 26:9, 27:"999999999", 33:0, 34:0}.items():
            fila[indice] = str(valor)
        return fila
    with original.open(encoding="utf-8-sig", newline="") as origen, destino.open("w", newline="") as archivo:
        r, w = csv.reader(origen), csv.writer(archivo)
        cabecera = [next(r) for _ in range(8)]
        cabecera[5] = ["COMMENTS 1", "Forzantes sinteticas del banco. Coordenadas y calendario Pettirossi"]
        w.writerows(cabecera)
        w.writerows(cambia(fila) for fila in r if fila)


def epw_horas(epw):
    with epw.open(encoding="utf-8-sig", newline="") as f:
        r = csv.reader(f)
        for _ in range(8):
            next(r)
        return [tuple(float(f[i]) for i in (6,13,14,15)) for f in r if f]


def f_calor(c, h):
    return c["carga"] * (c["perfil_carga"] == "continuo" or 8 <= h < 17)


def f_mando(c, h):
    modo = c["modo"]
    return 0 if modo == "libre" or (modo == "nocturno" and 7 <= h < 18) else 1


def f_frio(c, h):
    return (28 if 7 <= h < 18 else 24) if c["modo"] == "consigna_variable" else c["consigna"]


def add(bloques, tipo, *datos):
    bloques.append(tipo + ",\n  " + ",\n  ".join(str(x) for x in datos) + ";")


def salida(bloques, frecuencia="Hourly"):
    for v in VARIABLES:
        add(bloques, "Output:Variable", "*", v, frecuencia)


def generate_idf(c, epw, ruta):
    partes = ["! Banco independiente. Entradas en manifiesto.json."]
    def obj(tipo, *args):
        add(partes, tipo, *args)
    def horario(nombre, tipo, vals):
        obj("Schedule:Compact", nombre, tipo, "Through: 12/31", "For: AllDays",
            *(x for h,v in enumerate(vals,1) for x in (f"Until: {h:02d}:00",v)))
    def material(nombre, R, alpha):
        obj("Material:NoMass", "R "+nombre, "MediumRough", R, c["emisividad"], alpha, alpha)
        obj("Construction", nombre, "R "+nombre)

    obj("Version","25.1")
    obj("Timestep",c["pasos"])
    obj("ZoneAirHeatBalanceAlgorithm","AnalyticalSolution","No","No")
    obj("SimulationControl","No","No","No","No","Yes")
    obj("Building",c["id"],0,"Suburbs",.001,.001,"FullExterior",150,20)
    fin=datetime.date(2001,1,1)+datetime.timedelta(days=c["dias"]-1)
    obj("RunPeriod","Banco",1,1,"",fin.month,fin.day,"","Sunday","No","No","No","Yes" if c["lluvia"] else "No","No")
    obj("GlobalGeometryRules","UpperLeftCorner","Counterclockwise","World")
    obj("Site:GroundTemperature:BuildingSurface",*[c.get("terreno",25)]*12)
    obj("Site:GroundReflectance",*[.2]*12)
    obj("Zone",ZONA,0,0,0,0,1,1,Z,VOLUMEN,AREA)
    obj("ScheduleTypeLimits","Frac",0,1,"Continuous")
    obj("ScheduleTypeLimits","Modo",0,4,"Discrete")
    obj("ScheduleTypeLimits","Temp",-100,150,"Continuous","Temperature")
    obj("Schedule:Constant","Siempre","Frac",1)
    horario("Disponibilidad","Frac",[f_mando(c,h) for h in range(24)])
    # El tipo 0 apaga el termostato durante el intervalo inactivo en ambos modelos.
    horario("Mando termostato","Modo",[4 if c["modo"] == "libre" else 4*f_mando(c,h) for h in range(24)])
    horario("Consigna fria","Temp",[f_frio(c,h) for h in range(24)])
    obj("Schedule:Constant","Consigna caliente","Temp",c.get("consigna_calor",25 if c["grupo"] in {"Muro","Suelo"} else 18))
    horario("Carga","Frac",[int(c["perfil_carga"] == "continuo" or 8<=h<17) for h in range(24)])

    obj("ZoneControl:Thermostat","Termostato",ZONA,"Mando termostato","ThermostatSetpoint:DualSetpoint","Setpoints")
    obj("ThermostatSetpoint:DualSetpoint","Setpoints","Consigna caliente","Consigna fria")
    obj("ZoneHVAC:EquipmentConnections",ZONA,"Equipamiento","Impulsion","","Aire","Retorno")
    obj("ZoneHVAC:EquipmentList","Equipamiento","SequentialLoad","ZoneHVAC:IdealLoadsAirSystem","Ideal",1,1)
    obj("ZoneHVAC:IdealLoadsAirSystem","Ideal","Disponibilidad","Impulsion","","",50,13,.015,.009,
        "NoLimit","","","NoLimit","","","","","None","","None")
    if c["masa"]=="nodo":
        obj("ZoneCapacitanceMultiplier:ResearchSpecial","C lumped",ZONA,c["C"]/(RHO*CP*VOLUMEN),1,1,1)
    else:
        # El aire mantiene su propia capacidad y el resto está en un elemento separado.
        obj("Material","Masa","MediumRough",.1,1.4,2300,900,.9,.6,.6)
        obj("Construction","Interior pesado","Masa")
        obj("InternalMass","Masa separada","Interior pesado",ZONA,"",(c["C"]-RHO*CP*VOLUMEN)/(.1*2300*900))
        obj("SurfaceProperty:ConvectionCoefficients","Masa separada","Inside","Value",3)

    if c["carga"]:
        obj("ElectricEquipment","Ganancia",ZONA,"Carga","EquipmentLevel",c["carga"],"","",0,c["fraccion_radiante"],0,"Experimental")
    if c["tipo_aire"]=="infiltracion":
        obj("ZoneInfiltration:DesignFlowRate","Infiltracion",ZONA,"Siempre","Flow/Zone",c["caudal"],"","","",1,0,0,0,"Standard")
    if c["tipo_aire"]=="ventilacion":
        obj("ZoneVentilation:DesignFlowRate","Ventilacion",ZONA,"Siempre","Flow/Zone",c["caudal"],"","","","Natural",0,1,1,0,0,0)

    vertices = {
        "Norte": ("Wall", [(L,W,Z),(L,W,0),(0,W,0),(0,W,Z)]),
        "Este": ("Wall", [(L,0,Z),(L,0,0),(L,W,0),(L,W,Z)]),
        "Sur": ("Wall", [(0,0,Z),(0,0,0),(L,0,0),(L,0,Z)]),
        "Oeste": ("Wall", [(0,W,Z),(0,W,0),(0,0,0),(0,0,Z)]),
        "Techo": ("Roof", [(0,W,Z),(0,0,Z),(L,0,Z),(L,W,Z)]),
        "Piso": ("Floor", [(0,0,0),(0,W,0),(L,W,0),(L,0,0)]),
    }
    material("Adiabatico",2,.001)
    temperaturas=epw_horas(epw)
    if any(s["borde"] in ("temperatura","equivalente") for s in c["superficies"].values()):
        path = ruta / "bordes.csv"
        ajuste=c["superficies"].get("Techo",{}).get("alpha",0)/c["he"]
        with path.open("w",newline="") as f:
            csv.writer(f).writerows((t,t+gh*ajuste) for t,gh,_,_ in temperaturas)
        for i,nombre in enumerate(("Exterior horario","Sol aire horario"),1):
            obj("Schedule:File",nombre,"Temp",path.as_posix(),i,0,8760,"Comma","No",60)
            obj("SurfaceProperty:OtherSideCoefficients",nombre,c["he"],0,1,0,0,0,0,nombre,"No",24,0)
    for nombre,(tipo,v) in vertices.items():
        s=c["superficies"].get(nombre)
        construccion, borde, ref, sol, viento = ("Adiabatico","Adiabatic","","NoSun","NoWind")
        if s:
            construccion="Paquete "+nombre
            material(construccion,1/s["u"]-1/c["hi"]-(0 if s["borde"]=="suelo" else 1/c["he"]),s["alpha"])
            if s["borde"]=="suelo":
                borde="Ground"
            elif s["borde"]=="exterior":
                borde,sol,viento="Outdoors","SunExposed","WindExposed"
            else:
                borde,ref="OtherSideCoefficients","Sol aire horario" if s["borde"]=="equivalente" else "Exterior horario"
        obj("BuildingSurface:Detailed",nombre,tipo,construccion,ZONA,"",borde,ref,sol,viento,"",4,*(x for pt in v for x in pt))
        pelicula=["Inside","Value",c["hi"]]
        if borde=="Outdoors" and c["h_fija"]:
            pelicula+=["","","Outside","Value",c["he"]]
        obj("SurfaceProperty:ConvectionCoefficients",nombre,*pelicula)
    if c.get("ventana"):
        v=c["ventana"]
        obj("WindowMaterial:SimpleGlazingSystem","Vidrio",v["u"],v["g"],.60)
        obj("Construction","Ventana","Vidrio")
        obj("FenestrationSurface:Detailed","Ventana","Window","Ventana","Sur","","","",1,4,
            1,0,2,1,0,1,3,0,1,3,0,2)

    salida(partes)
    obj("Output:VariableDictionary","IDF","Name")
    obj("Output:SQLite","Simple")
    return "\n\n".join(partes)+"\n"


def adaptar_historico(texto, variante):
    """Instrumenta el IDF emitido por el generador histórico sin editar ese generador."""
    texto=re.sub(r"(?mi)^Output:Variable,\s*[^;]*;\s*", "", texto)
    texto=re.sub(r"(?mi)^Output:SQLite,\s*[^;]*;\s*", "", texto)
    bloques=[]
    if variante in {"nodo","nodo_analitico","nodo_analitico_continuo"}:
        texto=re.sub(r"(?mi)^InternalMass,\s*[^;]*;\s*", "", texto)
        add(bloques,"ZoneCapacitanceMultiplier:ResearchSpecial","Masa equivalente","Casa",4_500_000/(RHO*CP*121.5),1,1,1)
    if variante in {"nodo_analitico","nodo_analitico_continuo"}:
        add(bloques,"ZoneAirHeatBalanceAlgorithm","AnalyticalSolution","No","No")
    if variante in {"continuo","nodo_analitico_continuo"}:
        texto=re.sub(r"(ZoneHVAC:IdealLoadsAirSystem,\s*Ideal,\s*)climatizacion,",r"\1Siempre,",texto)
    if variante in {"sin_lluvia", "sin_lluvia_peliculas"}:
        texto=re.sub(r"(?mi)(^RunPeriod,\s*[^;]*?),\s*Yes,\s*Yes;",r"\1,\n  No,\n  No;",texto)
    if variante=="sin_lluvia_peliculas":
        for nombre in ("Muro n","Muro s","Muro e","Muro o","Cubierta"):
            add(bloques,"SurfaceProperty:ConvectionCoefficients",nombre,"Inside","Value",8,"","","Outside","Value",20)
    salida(bloques)
    add(bloques,"Output:SQLite","Simple")
    return texto+"\n"+"\n\n".join(bloques)+"\n"
