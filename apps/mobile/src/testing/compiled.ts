import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const of = (name: string, by: string) => require.resolve(name, { paths: [dirname(by)] });

/**
 * A module as the app has it: after the React Compiler, which tests go without. For a test of what is drawn again:
 * `jest.mock("../thread", () => compiled(require.resolve("../thread"), require))`.
 */
export function compiled(file: string, load: (name: string) => unknown): Record<string, unknown> {
  // The Babel that Metro has: the compiler reads no other.
  const babel = require(
    of("@babel/core", of("@expo/metro-config", require.resolve("expo/package.json"))),
  );
  const code = babel.transformSync(readFileSync(file, "utf8"), {
    filename: file,
    cwd: join(__dirname, "../.."),
    caller: { name: "metro", bundler: "metro", platform: "android", supportsReactCompiler: true },
    envName: "production",
    sourceMaps: false,
    plugins: [require.resolve("babel-plugin-react-compiler")],
  }).code;
  const module = { exports: {} as Record<string, unknown> };
  const from = (name: string) => load(name.startsWith(".") ? join(dirname(file), name) : name);
  new Function("require", "module", "exports", code)(from, module, module.exports);
  return module.exports;
}
