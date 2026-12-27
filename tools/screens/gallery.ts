import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { hasPicture, readJson, type ShotRecord } from "./run-files.ts";

/**
 * Writes `index.html` of a run from the records under `shots/`: every client's shots (the web's
 * phone and desktop, the app's), one row per screen with its shots side by side, grouped by area.
 * An app screen is in the row of the web route it names (`pairsWith`), else in a row of its own.
 * A static page with its script inline and the images beside it; it works from the file system.
 * Returns the counts it shows: `shots` are the pictures that exist.
 */
export function writeGallery(dir: string): { shots: number; screens: number; marked: number } {
  const records: ShotRecord[] = [];
  const shots = join(dir, "shots");
  if (existsSync(shots))
    for (const client of readdirSync(shots))
      for (const file of readdirSync(join(shots, client)))
        if (file.endsWith(".json")) {
          const record = readJson<ShotRecord>(join(shots, client, file));
          records.push(hasPicture(dir, record) ? record : { ...record, image: "" });
        }
  const rows = new Map<string, { key: string; area: string; shots: ShotRecord[] }>();
  for (const record of records) {
    // An app screen sits next to the web route it pairs with.
    const key =
      record.client === "app" ? (record.pairsWith ?? `app:${record.screen}`) : record.screen;
    const row = rows.get(key) ?? { key, area: record.area, shots: [] };
    if (record.client !== "app") row.area = record.area;
    row.shots.push(record);
    rows.set(key, row);
  }
  const data = [...rows.values()].sort(
    (a, b) => a.area.localeCompare(b.area) || a.key.localeCompare(b.key),
  );
  const marked = data.filter((row) => row.shots.some((shot) => shot.problems.length)).length;
  const json = JSON.stringify(data).replaceAll("<", "\\u003c");
  writeFileSync(join(dir, "index.html"), page(json, dir));
  return { shots: records.filter(({ image }) => image).length, screens: data.length, marked };
}

function page(json: string, dir: string): string {
  const run = dir.split("/").filter(Boolean).pop() ?? "";
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tokuly screens ${run}</title>
<style>
:root { color-scheme: light dark; --bg: #f6f6f8; --card: #fff; --ink: #1d1d22; --faint: #6b6b76; --line: #e2e2e8; --bad: #d4342c; --badbg: #fdecea; }
@media (prefers-color-scheme: dark) { :root { --bg: #15151a; --card: #1f1f26; --ink: #ececf1; --faint: #9a9aa6; --line: #33333d; --bad: #ff6b61; --badbg: #3a1d1b; } }
* { box-sizing: border-box; }
body { margin: 0; font: 14px/1.45 system-ui, sans-serif; background: var(--bg); color: var(--ink); }
header { position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; padding: 10px 16px; background: var(--card); border-bottom: 1px solid var(--line); }
header h1 { font-size: 16px; margin: 0 8px 0 0; }
header .count { color: var(--faint); }
select, label { font: inherit; }
main { padding: 8px 16px 64px; }
h2 { margin: 28px 0 8px; font-size: 18px; text-transform: capitalize; }
.row { display: grid; grid-template-columns: 200px var(--columns); gap: 12px; padding: 12px; margin: 8px 0; background: var(--card); border: 1px solid var(--line); border-radius: 12px; }
.row.bad { border-color: var(--bad); }
.meta { word-break: break-all; }
.meta code { font-size: 12px; }
.meta .viewer { display: inline-block; margin-top: 4px; padding: 1px 8px; border-radius: 99px; background: var(--bg); color: var(--faint); font-size: 12px; }
.shot { min-width: 0; }
.shot .label { color: var(--faint); font-size: 12px; margin-bottom: 4px; }
.shot img { display: block; width: 100%; height: auto; border: 1px solid var(--line); border-radius: 8px; cursor: zoom-in; background: var(--bg); }
.shot .url { font-size: 11px; color: var(--faint); word-break: break-all; margin-bottom: 10px; }
.shot.none { color: var(--faint); font-size: 12px; }
.row.one { grid-template-columns: 200px minmax(0, 1fr); }
.row.one .shot img { width: auto; max-width: 100%; }
.problems { margin: 6px 0 0; padding: 6px 8px; border-radius: 8px; background: var(--badbg); color: var(--bad); font-size: 12px; }
.problems summary { cursor: pointer; }
.problems pre { white-space: pre-wrap; margin: 4px 0 0; color: var(--ink); }
.note { color: var(--faint); font-size: 12px; margin-top: 4px; }
#box { position: fixed; inset: 0; z-index: 9; display: none; background: rgba(0,0,0,.85); color: #fff; }
#box.open { display: flex; flex-direction: column; }
#box .bar { display: flex; gap: 12px; align-items: center; padding: 8px 16px; font-size: 13px; }
#box .bar span { flex: 1; word-break: break-all; }
#box button { font: inherit; padding: 4px 12px; border-radius: 8px; border: 0; cursor: pointer; }
#box .frame { flex: 1; min-height: 0; overflow: auto; text-align: center; }
#box img { max-width: 100%; }
@media (max-width: 800px) { .row { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<header>
  <h1>Tokuly screens</h1>
  <span class="count" id="count"></span>
  <select id="area"><option value="">every area</option></select>
  <label><input type="checkbox" id="bad"> has a problem</label>
  <select id="client">
    <option value="">every client</option>
  </select>
</header>
<main id="main"></main>
<div id="box" role="dialog" aria-label="shot">
  <div class="bar"><button id="prev" type="button">←</button><span id="caption"></span><button id="next" type="button">→</button><button id="close" type="button">✕</button></div>
  <div class="frame"><img id="big" alt=""></div>
</div>
<script>
const ROWS = ${json};
// Only the clients this run has shots of: a web-only run has no empty app column.
const CLIENTS = ["web-phone", "web-desktop", "app"].filter((client) => ROWS.some((row) => row.shots.some((shot) => shot.client === client)));
const LABELS = { "web-phone": "web phone", "web-desktop": "web desktop", app: "app" };
const columns = CLIENTS.map((client) => (client === "web-desktop" ? "minmax(0, 1fr)" : "260px")).join(" ");
const main = document.getElementById("main");
const areaSelect = document.getElementById("area");
const badBox = document.getElementById("bad");
const clientSelect = document.getElementById("client");
for (const client of CLIENTS) {
  const option = document.createElement("option");
  option.value = client;
  option.textContent = LABELS[client];
  clientSelect.append(option);
}
for (const area of [...new Set(ROWS.map((row) => row.area))].sort()) {
  const option = document.createElement("option");
  option.value = option.textContent = area;
  areaSelect.append(option);
}
const params = new URLSearchParams(location.hash.slice(1));
areaSelect.value = params.get("area") || "";
badBox.checked = params.get("bad") === "1";
clientSelect.value = params.get("client") || "";
const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  node.append(...children);
  return node;
};
let visible = [];
function render() {
  location.hash = new URLSearchParams({ area: areaSelect.value, bad: badBox.checked ? "1" : "", client: clientSelect.value }).toString();
  main.replaceChildren();
  visible = [];
  let area = "";
  let rows = 0;
  for (const row of ROWS) {
    const shots = row.shots.filter((shot) => !clientSelect.value || shot.client === clientSelect.value);
    if (!shots.length) continue;
    if (areaSelect.value && row.area !== areaSelect.value) continue;
    const bad = shots.some((shot) => shot.problems.length);
    if (badBox.checked && !bad) continue;
    rows += 1;
    if (row.area !== area) { area = row.area; main.append(el("h2", {}, area)); }
    const first = shots[0];
    const meta = el("div", { class: "meta" }, el("code", {}, row.key), el("br"), el("span", { class: "viewer" }, first.viewer));
    if (first.note) meta.append(el("div", { class: "note" }, first.note));
    const line = el("div", { style: "--columns: " + columns, class: "row" + (bad ? " bad" : "") + (clientSelect.value ? " one" : "") }, meta);
    for (const client of CLIENTS) {
      if (clientSelect.value && client !== clientSelect.value) continue;
      // The app has several screens for some web routes (a page's panels are screens of their own).
      const mine = shots.filter((candidate) => candidate.client === client);
      if (!mine.length) { line.append(el("div", { class: "shot none" }, "no " + LABELS[client] + " shot")); continue; }
      const cell = el("div", { class: "shot" });
      for (const shot of mine) {
        // A screen that forbids screenshots has a record and no picture.
        let img = el("div", { class: "note" }, "no picture");
        if (shot.image) {
          const index = visible.length;
          visible.push(shot);
          img = el("img", { src: shot.image, loading: "lazy", decoding: "async", alt: shot.screen });
          img.addEventListener("click", () => open(index));
        }
        cell.append(el("div", { class: "label" }, LABELS[client] + " · " + Math.round(shot.milliseconds / 100) / 10 + " s"), img, el("div", { class: "url" }, shot.client === "app" ? shot.screen : shot.url));
        if (shot.problems.length) {
          const detail = [...shot.pageErrors.map((e) => "page error: " + e), ...shot.consoleErrors.map((e) => "console: " + e), ...shot.failedRequests.map((e) => "request: " + e), "ended at: " + shot.finalUrl].join("\\n");
          cell.append(el("details", { class: "problems" }, el("summary", {}, "⚠ " + shot.problems.join(" · ")), el("pre", {}, detail)));
        }
      }
      line.append(cell);
    }
    main.append(line);
  }
  document.getElementById("count").textContent = rows + " screens, " + visible.length + " shots";
}
const box = document.getElementById("box");
const big = document.getElementById("big");
let current = -1;
function open(index) {
  current = (index + visible.length) % visible.length;
  const shot = visible[current];
  big.src = shot.image;
  document.getElementById("caption").textContent = LABELS[shot.client] + " · " + shot.screen + " · " + shot.url + (shot.problems.length ? " · ⚠ " + shot.problems.join(" · ") : "");
  box.classList.add("open");
  box.querySelector(".frame").scrollTop = 0;
}
const close = () => { box.classList.remove("open"); current = -1; };
document.getElementById("prev").onclick = () => open(current - 1);
document.getElementById("next").onclick = () => open(current + 1);
document.getElementById("close").onclick = close;
box.addEventListener("click", (event) => { if (event.target === box || event.target.classList.contains("frame")) close(); });
document.addEventListener("keydown", (event) => {
  if (current < 0) return;
  if (event.key === "ArrowLeft") open(current - 1);
  else if (event.key === "ArrowRight") open(current + 1);
  else if (event.key === "Escape") close();
});
for (const control of [areaSelect, badBox, clientSelect]) control.addEventListener("change", render);
render();
</script>
</body>
</html>
`;
}
