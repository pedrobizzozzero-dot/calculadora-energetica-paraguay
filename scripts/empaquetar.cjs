"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname,"..");
const leer = archivo => fs.readFileSync(path.join(root,archivo),"utf8");
const destino = process.argv[2];
if (!destino) throw new Error("Indicar el destino de Calculadora.html.");
const standalone = leer("index.html")
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>"<style>\n"+leer(f)+"</style>")
  // Los scripts clásicos insertados al final del body conservan el orden de carga.
  .replace(/\s*<script defer src="[^"]+"><\/script>/g,"")
  .replace("</body>", () => [...leer("index.html").matchAll(/<script defer src="([^"]+)"><\/script>/g)]
    .map(([,f])=>"<script>\n"+leer(f).replaceAll("</script", "<\\/script")+"</script>")
    .join("\n")+"\n</body>");
const recurso=(nombre,mime)=>"data:"+mime+";base64,"+fs.readFileSync(path.join(root,"recursos",nombre)).toString("base64");
const licencia=leer("recursos/OFL.txt").replace(/[ \t]+$/gm,"");
const integrar=s=>s.replace(/(?:\.\.\/)?recursos\/([\w-]+\.(png|svg|woff2))/g,
  (_,nombre,ext)=>recurso(nombre,{png:"image/png",svg:"image/svg+xml",woff2:"font/woff2"}[ext]));
require("../src/ayuda.js");
const guia=globalThis.ManualUsuario.html();
const imagenes=Object.fromEntries([...guia.matchAll(/src="recursos\/([\w-]+\.(?:png|svg))"/g)].map(([,f])=>[f,integrar("recursos/"+f)]));
const aviso="<script type='text/plain' id='licencia'>"+licencia+"</script>";
for(const id of Object.keys(ManualUsuario.docs)){
  fs.writeFileSync(path.join(root,id+".html"),integrar(ManualUsuario.html(id).replace("<body>",()=>"<body>"+aviso)));
}
// Los dos anexos son también consultables fuera del manual.
const manual=ManualUsuario.html("manual-usuario");
const hojas=[...manual.matchAll(/<section class="hoja">.*?<\/section>/gs)];
for(const [nombre,i] of [["glosario",-2],["referencias",-1]]){
  const hoja=hojas.at(i)[0].replace(/<h2>\d+　/,"<h2>");
  const titulo=hoja.match(/<h2>(.*?)<\/h2>/)[1];
  const anexo=manual.replace(ManualUsuario.docs["manual-usuario"],()=>'<div class="guia">'+hoja+'</div>')
    .replace("<body>",()=>"<body>"+aviso).replace("<title>Manual de usuario</title>","<title>"+titulo+"</title>");
  fs.writeFileSync(path.join(root,"documentacion",nombre+".html"),integrar(anexo));
}
fs.writeFileSync(destino,integrar(standalone.replace("</head>",()=>aviso+"<script>globalThis.ImagenesGuia="+JSON.stringify(imagenes)+"</script></head>")));
