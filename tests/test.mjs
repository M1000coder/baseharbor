import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log((ok ? "✓" : "✗") + " " + name); };
for (const f of ["index.html","README.md","LICENSE","docs/PARITY_AND_LIMITS.md","assets/logo.svg","tests/test.mjs"])
  check("exists " + f, existsSync(join(root, f)));
const html = readFileSync(join(root, "index.html"), "utf8");
const readme = readFileSync(join(root, "README.md"), "utf8");
const license = readFileSync(join(root, "LICENSE"), "utf8");
const logo = readFileSync(join(root, "assets/logo.svg"), "utf8");
check("MIT license", license.includes("MIT License") && license.includes("Permission is hereby granted"));
check("logo is svg", logo.trim().startsWith("<svg"));
check("readme has quick start + limits + roadmap", /Quick start/.test(readme) && /Honest limits/.test(readme) && /Roadmap/.test(readme));
check("self-contained: no external script/style", !/<script[^>]+src=/.test(html) && !/<link[^>]+rel="stylesheet"/.test(html));
check("localStorage persistence", html.includes("localStorage"));
check("import/export JSON", html.includes("exportJSON") && html.includes("importJSON"));
check("search + filter UI", html.includes('id="search"') && html.includes('id="filter"') || html.includes("eventFilter") || html.includes("roleFilter"));
check("stats + empty states", html.includes("stats") && html.includes("empty"));
check("responsive + accessibility", html.includes("@media") && html.includes("aria-label"));
for (const k of ["viewTables", "viewAuth", "viewStorage", "viewRealtime", "viewApi", "viewPolicies", "exportJSON", "importJSON", "emit", "localStorage"]) check("key function/feature: " + k, html.includes(k));

/* ---- Pro upgrade checks ---- */
import { readFileSync as _rf } from "node:fs";
const pngSize=f=>{const b=_rf(join(root,f));return b.subarray(1,4).toString()==="PNG"?[b.readUInt32BE(16),b.readUInt32BE(20)]:null};
check("hero.png 1600x900", JSON.stringify(pngSize("assets/hero.png"))==="[1600,900]");
check("logo.png 512x512", JSON.stringify(pngSize("assets/logo.png"))==="[512,512]");
check("social-preview.png 1280x640", JSON.stringify(pngSize("assets/social-preview.png"))==="[1280,640]");
check("README shows hero + logo", readme.includes("assets/hero.png") && readme.includes("assets/logo.png"));
check("CSP + og:image", html.includes("Content-Security-Policy") && html.includes("og:image"));
check("no external resources", !/(src|href)="https?:\/\//.test(html));
const allText=html+readme+license+logo;
check("no secrets", !new RegExp(["sk-"+"[A-Za-z0-9]{20,}","ghp_"+"[A-Za-z0-9]{20,}","AKIA"+"[0-9A-Z]{16}","PRIV"+"ATE KEY"].join("|"),"i").test(allText));
check("no personal data", !new RegExp(["Osc"+"ar","M1000"+"coder","osc"+"ar"+"fauv"+"arque"].join("|"),"i").test(allText));
check("hardened import", html.includes("2_000_000") && html.includes("__proto__"));

for(const k of ["runSQL","viewSQL","viewSchema","viewOps","policyDecision","healthChecks","parseCSV","ddl","backups"]) check("pro: "+k, html.includes(k));
check("storage delete-by-name fix", html.includes("findIndex(x=>x.name===b.dataset.delfile)"));
check("api delete safety fix", html.includes("filter required: column=value"));
{const a=html.indexOf("function csvEsc"),b=html.indexOf("/* hardened import */");
 check("sql engine extractable",a>0&&b>a);
 const state={tables:{products:{columns:["id","name","price","stock"],rows:[{id:"p1",name:"Mug",price:14,stock:42},{id:"p2",name:"Kit",price:49,stock:7}]}},
  policies:[{table:"products",action:"select",role:"public",enabled:true}],indexes:[],users:[],backups:[],events:[]};
 let n=0;const api=new Function("state","uid","emit",html.slice(a,b)+"return {runSQL,parseCSV,toCSV,policyDecision,ddl};")(state,()=>"u"+(++n),()=>{});
 check("sql select where+order", api.runSQL("select name from products where stock > 10 order by price desc;").rows.length===1);
 check("sql count", api.runSQL("select count(*) from products;").rows[0].count===2);
 api.runSQL("insert into products (id, name, price, stock) values ('p3', 'Poster', 19, 5);");
 check("sql insert", state.tables.products.rows.length===3);
 let threw=false;try{api.runSQL("delete from products;")}catch{threw=true}
 check("sql delete without WHERE refused", threw && state.tables.products.rows.length===3);
 check("sql update with WHERE", api.runSQL("update products set stock = 40 where id = 'p1';").rows[0].updated===1 && state.tables.products.rows[0].stock===40);
 check("policy allow public select", api.policyDecision("products","select","public").allow===true);
 check("policy deny-by-default delete", api.policyDecision("products","delete","public").allow===false);
 check("ddl has table + RLS", api.ddl().includes("create table public.products") && api.ddl().includes("enable row level security"));
 check("csv round-trip", api.parseCSV(api.toCSV(state.tables.products)).length===4);}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
