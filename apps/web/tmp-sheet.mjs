import { chromium } from "@playwright/test";
const [out,h,...f]=process.argv.slice(2);
const b=await chromium.launch({channel:"chrome"});const p=await b.newPage({viewport:{width:1800,height:900}});
const fs=await import("node:fs");
await p.setContent(`<body style="margin:0;display:flex;gap:8px;flex-wrap:wrap;background:#888">${f.map(x=>`<img style="height:${h}px;object-fit:cover;object-position:top" src="data:image/png;base64,${fs.readFileSync(x).toString("base64")}">`).join("")}`);
await p.waitForTimeout(500);await p.screenshot({path:out,fullPage:true});await b.close();
