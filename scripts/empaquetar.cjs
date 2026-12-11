"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname,"..");
const leer = archivo => fs.readFileSync(path.join(root,archivo),"utf8");
const destino = process.argv[2];
if (!destino) throw new Error("Indicá el destino de Calculadora.html.");
const standalone = leer("index.html")
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>"<style>\n"+leer(f)+"</style>")
  // Los scripts clásicos insertados al final del body conservan el orden de carga.
  .replace(/\s*<script defer src="[^"]+"><\/script>/g,"")
  .replace("</body>", () => [...leer("index.html").matchAll(/<script defer src="([^"]+)"><\/script>/g)]
    .map(([,f])=>"<script>\n"+leer(f).replaceAll("</script", "<\\/script")+"</script>")
    .join("\n")+"\n</body>");
fs.writeFileSync(destino,standalone);
