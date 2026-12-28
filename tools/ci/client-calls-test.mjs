#!/usr/bin/env node
// Tests of `client-calls.mjs`, on two small clients and a package both use.
import { deepEqual } from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { clientCalls, problems } from "./client-calls.mjs";

const root = mkdtempSync(join(tmpdir(), "client-calls-"));
after(() => rmSync(root, { recursive: true }));

const PACKAGES = {
  "#api": ["../../packages/api/src/index.ts"],
  "#core": ["../../packages/core/src/index.ts"],
};
const FILES = {
  "packages/api/src/gen/tokuly/things/v1/things_pb.ts": `
    type GenService<T> = { methods: T };
    export type Client<S> = S extends GenService<infer M> ? { [K in keyof M]: () => void } : never;
    export declare const ThingService: GenService<{ list: { a: 1 }; drop: { a: 1 }; keep: { a: 1 } }>;
    export declare const OtherService: GenService<{ list: { a: 1 }; share: { a: 1 } }>;
    export type Thing = { list: string[] };`,
  "packages/api/src/index.ts": `
    export * from "./gen/tokuly/things/v1/things_pb";
    import type { Client } from "./gen/tokuly/things/v1/things_pb";
    export declare function client<S>(service: S): Client<S>;`,
  "packages/core/src/index.ts": `export { keepAll, unused } from "./keep"; export { shareAll } from "./share";`,
  "packages/core/src/keep.ts": `
    import { client, ThingService } from "../../api/src/index";
    const keep = () => client(ThingService).keep();
    export const keepAll = () => keep();
    export const unused = () => client(ThingService).drop();`,
  "packages/core/src/share.ts": `
    import { client, OtherService } from "../../api/src/index";
    export const shareAll = () => client(OtherService).share();`,
  "apps/web/src/page.ts": `
    import { client, type Thing, ThingService } from "#api";
    import { keepAll } from "#core";
    export const rows = (thing: Thing) => thing.list;
    export const page = () => { client(ThingService).list(); keepAll(); };`,
  "apps/web/src/page.test.ts": `
    import { client, ThingService } from "#api";
    client(ThingService).drop();`,
  "apps/app/src/page.ts": `
    import { client, OtherService } from "#api";
    import * as core from "#core";
    export const page = () => { client(OtherService).list(); core.shareAll(); };`,
};
for (const client of ["web", "app"])
  FILES[`apps/${client}/tsconfig.json`] = JSON.stringify({
    compilerOptions: {
      strict: true,
      module: "esnext",
      moduleResolution: "bundler",
      paths: PACKAGES,
    },
    include: ["src"],
  });
for (const [path, text] of Object.entries(FILES)) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}

test("a client calls what it names and what the packages' functions it uses call", () => {
  const calls = clientCalls({ web: "apps/web/tsconfig.json", app: "apps/app/tsconfig.json" }, root);
  deepEqual([...calls.web].sort(), ["things.ThingService.keep", "things.ThingService.list"]);
  deepEqual([...calls.app].sort(), ["things.OtherService.list", "things.OtherService.share"]);
});

const calls = {
  web: new Set(["a.A.one", "a.A.two", "a.B.one"]),
  app: new Set(["a.A.one", "a.C.one"]),
};

test("a difference needs a reason, on either side", () => {
  deepEqual(problems(calls, { app: [{ reason: "…", calls: ["a.B.*"] }] }), [
    "a.A.two: web calls it, app does not",
    "a.C.one: app calls it, web does not",
  ]);
});

test("a reason goes with its difference", () => {
  const reasons = {
    app: [{ reason: "…", calls: ["a.A.two", "a.B.one", "a.A.one"] }],
    web: [{ reason: "…", calls: ["a.C.one"] }],
  };
  deepEqual(
    problems(calls, reasons).map((line) => line.split(":")[0]),
    ["a.A.one"],
  );
});
