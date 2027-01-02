import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { en, ja } from "./index";

/** The words of the lines the server writes itself, by key. */
function serverWords(language: string): Record<string, string> {
  const file = new URL(`../../../backend/crates/core/locales/${language}.json`, import.meta.url);
  return JSON.parse(readFileSync(file, "utf8"));
}

// A link reads the same in a push, which the server writes, and in the chat list, which the apps do.
describe.each([
  ["ja", ja.engagement],
  ["en", en.engagement],
] as const)("the words for a link in %s", (language, { link, subjects }) => {
  const server = serverWords(language);

  it("are the apps'", () => {
    expect(server["links.unavailable"]).toBe(link.unavailable);
    expect(server["links.link"]).toBe(link.loading);
    expect(server["links.line"]).toBe(link.line.replaceAll("{{", "{").replaceAll("}}", "}"));
  });

  it("name every kind as the apps do", () => {
    const { untitled: _, unavailable: __, ...kinds } = subjects;
    const named = Object.entries(server)
      .filter(([key]) => key.startsWith("links.kinds."))
      .map(([key, name]) => [key.slice("links.kinds.".length), name]);
    expect(Object.fromEntries(named)).toEqual(kinds);
  });
});

// A friend's SOS reads the same in the push and the inbox, which the server writes, and where the apps say it.
it.each([
  ["ja", ja.map],
  ["en", en.map],
] as const)("the words for a friend's SOS in %s are the apps'", (language, { sos }) => {
  const server = serverWords(language);
  const ours = (text: string) => text.replaceAll("{{", "{").replaceAll("}}", "}");
  expect(server["geo.sos.sent"]).toBe(ours(sos.friendTriggered));
  expect(server["geo.sos.resolved"]).toBe(ours(sos.friendResolved));
});
