const { execFileSync } = require("node:child_process");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

// The seam registries (which feature plugs in where) are written before anything is bundled.
require("./scripts/seams").writeRegistries();
// So is the page the cut-out editor draws in (a process of its own: the bundler has no
// synchronous call).
execFileSync(process.execPath, [require.resolve("./scripts/cutout-page.js")], { stdio: "inherit" });

const config = getDefaultConfig(__dirname);

// The shared packages are TypeScript sources that import their siblings as `./x.js`
// (ESM style); there is only `x.ts` on disk.
const resolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const resolve = resolveRequest ?? context.resolveRequest;
  if (moduleName.startsWith(".") && moduleName.endsWith(".js")) {
    try {
      return resolve(context, moduleName.slice(0, -3), platform);
    } catch {
      // Not a TypeScript source: resolve the name as written.
    }
  }
  return resolve(context, moduleName, platform);
};

// What `import()` loads while developing is asked for without its extension, and a package with both
// `index.cjs` (its `main`) and `index.mjs` was answered with the other one: the import failed. The
// CommonJS file is the one `main` names, so it comes first. A release has everything in one bundle.
const sourceExts = config.resolver.sourceExts.filter((ext) => ext !== "cjs");
sourceExts.splice(sourceExts.indexOf("mjs"), 0, "cjs");
config.resolver.sourceExts = sourceExts;

// `CI` stops Metro from following the files (`dev.sh metro`); NativeWind follows them with a Tailwind
// process of its own unless it writes its styles to a file once, and would still reload the app.
module.exports = withNativeWind(config, {
  input: "./global.css",
  forceWriteFileSystem: Boolean(process.env.CI),
});
