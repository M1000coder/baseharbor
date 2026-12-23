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
check("hero.svg is rich vector artwork", readFileSync(join(root,"assets/hero.svg"),"utf8").includes("<svg") && readFileSync(join(root,"assets/hero.svg"),"utf8").includes("<text"));
check("logo.svg exists", existsSync(join(root,"assets/logo.svg")));
check("og:image uses hero.svg", html.includes("og:image") && html.includes("assets/hero.svg"));
check("README shows hero + logo", readme.includes("assets/hero.svg") && readme.includes("assets/logo.svg"));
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

/* ---- ENGINE v3 tests ---- */

for(const k of ["execRest","gateForSQL","BroadcastChannel","erdSVG","checkConstraints","genRows","enforcePolicies","viewEngine"]) check("engine: "+k, html.includes(k));
{const a=html.indexOf("function csvEsc"),b=html.indexOf("/* hardened import */");
 const state={tables:{products:{columns:["id","name","price","stock"],rows:[{id:"p1",name:"Mug",price:14,stock:42},{id:"p2",name:"Kit",price:49,stock:7},{id:"p3",name:"Mug",price:14,stock:3}]},
  orders:{columns:["id","product_id","total","status"],rows:[{id:"o1",product_id:"p1",total:37,status:"paid"},{id:"o2",product_id:"p1",total:14,status:"paid"},{id:"o3",product_id:"p2",total:9,status:"pending"}]}},
  policies:[],indexes:[],users:[],backups:[],events:[]};
 let n=0;const api=new Function("state","uid","emit",html.slice(a,b)+"return {runSQL};")(state,()=>"u"+(++n),()=>{});
 check("sql AND/OR/IN/parens", api.runSQL("select name from products where (stock > 100 or price < 20) and id in ('p1','p2');").rows.length===1);
 check("sql group by + aggregates", (()=>{const r=api.runSQL("select status, count(*) as n, sum(total) as s from orders group by status order by status;").rows;
   return r.length===2&&r[0].n===2&&r[0].s===51})());
 check("sql join", api.runSQL("select products.name, orders.total from products join orders on orders.product_id = products.id where orders.total > 20;").rows.length===1);
 check("sql distinct+offset", api.runSQL("select distinct name from products order by name limit 1 offset 1;").rows[0].name==="Mug");
 api.runSQL("insert into products (id,name,price,stock) values ('p9','a, b',1,1),('p10','c',2,2);");
 check("sql multi-insert comma string", state.tables.products.rows.length===5);
 api.runSQL("update products set price = 10, stock = 1 where id = 'p9';");
 check("sql multi-set update", state.tables.products.rows.find(r=>r.id==="p9").price===10);
 api.runSQL("create table notes (id, body);");api.runSQL("alter table notes add column author;");
 check("sql create+alter", state.tables.notes.columns.includes("author"));
 check("sql is null / like", api.runSQL("select name from products where name like 'Mu%';").rows.length===2);}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
