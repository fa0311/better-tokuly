import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "vitest";

const GENERATED = join(import.meta.dirname, "../../api/src/gen/tokuly");

/** Every domain but the staff's console, which no token reaches. */
test("each domain of the API has its module, with every generated file of it", async () => {
  const domains = (await readdir(GENERATED)).filter((domain) => domain !== "admin").sort();
  const modules = await readdir(join(import.meta.dirname, "api"));
  expect(modules.sort()).toEqual(domains.map((domain) => `${domain}.ts`));
  for (const domain of domains) {
    const module = await import(`./api/${domain}.ts`);
    for (const file of await readdir(join(GENERATED, domain, "v1"))) {
      const generated = await import(join(GENERATED, domain, "v1", file));
      expect(Object.keys(module), file).toEqual(expect.arrayContaining(Object.keys(generated)));
    }
  }
});
