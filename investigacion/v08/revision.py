from plan08 import *
from comparar import leer,guardar
filas="""C-01|Parcial|En P1500 la brecha pasa de 249 h horarias a 231 h por paso y 33,5 h en el control seco.|servicio15.csv|Verificar curvas de equipo y sensores.
C-02|Acotada|D2 conserva el cambio de signo. La variante diurna reproduce el sentido de la mejora.|flujos.csv|Comprobar con medición si el techo define la decisión.
C-03|Propuesta|Se separan operación, servicio común sin límite y referencia normativa futura.|CONVENCIONAL.md|Definir servicio elegible por uso.
A-01|Avance|El ideal se calcula en trayectoria independiente y se preservan cambios de ambos signos.|servicio15.csv|Distinguir déficit instantáneo y diferencia anual.
A-02|En estudio|Balance auxiliar de humedad en tres estaciones con seis variantes por caso.|humedad.csv|Calibrar SHR y potencia total con ensayos.
A-03|Abierta|N35 y R2b incumplen ahorro en kWh en los dos motores.|pares.csv|Obtener datos ópticos y validar reparto.
A-04|Parcial|Se repiten 80 m² y Luque como regresión de proyectos.|proyectos.csv|Reunir planos de referencia y medición.
A-05|Parcial|Cada familia cambia una medida física. No se suman efectos.|pares.csv|Contrastar paquetes y su interacción.
A-06|Pendiente|Luque de una zona conserva 39/45 y potencia ideal.|INFORME.md|Separar áreas en evaluaciones nuevas.
A-07|Avance|Nueve sistemas por capas con capacidad derivada de masa y calor específico.|materiales.csv|Ensayar piezas huecas y acabados locales.
A-08|Evaluada|Elección C2 registrada antes de simular R1 a R4, con ambos modelos informados.|SELECCION.md|Revisar externamente el alcance.
M-01|Parcial|Se distinguen resistencias nominales y coeficientes dinámicos.|DICCIONARIO.md|Verificar exposición y viento.
M-02|Avance|Advertencia de cobertura parcial y contacto sin obligar a cargar tabiques.|residencial.js|Medir mezcla por puertas y validar horarios.
M-03|Abierta|La potencia total disponible puede limitar la parte sensible.|estratos.csv|Vincular eficiencia a condición de ensayo y carga.
M-04|Diferida|Se mantiene 18 W por luminaria y factor 1 en la referencia.|CONVENCIONAL.md|Comparar flujo luminoso útil.
M-05|Diferida|Se identifica la diferencia entre ducha de referencia y mezcla nacional de energéticos.|CONVENCIONAL.md|Medir caudales y fuente de ACS.
M-06|Pendiente|Se conserva el horario meteorológico para reproducibilidad.|INFORME.md|Establecer una conversión única.
M-07|Avance|Se usan tres estaciones sin atribuir cobertura nacional.|matriz.csv|Estratificar y validar regiones.
M-08|Parcial|Piso por capas contra borde impuesto. Persiste aproximación por U.|biblioteca08.js|Investigar perímetro y suelo húmedo si son determinantes.
M-09|Avance|39 referencias, auditoría temporal y seis regresiones nuevas.|auditar.py|Conservar ensayos analíticos y trazabilidad.
B-01|Registrada|Se preserva la tabla anterior sin corregir retrospectivamente.|DICCIONARIO.md|Rectificar en edición documental de origen.
B-02|Avance|Cierre e indicadores se comprueban con sumas de meses y usos.|auditar.py|Revisar tablas anteriores en edición futura.
B-03|Registrada|Se distingue el manual histórico de la guía V0.8.|README.md|Confirmar enlaces antes de distribuir.
B-04|Parcial|La humedad modifica la respuesta de EP. C2 conserva aire de propiedades fijas.|HUMEDAD.md|Separar variación de densidad y capacidad.
B-05|Avance|Fuentes, selección, entradas, ensayos y paquete identificados.|README.md|Archivar devolución y versión revisada.""".splitlines()
def tabla():
    anterior=leer(V7/'respuesta-25.csv')
    assert len(anterior)==len(filas)==25
    for x,l in zip(anterior,filas):
        i,s,e,f,t=l.split('|')
        if (ROOT/'resultados'/f).exists():f='resultados/'+f
        assert i==x['ID'] and (ROOT/f).exists(),(i,f)
        x.update(estado08=s,evidencia08=e,archivo08=f,siguiente08=t)
    guardar(ROOT/'respuesta-25.csv',anterior)
    lineas=(ROOT/'CONVENCIONAL.md').read_text(encoding='utf8').splitlines()
    r=[[x.strip() for x in l[1:-1].split('|')] for l in lineas if l.startswith('|') and '---' not in l]
    guardar(ROOT/'referencia.csv',[dict(zip(r[0],x,strict=True)) for x in r[1:]])
if __name__=='__main__':tabla()
