// Writes the page of the cut-out editor: the canvas stage the web uses too (`packages/cutout`),
// bundled into one HTML string (`src/generated/cutout-page.ts`) for the editor's web view. The
// phone's JavaScript engine reads no pixels and has no just-in-time compiler; a web view has both.
// Not checked in: metro.config.js runs this for every bundle and dev server, the typecheck and
// test scripts before they start.
const fs = require("node:fs");
const path = require("node:path");
const { rolldown } = require("rolldown");

const OUTPUT = path.resolve(__dirname, "..", "src", "generated", "cutout-page.ts");

const STYLE = `
html, body { margin: 0; height: 100%; overflow: hidden; overscroll-behavior: none; }
body { position: relative; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }
canvas { display: block; width: 100%; height: 100%; touch-action: none; }
span { display: none; position: absolute; box-sizing: border-box; transform: translate(-50%, -50%); pointer-events: none;
  border: 2px solid white; border-radius: 50%; box-shadow: 0 0 0 1.5px rgb(23 18 43); }`;

async function writeCutoutPage() {
  const bundle = await rolldown({
    input: require.resolve("@tokuly/cutout/page"),
    // The oldest web views the app runs in (iOS 16.4, Android's own updates itself).
    transform: { target: "safari16.4" },
  });
  const { output } = await bundle.generate({ format: "iife", minify: true });
  await bundle.close();
  // Inside a script element, only its closing tag ends it.
  const script = output[0].code.replaceAll("</script", "<\\/script");
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"><style>${STYLE}</style></head><body><script>${script}</script></body></html>`;
  const source = `// Written by scripts/cutout-page.js from packages/cutout. Do not edit: \`pnpm cutout-page\`.\nexport const CUTOUT_PAGE = ${JSON.stringify(html)};\n`;
  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
  // An untouched file does not wake Metro or tsc.
  if (!fs.existsSync(OUTPUT) || fs.readFileSync(OUTPUT, "utf8") !== source)
    fs.writeFileSync(OUTPUT, source);
}

module.exports = { writeCutoutPage };

if (require.main === module)
  writeCutoutPage().catch((error) => {
    console.error(error);
    process.exit(1);
  });
