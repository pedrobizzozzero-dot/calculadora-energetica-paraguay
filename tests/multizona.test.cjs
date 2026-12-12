"use strict";
const { test }=require("node:test");
const assert=require("node:assert/strict");
const {Proyectos,Motor}=require("./cargar.cjs");
for (const fuente of ["data/convencional","src/zonas","src/multizona","src/evaluacion","casos/vivienda-urbana-luque/ambientes"]) require("../"+fuente);
const cerca=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,`${a} ≠ ${b}`);
const nodo=(t,C=90000)=>({t,C,H:0,B:0,frioC:Infinity,calorC:-Infinity,frioW:0,calorW:0});

test("M01 · dos recintos aislados redistribuyen calor sin pérdida",()=>{
  const r=Multizona.paso([nodo(30),nodo(20)],[[{j:1,H:20}],[{j:0,H:20}]],900);
  cerca(r[0].t,25+5/1.4);
  cerca(r[1].t,25-5/1.4);
  cerca(r[0].intercambio+r[1].intercambio,0);
  cerca(r[0].residuo,0); cerca(r[1].residuo,0);
});
test("M02 · caso estacionario reproducido en EnergyPlus",()=>{
  const H=12/(0.5+2/3);
  const r=Multizona.paso([{...nodo(24),B:400,frioC:24,frioW:4000},
    {...nodo(28),B:400,frioC:28,frioW:4000}], [[{j:1,H}],[{j:0,H}]],900);
  cerca(-r[0].W*744/1000,328.2102857143);
  cerca(-r[1].W*744/1000,266.9897142857);
});
test("M03 · el control limita la entrega sensible y registra desvío",()=>{
  const r=Multizona.paso([{...nodo(28,900000),B:1000,frioC:24,frioW:1500}],[[]],900)[0];
  cerca(r.ideal,-5000); cerca(r.W,-1500); cerca(r.t,27.5); cerca(r.desviacion,3.5); cerca(r.residuo,0);
});
test("área neta 100−1, vidrio físico y factor declarado para conjunto",()=>{
  const d=Proyectos.nuevo();
  const m={...d.base.muros[0],area:100};
  const a={...d.base.aberturas[0],area:1,fraccionVidrio:0.50,alcanceSolar:"conjunto"};
  const [g]=Motor.areasNetas([m],[a]);
  assert.equal(g.neto,99);
  assert.equal(g.vidrio,0.5);
  cerca(Motor.solarVidrio(1,Motor.fraccionSolar(a),0.6,1,500),300);
  a.alcanceSolar="vidrio";
  cerca(Motor.solarVidrio(1,Motor.fraccionSolar(a),0.6,1,500),150);
});
test("V02 · caudales equivalentes, ingreso exclusivo y ventilador separado",()=>{
  cerca(Zonas.ren(10,"ls",36),1); cerca(Zonas.ren(36,"m3h",36),1); cerca(Zonas.ren(1,"ach",36),1);
  const r=Zonas.aire({tipo:"mecanica",caudal:10,unidad:"ls",infiltracion:.2,unidadInf:"ach"},36,{});
  assert.deepEqual(r,{higiene:0,mecanica:1,infiltracion:0.2});
  cerca(Zonas.capacidadW(12000,"BTU/h"),3516.852842,1e-5);
});
const luque=LuqueAmbientes();
const reconstruido=Evaluacion.calcular(luque);
test("la reconstrucción multizona conserva geometría y totales mensuales y anuales",()=>{
  const {propuesta,base}=luque;
  const original=Proyectos.nuevo();
  for (const k of ["muros","cubiertas","aberturas"]) cerca(propuesta[k].reduce((a,x)=>a+x.area,0),original.propuesta[k].reduce((a,x)=>a+x.area,0));
  assert.equal(Zonas.areas(luque.proyecto,base).climatizada,39);
  for (const s of [reconstruido.base,reconstruido.propuesta]) {
    cerca(s.zonas.reduce((a,z)=>a+z.intercambio,0),0);
    cerca(s.zonas.reduce((a,z)=>a+z.electricidad,0),s.anual.consumo.refrigeracion+s.anual.consumo.calefaccion);
    cerca(s.meses.reduce((a,m)=>a+m.total,0),s.anual.total);
    cerca(s.zonas.find(z=>z.nombre==="Baño y circulación").electricidad,0);
    assert.ok(s.residuoMaxW<1e-4);
  }
  assert.throws(()=>Motor.areasNetas([propuesta.muros[0],propuesta.muros[0]],[]),/repetido/);
  const dup=structuredClone(propuesta);
  dup.particiones.push(dup.particiones[0]);
  assert.throws(()=>Zonas.validar(luque.proyecto,dup,luque.biblioteca),/duplicada/);
});
test("un ambiente interior con equipos independientes recibe ganancias y otro queda flotante",()=>{
  const d=Proyectos.nuevo();
  const p=d.proyecto;
  Object.assign(p,{modoTermico:"ambientes",tipoComparacion:"personalizado",ambientes:[
    {...Zonas.nuevaHabitacion("int","Interior"),area:12,ocupantes:0,piso:0},
    {...Zonas.nuevaHabitacion("vec","Recinto libre"),area:10,ocupantes:0,piso:0},
  ]});
  for (const e of [d.base,d.propuesta]) {
    e.muros=[]; e.aberturas=[]; e.cubiertas=[]; e.luces=[];
    e.equipos=[{nombre:"Carga de prueba",cantidad:1,potencia:300,perfil:"continuo",anual:null,eficiencia:1,fuenteEnergia:"electricidad",calor:1,ambiente:"int"}];
    e.higiene=0; e.infiltracion=0;
    e.particiones=[{nombre:"Tabique",origen:"int",destino:"vec",area:10,u:1.5,sistema:"",aireLs:0}];
    e.climas=[{...Zonas.nuevoClima("uno","int",p),unidad:"kW",capacidad:.10,inicio:18,horas:6},
      {...Zonas.nuevoClima("dos","int",p),unidad:"kW",capacidad:.06,inicio:0,horas:3}];
  }
  assert.equal(Zonas.areas(p,d.base).climatizada,12);
  const r=Evaluacion.calcular(d).base;
  assert.ok(r.zonas[0].horasInsatisfechas>0);
  assert.ok(r.zonas[0].frio>0);
  assert.ok(r.zonas[0].frioIdeal>r.zonas[0].frio);
  assert.ok(r.zonas[0].picoDemandaW>r.zonas[0].capacidadW);
  assert.equal(r.zonas[0].equipos,2);
  assert.equal(r.zonas[1].electricidad,0);
  assert.ok(r.zonas[1].intercambio>0);
});

test("dos dormitorios con igual área y diferentes ventanas y orientaciones tienen cargas distintas",()=>{
  const d=Proyectos.nuevo(), p=d.proyecto;
  Object.assign(p,{modoTermico:"ambientes",tipoComparacion:"personalizado",ambientes:[
    {...Zonas.nuevaHabitacion("este","Dormitorio Este"),area:14,ocupantes:0},
    {...Zonas.nuevaHabitacion("oeste","Dormitorio Oeste"),area:14,ocupantes:0},
  ]});
  for (const e of [d.base,d.propuesta]) {
    e.muros=[0,1].map(i=>({...e.muros[0],id:p.ambientes[i].id,ambiente:p.ambientes[i].id,azimut:i?270:90,area:12}));
    e.aberturas=[0,1].map(i=>({...e.aberturas[0],muro:p.ambientes[i].id,area:i?3:1}));
    e.equipos=[]; e.luces=[]; e.cubiertas=[];
    e.climas=p.ambientes.map(a=>({...Zonas.nuevoClima(a.id,a.id,p),ambiente:a.id,horas:24}));
  }
  const [este,oeste]=Evaluacion.calcular(d).propuesta.zonas;
  assert.equal(este.area,oeste.area);
  assert.notEqual(este.frioIdeal,oeste.frioIdeal);
  assert.equal(este.horasProgramadas,8760);
  assert.equal(Zonas.envolventeAmbiente(d.propuesta,"oeste").aberturas[0].area,3);
});

test("identidades y turnos de cada equipo permanecen al guardar, cambiar capacidad y compartir",()=>{
  const d=LuqueAmbientes(), p=d.proyecto;
  const [a,b]=p.ambientes;
  assert.notEqual(a.area,b.area);
  for (const e of [d.base,d.propuesta]) {
    e.climas=[{...Zonas.nuevoClima("turno-lunes",b.id,p),ambiente:a.id,capacidad:9000,dias:[1],inicio:22,horas:5},
      {...Zonas.nuevoClima("turno-diurno",a.id,p),ambiente:b.id,capacidad:18000,dias:[1,3,5],inicio:9,horas:4,
        unidadFrio:"EER (Btu/Wh)",eficienciaFrio:12}];
  }
  const ida=Proyectos.abrir(JSON.stringify(Proyectos.empaquetar(d))).estado;
  const [turno,diurno]=ida.propuesta.climas;
  assert.equal(turno.ambiente,a.id);
  assert.equal(diurno.ambiente,b.id);
  cerca(Zonas.copFrio(diurno),12/3.41214163312794);
  assert.equal(Zonas.activa(turno,1,2),true);
  assert.equal(Zonas.activa(turno,1,1),false);
  const r=Evaluacion.calcular(ida).propuesta;
  assert.notEqual(r.zonas[0].capacidadW,r.zonas[1].capacidadW);
  assert.notEqual(r.zonas[0].horasProgramadas,r.zonas[1].horasProgramadas);
  ida.proyecto.ambientes[0].grupo=ida.proyecto.ambientes[1].grupo="Grupo de prueba";
  ida.propuesta.climas[1].habilitado=ida.base.climas[1].habilitado=false;
  const grupos=Evaluacion.calcular(ida).propuesta;
  const grupo=grupos.zonas.find(z=>z.nombre==="Grupo de prueba");
  assert.equal(grupo.area,a.area+b.area);
  assert.equal(grupo.equipos,1);
  cerca(grupo.capacidadW,Zonas.capacidadW(9000,"BTU/h"));
  cerca(grupo.electricidad,grupos.anual.consumo.refrigeracion+grupos.anual.consumo.calefaccion);
  cerca(Zonas.areas(ida.proyecto,ida.propuesta).climatizada,grupo.area);
});
test("terreno incluye planta baja y respeta cero explícito; los grupos suman área una vez",()=>{
  const p={altura:2.7,ambientes:[
    {...Zonas.nuevaHabitacion("a","Sala"),grupo:"social",area:20,piso:0},
    {...Zonas.nuevaHabitacion("b","Cocina"),grupo:"social",area:10},
    {...Zonas.nuevaHabitacion("c","Dormitorio"),planta:2,area:12},
  ]};
  assert.equal(Zonas.areas(p,{climas:[]}).piso,10);
  assert.equal(Zonas.agrupar(p)[0].area,30);
});
test("JSON V0.3 preserva zonas y equipos y reabre archivos V0.2",()=>{
  const copia=Proyectos.abrir(JSON.stringify(Proyectos.empaquetar(luque)));
  assert.equal(copia.motorOrigen,Multizona.version);
  cerca(Evaluacion.calcular(copia.estado).propuesta.anual.total,reconstruido.propuesta.anual.total);
  const original=Proyectos.abrir(JSON.stringify(Proyectos.empaquetar(Proyectos.nuevo())));
  assert.equal(original.motorOrigen,Motor.version);
  cerca(Evaluacion.calcular(original.estado).base.anual.total,3908.609720576931);
});
test("estándar conserva contactos sin exigirlos y permite volver al balance anterior",()=>{
  const d=LuqueAmbientes();
  assert.equal(Zonas.modalidad(d),"avanzada");
  assert.equal(Evaluacion.nuevoProyecto().proyecto.modoParticiones,"estandar");
  d.proyecto.modoParticiones="estandar";
  const r=Evaluacion.calcular(d);
  const copia=Proyectos.abrir(JSON.stringify(Proyectos.empaquetar(d))).estado;
  assert.equal(copia.proyecto.modoParticiones,"estandar");
  for (const k of ["base","propuesta"]) {
    assert.deepEqual(copia[k].particiones,luque[k].particiones);
    assert.ok(r[k].zonas.every(z=>z.intercambio===0));
    assert.ok(r[k].residuoMaxW<1e-4);
    delete d[k].particiones;
  }
  const sin=Evaluacion.calcular(d);
  copia.proyecto.modoParticiones="avanzada";
  const con=Evaluacion.calcular(copia);
  for (const k of ["base","propuesta"]) {
    cerca(r[k].anual.total,sin[k].anual.total);
    cerca(con[k].anual.total,reconstruido[k].anual.total);
    assert.ok(Math.abs(con[k].anual.total-r[k].anual.total)>1);
  }
});
test("un contacto incompleto inactivo no bloquea el estándar",()=>{
  const d=LuqueAmbientes();
  d.propuesta.particiones=[{}];
  d.proyecto.modoParticiones="estandar";
  Zonas.validar(d.proyecto,d.propuesta,d.biblioteca);
  d.proyecto.modoParticiones="avanzada";
  assert.throws(()=>Zonas.validar(d.proyecto,d.propuesta,d.biblioteca),/distintos/);
});
