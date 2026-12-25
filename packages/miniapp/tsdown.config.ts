import { defineConfig } from "tsdown";

/**
 * What a developer installs: the SDK and the API's generated clients in one
 * package. `@tokuly/api` is a development dependency, so its code goes into
 * the files here; the real dependencies are installed with the package.
 */
export default defineConfig({
  entry: ["src/index.ts", "src/protocol.ts", "src/api/*.ts"],
  outDir: "dist",
  platform: "browser",
  target: "es2022",
  tsconfig: "tsconfig.build.json",
  dts: true,
  fixedExtension: false,
});
