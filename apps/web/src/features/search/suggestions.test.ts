import { Columns3 } from "lucide-react";
import { describe, expect, it } from "vitest";
import type { PaletteCommand } from "#/seams/commands";
import { commandSuggestions } from "./suggestions";

const command = (id: string, extra: Partial<PaletteCommand> = {}): PaletteCommand => ({
  id,
  label: `deck:${id}`,
  icon: Columns3,
  tint: "bg-sky",
  href: `/deck?add=${id}`,
  ...extra,
});

const texts: Record<string, string> = {
  "deck:home": "ホーム",
  "deck:map": "マップ",
  "deck:add": "デッキに追加",
};
const translate = (key: string) => texts[key] ?? key;

describe("commandSuggestions", () => {
  const commands = [
    command("home", { hint: "deck:add" }),
    command("map", { hint: "deck:add", keywords: ["map"] }),
    command("hidden", { label: "deck:home", available: () => false }),
  ];
  const ids = (text: string) =>
    commandSuggestions(text, commands, translate).flatMap((section) =>
      section.items.map((suggestion) => suggestion.id),
    );

  it("finds commands by name, by what they do and by keyword", () => {
    expect(ids("ホー")).toEqual(["command:home"]);
    expect(ids("デッキ")).toEqual(["command:home", "command:map"]);
    expect(ids("MAP")).toEqual(["command:map"]);
  });

  it("offers nothing for nothing typed, nor what is not available now", () => {
    expect(ids("  ")).toEqual([]);
    expect(ids("ホーム")).toEqual(["command:home"]);
  });

  it("keeps its section while any command is available, whatever is typed", () => {
    const rooms = (text: string) =>
      commandSuggestions(text, commands, translate).map(({ id, room }) => [id, room]);
    expect(rooms("ホーム")).toEqual(rooms("さくら"));
    expect(commandSuggestions("ホーム", commands.slice(2), translate)).toEqual([]);
  });
});
