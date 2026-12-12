"use strict";
const fs=require("node:fs");
const tinta="#061b15",verde="#4c7416",lima="#94bf26",azul="#117991",suave="#f6f7f1",ocre="#b35c20";
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const line=(x,y,X,Y,c=tinta,w=2)=>`<path d="M${x} ${y} L${X} ${Y}" stroke="${c}" stroke-width="${w}"/>`;
const text=(x,y,t,size=18,c=tinta,a="middle")=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="600" fill="${c}" text-anchor="${a}">${t}</text>`;
function guardar(nombre,h,contenido){
  fs.writeFileSync("recursos/"+nombre+".svg",`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 ${h}" font-family="Arial,sans-serif">${rect(0,0,940,h,suave,18)}${contenido}</svg>`);
}
for(const hv of [false,true]){
  let s=rect(90,85,600,480,"#d5e9da");
  const zonas=[[90,85,240,240,"#dee9af"],[330,85,120,120,"#c8e3f6"],[90,325,240,240,"#ffe6bf"],[330,445,360,120,"#e3dbf1"]];
  for(const [i,[x,y,w,h,c]] of zonas.entries())s+=rect(x,y,w,h,hv?(i%2?"#e1e6e5":"#d5e9da"):c);
  s+=line(330,85,330,565)+line(90,325,330,325)+line(330,205,450,205)+line(450,85,450,205)+line(330,445,690,445);
  for(const [i,[x,y,t,a]] of [[210,196,"Dormitorio principal",16],[390,139,"Baño",4],[210,430,"Dormitorio secundario",16],[513,303,"Cocina · sala · estar · comedor",32],[510,498,"Lavadero",12]].entries()){
    s+=text(x,y,t)+text(x,y+27,hv?["18.000 BTU/h","Sin equipo","12.000 BTU/h","24.000 BTU/h","Sin equipo"][i]:a+" m²",17,verde);
  }
  s+=line(90,85,690,85,verde,9)+line(690,85,690,565,ocre,9)+line(90,565,690,565,"#645180",9)+line(90,85,90,565,"#2f5465",9);
  const huecos=[[142,85,242,85],[90,154,90,204],[370,85,400,85],[165,565,255,565],[521,85,621,85],[690,125,690,305],[690,481,690,531],[373,565,413,565],[690,350,690,410],[532,565,586,565]];
  for(const [i,h] of huecos.entries())s+=line(...h,"white",14)+line(...h,i<8?azul:"#d47715",6);
  s+=text(390,30,"10,00 m")+line(90,40,690,40)+text(210,69,"4 m")+text(390,69,"2 m")+text(570,69,"4 m")+
  text(210,603,"4 m")+text(510,603,"6 m")+text(44,210,"4 m")+text(44,450,"4 m")+text(724,261,"6 m")+text(724,510,"2 m")+
  text(837,76,"N",26)+`<path d="M837 90 L810 166 L837 150 L864 166 Z" fill="${tinta}"/>`+text(837,204,"8,00 m",23)+text(837,228,"de fondo",16);
  for(const [i,[nombre,c]] of [["Norte",verde],["Este",ocre],["Sur","#645180"],["Oeste","#2f5465"],["Ventana",azul],["Puerta","#d47715"]].entries()){
    const y=285+i*39;
    s+=line(775,y,805,y,c,7)+text(817,y+6,nombre,16,tinta,"start");
  }
  guardar(hv?"clima":"planta",630,s);
}
guardar("fachada",340,rect(90,67,380,256,"#dbe8c2")+rect(185,128,190,95,azul)+text(280,183,"2,00 m²",25,"white")+
  line(90,48,470,48)+text(280,36,"4,00 m")+line(67,67,67,323)+`<text transform="translate(52 194) rotate(-90)" text-anchor="middle" font-size="19">2,70 m</text>`+
  text(707,75,"Dormitorio principal · Norte",23)+text(707,137,"4,00 × 2,70 = 10,80 m²",25)+text(707,173,"Superficie bruta",18,verde)+
  text(707,240,"10,80 − 2,00 = 8,80 m²",25)+text(707,276,"Superficie opaca neta",18,verde));
guardar("wwr",210,text(40,44,"97,20 m² de fachada exterior",23,tinta,"start")+rect(40,74,860,46,verde)+rect(40,74,113.25,46,azul)+rect(153.25,74,33.62,46,ocre)+text(40,156,"Ventanas 12,80 m²",18,azul,"start")+text(372,156,"Puertas 3,80 m²",18,ocre)+text(900,156,"Opaco 80,60 m²",18,verde,"end")+text(40,191,"WWR = 12,80 / 97,20 × 100 = 13,17 %",20,tinta,"start"));
guardar("capas",214,rect(38,44,42,132,"#c4d8db")+rect(80,44,245,132,"#d7eda0")+rect(325,44,327,132,"#edcba3")+rect(652,44,43,132,"#c4d8db")+
 text(60,27,"Interior",16)+text(669,27,"Exterior",16)+text(202,104,"EPS",26)+text(202,136,"50 mm",19)+text(489,104,"R equivalente",23)+text(489,135,"0,3315 m²·K/W",19)+text(814,105,"U = 0,529",25,verde)+text(814,134,"W/(m²·K)",19)+text(59,200,"Rsi",16)+text(672,200,"Rse",16));
guardar("vinculo",145,["Dormitorio principal","Muro norte","Ventana","Split"].map((t,i)=>rect(20+i*233,23,195,98,i===0?tinta:"#dfedc4",10)+text(117+i*233,62,t,17,i?tinta:"white")+text(117+i*233,94,["16 m²","10,80 m²","2,00 m²","18.000 BTU/h"][i],18,i?verde:"#c5e778")+(i<3?text(234+i*233,83,i===2?"+":"→",28):"")).join(""));
