import { create } from "@bufbuild/protobuf";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { describe, expect, it } from "vitest";
import { COMMAND_TEXT_MAX, commandHref, commandLine, commandOf, commandsFor } from "./command";
import { opening } from "./model";

const app = (n: number, name: string, commands: [name: string, path: string][]) =>
  create(dev.MiniAppSchema, {
    appId: `0193b7a2-1c2d-7e3f-8a9b-00000000000${n}`,
    name,
    launchUrl: `https://a${n}.example/app`,
    origin: `https://a${n}.example`,
    commands: commands.map(([name, path]) => ({ name, path, description: "" })),
  });
const WARIKAN = app(1, "割り勘", [
  ["warikan", "/split?by=person#top"],
  ["warimashi", "/"],
  ["wari", "/"],
]);
const OTHER = app(2, "べつの割り勘", [["warikan", "/"]]);
const OWN = [WARIKAN, OTHER];

const offered = (text: string) =>
  commandsFor(text, OWN).map(({ miniApp, command }) => `${miniApp.name}:${command.name}`);
/** What the mini app opens with. */
const opened = (text: string) => {
  const found = commandOf(text, OWN);
  if (!found) return undefined;
  const href = new URL(
    commandHref(found, text, { place: { kind: "conversation", id: "c1" } }),
    "https://tokuly.example",
  );
  expect(href.searchParams.get("c")).toBe("c1");
  return opening({
    appId: found.miniApp.appId,
    apiUrl: "",
    launchUrl: `${found.miniApp.origin}/app`,
    cardPath: href.searchParams.get("p") ?? "",
    language: "ja",
    inConversation: true,
    granted: [],
  }).src;
};

describe("the commands of mini apps", () => {
  it("are offered by the beginning of their name, and by all of it once something follows", () => {
    expect(offered("/")).toEqual([
      "割り勘:warikan",
      "割り勘:warimashi",
      "割り勘:wari",
      "べつの割り勘:warikan",
    ]);
    expect(offered("/wari")[0]).toBe("割り勘:wari");
    expect(offered("/WARIM")).toEqual(["割り勘:warimashi"]);
    expect(offered("/warikan 3000")).toEqual(["割り勘:warikan", "べつの割り勘:warikan"]);
    expect(offered("/warik 3000")).toEqual([]);
    expect(offered("warikan")).toEqual([]);
  });

  it("open their page with what was typed after the name", () => {
    expect(opened("/warikan 3000")).toBe("https://a1.example/split?by=person&text=3000#top");
    expect(opened("／ｗａｒｉｋａｎ　３０００")).toContain(encodeURIComponent("３０００"));
    expect(opened("/warikan")).toBe("https://a1.example/split?by=person#top");
    const words = "a&b=c #d\n焼肉 %20 😀";
    expect(new URL(opened(`/warikan ${words}`) ?? "").searchParams.get("text")).toBe(words);
  });

  it("are no commands when nothing has the name, or more follows than an address takes", () => {
    for (const text of ["/warik", "/", "/shrug hi", "a /warikan", "/warikan/3000"])
      expect(commandOf(text, OWN), text).toBeUndefined();
    const most = "😀".repeat(COMMAND_TEXT_MAX);
    expect(new URL(opened(`/warikan ${most}`) ?? "").searchParams.get("text")).toBe(most);
    expect(commandOf(`/warikan ${most}a`, OWN)).toBeUndefined();
    expect(commandsFor(`/warikan ${most}a`, OWN)).toEqual([]);
  });

  it("are listed as they are typed, with whose they are and what they do", () => {
    const [miniApp, command] = [WARIKAN, { ...WARIKAN.commands[0], description: "みんなで割る" }];
    expect(commandLine({ miniApp, command } as never)).toEqual({
      key: `${WARIKAN.appId}/warikan`,
      insert: "/warikan",
      label: "/warikan",
      detail: "割り勘 · みんなで割る",
    });
  });
});
