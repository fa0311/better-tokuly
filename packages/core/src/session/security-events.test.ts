import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { en, ja } from "@tokuly/i18n";
import { expect, it } from "vitest";
import { EVENT_EMOJI } from "./security-events";

const crates = fileURLToPath(new URL("../../../../backend/crates/", import.meta.url));

/** The kinds the server writes into the security log, read from its source. */
function writtenKinds(): string[] {
  const kinds = new Set<string>();
  for (const name of readdirSync(crates, { recursive: true, encoding: "utf8" })) {
    if (!name.endsWith(".rs") || !name.includes("/src/")) continue;
    const code = readFileSync(crates + name, "utf8");
    // `log_security_event(who, "KIND", …`, or a `kind` chosen just before it.
    for (const [, before = "", kind] of code.matchAll(
      /((?:let kind = if[^;]*;[^;]*;?[^;]*)?)log_security_event\(\s*[^,"]+,\s*(?:"([A-Z_]+)"|kind\b)/g,
    )) {
      if (kind) kinds.add(kind);
      else for (const [, chosen = ""] of before.matchAll(/"([A-Z_]+)"/g)) kinds.add(chosen);
    }
    for (const [, statement = ""] of code.matchAll(/INSERT INTO security_events([^"]*)"/g))
      for (const [, kind = ""] of statement.matchAll(/'([A-Z_]+)'/g)) kinds.add(kind);
  }
  return [...kinds].sort();
}

it("every entry of the security log has words and an emoji", () => {
  const kinds = writtenKinds();
  expect(kinds).toEqual(
    expect.arrayContaining([
      "SIGN_UP",
      "DEVICE_LOGIN_DENIED",
      "RECOVERY_CODES_REVOKED",
      "APP_AUTHORIZED",
    ]),
  );
  for (const strings of [ja, en])
    expect(Object.keys(strings.settings.security.log.types)).toEqual(expect.arrayContaining(kinds));
  expect(Object.keys(EVENT_EMOJI)).toEqual(expect.arrayContaining(kinds));
});
