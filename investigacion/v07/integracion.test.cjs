"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
require("../../tests/cargar.cjs");
for(const f of ["data/convencional","src/zonas","src/evaluacion","data/plantillas","casos/vivienda-urbana-luque/ambientes","src/fachadas","src/multizona"])require("../../"+f);
for(const f of ["red07","materiales","cielo","preparar","adaptador"])require("./"+f);
const igual=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,[a,b].join(" frente a "));
test("Conductancias con ambas películas, sin duplicar masa ni resistencia residual",()=>{
 for(const s of BibliotecaOriginal.sistemas){
  const c=Experimental07.sistema(s,BibliotecaOriginal,s.id.includes("techo")?"techo":"muro",new Set());
  igual(1/(s.rsi+s.rse+c.reduce((a,x)=>a+(x.r??x.d/x.k),0)),Motor.transmitancia(s,BibliotecaOriginal.materiales));
  assert.ok(c.some(x=>x.rho>0&&x.cp>0));
 }
});
test("Transmisión sin ganancia artificial ni incidencia nocturna",()=>{
 for(let i=0;i<=100;i++)for(const u of [1,2.8,4,5.7]){
  const t=Red07.tau(u,i/100);assert.ok(t>=0&&t<=i/100);
 }
 const l=Red07.luz({sol:{z:-1,n:.5,e:0},ghi:0,dni:850,dhi:0,dia:1},Solar.normal(0,90),Red07.variantes.C2,.2);
 igual(l.total,0);igual(l.haz,0);
});
test("Euler implícito con intercambio de aire y tabique, flujos opuestos y capacidad limitada",()=>{
 const H=8/(.25+.26)+1.2*1006*.025,C=1.2*1006*60;
 const a={t:32,C,H:0,B:0,frioW:0,calorW:0,frioC:Infinity,calorC:-Infinity};
 const en=[[{j:1,H}],[{j:0,H}]];
 const [u,v]=Multizona.paso([a,{...a,t:22}],en,900);
 igual(u.t+v.t,54);igual(u.t-v.t,10/(1+1800*H/C));igual(u.intercambio,-v.intercambio);
 const [w]=Multizona.paso([{...a,frioW:100,frioC:24},{...a,t:22}],en,900);
 igual(w.W,-100);assert.ok(w.desviacion>0);igual(w.residuo,0);
});
test("Red C2 en equilibrio y descarga con suelo. Cierre por intervalo",()=>{
 const z={id:"uno",V:60,caras:[{tipo:"piso",area:20,ri:.17,capas:[{d:.08,k:1.75,rho:2300,cp:1000}]}],vidrio:[]};
 const red=Red07.red([z],[[]],Red07.variantes.C2);
 const t={turno:{frioW:0,calorW:0,frioC:Infinity,calorC:-Infinity},gan:0,H:0,suelo:25,rad:0};
 const paso=()=>Red07.paso(red,{te:25},[t],900)[0];
 igual(paso().t,25);
 t.suelo=12;
 for(let i=0;i<48;i++){
  const a=paso();assert.ok(a.t>12&&a.t<25);igual(a.residual,0);
 }
});
test("Activar y desactivar un enlace no cambia las superficies del proyecto",()=>{
 const d=Fachadas.ejemplo(),p=d.proyecto,e=d.propuesta;
 e.particiones=[{id:"x",origen:p.ambientes[0].id,destino:p.ambientes[1].id,area:8,u:1.8,aireLs:25}];
 const preparar=()=>Experimental07.preparar(p,e,d.biblioteca,new Set());
 const a=preparar();assert.equal(a.enlaces.flat().length,0);
 p.modoParticiones="avanzada";
 const b=preparar();assert.equal(b.enlaces.flat().length,2);
 igual(b.enlaces.flat()[0].H,8*1.8+1.2*1006*.025);
 assert.deepEqual(a.zonas,b.zonas);assert.equal(e.particiones.length,1);
});
test("Los tres JSON históricos conservan versión, horarios, consumos ajenos al clima y proyectos originales",()=>{
 for(const [id,d] of [["vivienda80",Fachadas.ejemplo()],["luque-zonas",LuqueAmbientes()],["luque-unica",Proyectos.nuevo()]]){
  const src=JSON.stringify(d),json=JSON.stringify(Proyectos.empaquetar(d));
  const r=Experimental07.comparar(json);
  const ref=require("./resultados/"+id+".json");
  igual(r.nuevo.pct,ref.nuevo.pct);
  for(const k of ["base","propuesta"]){
   const a=r.viejo[k],b=r.nuevo[k];
   assert.equal(b.meses.length,12);assert.ok(b.max<1e-6);
   igual(a.anual.total-a.anual.clima,b.anual.otros);
   igual(b.anual.intercambio,0);
   b.meses.forEach((x,i)=>igual(x.otros,a.meses[i].total-a.meses[i].clima));
   const original=Evaluacion.calcular(d)[k];
   if(original.zonas)igual(b.anual.programadas,original.zonas.reduce((s,x)=>s+x.horasProgramadas,0));
  }
  assert.equal(JSON.stringify(d),src);
 }
});
test("Se rechaza la aplicación accidental de otro cielo a un archivo sin correspondencia",()=>{
 assert.throws(()=>Experimental07.meteorologia({meses:[],sha256EPW:"otro"}),/infrarroja/);
});
