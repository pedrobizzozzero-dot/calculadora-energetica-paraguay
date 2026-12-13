"use strict";
require("./materiales.js");
const fs=require("node:fs"),path=require("node:path");
const rows=[["material","d_m","lambda_W_mK","rho_kg_m3","cp_J_kgK","R_m2K_W","C_J_m2K","alfa_expuesta","epsilon_expuesta","rho_min","rho_max","cp_min_ensayo","cp_max_ensayo","origen","uso"]];
for(const [id,[d,k,rho,cp,min,max,fuente]] of Object.entries(Materiales07)){
 const exp=!["madera","piso"].includes(id);
 const uso=["eps","eps-equivalente","ladrillo","mortero"].includes(id)?"Predeterminado por identificador":(["losa","madera","piso"].includes(id)?"Equivalencia experimental":"Referencia para composición explícita");
 rows.push([id,d,k,rho,cp,d/k,d*rho*cp,exp?"según acabado":"",exp?"ficha o 0.90":"",min,max,Math.round(.9*cp),Math.round(1.1*cp),fuente,uso]);
}
fs.writeFileSync(path.join(__dirname,"materiales.csv"),rows.map(x=>x.join(",")).join("\n")+"\n");
