// Writes the API's version (proto/VERSION, docs/develop/proto.md#the-apis-version) beside the generated API.
import { readFileSync, writeFileSync } from "node:fs";

const source = new URL("../../../proto/VERSION", import.meta.url);
const [, version, major] = /^((\d+)\.\d+)\n$/.exec(readFileSync(source, "utf8")) ?? [];
if (!version) throw new Error("proto/VERSION is not MAJOR.MINOR on one line");

writeFileSync(
  new URL("../src/gen/version.ts", import.meta.url),
  `// Generated from proto/VERSION by scripts/version.mjs.

/** The version of the API this build was made for. */
export const API_VERSION = "${version}";
/** Its MAJOR: what a build of another one kept or sends is not understood. */
export const API_MAJOR = ${major};
`,
);
