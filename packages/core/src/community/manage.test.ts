import { community, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { draftOf } from "./draft";
import {
  AUTO_HIDE_REPORTS,
  changeMutedWords,
  channelChanges,
  draftChanges,
  draftRowProblems,
  draftSavable,
  keepTyped,
  loggedContent,
  offeredWith,
} from "./manage";

const { RESTRICTED, PUBLIC } = community.CommunityVisibility;

const neko = create(community.CommunitySchema, {
  id: "c1",
  name: "ねこ部",
  handle: "neko",
  category: community.CommunityCategory.CLUB,
  visibility: RESTRICTED,
  tags: ["ねこ"],
  rules: [{ title: "なかよく", body: "" }],
  joinQuestions: ["何年何組？"],
  settings: { membersCanInvite: true, membersCanCreateEvents: false },
});
const sent = (change: object) =>
  Object.fromEntries(Object.entries(change).filter(([, value]) => value !== undefined));

describe("a save of a community's settings", () => {
  const before = draftOf(neko);

  it("sends only what was changed", () => {
    expect(sent(draftChanges(before, { ...before, name: " ねこ部 " }))).toEqual({});
    expect(
      sent(draftChanges(before, { ...before, name: "いぬ部", tags: "#ねこ #いぬ", icon: null })),
    ).toEqual({ name: "いぬ部", tags: { values: ["ねこ", "いぬ"] }, iconAssetId: "" });
    expect(sent(draftChanges(before, { ...before, rules: [], membersCanInvite: false }))).toEqual({
      rules: { rules: [] },
      settings: { membersCanInvite: false, membersCanCreateEvents: false },
    });
  });

  it("sends join questions only for a community that asks them", () => {
    const questions = ["何年何組？", ""];
    const asks = { ...before, questions };
    expect(sent(draftChanges(before, asks))).toEqual({ joinQuestions: { values: questions } });
    expect(draftSavable(asks)).toBe(false);
    expect([...draftRowProblems(asks).questions]).toEqual([1]);
    const open = { ...asks, visibility: PUBLIC };
    expect(sent(draftChanges(before, open))).toEqual({ visibility: PUBLIC });
    expect(draftSavable(open)).toBe(true);
    expect(draftSavable({ ...before, rules: [{ title: " ", body: "だけ" }] })).toBe(false);
  });
});

it("keeps what was typed after a save was sent, and takes the rest as stored", () => {
  const was = draftOf(neko);
  const asked = { ...was, name: "いぬ部", icon: { assetId: "a", preview: "" } };
  const stored = { ...was, name: "いぬ部", tags: "#elsewhere" };
  expect(keepTyped(asked, asked, stored)).toEqual(stored);
  expect(keepTyped(asked, { ...asked, description: "わん", rules: [] }, stored)).toEqual({
    ...stored,
    description: "わん",
    rules: [],
  });
});

it("sends only what was changed of a channel", () => {
  const channel = create(community.ChannelSchema, { name: "A", emoji: "💬", anonymous: true });
  expect(sent(channelChanges(channel, channel))).toEqual({});
  expect(sent(channelChanges(channel, { ...channel, emoji: "", anonymous: false }))).toEqual({
    emoji: "",
    anonymous: false,
  });
});

it("changes one muted word of what the server has now", async () => {
  let stored = ["ばか", "elsewhere"];
  const client = {
    getSafetySettings: async () => ({ settings: { mutedWords: stored } }),
    updateSafetySettings: async ({ mutedWords }: { mutedWords: { values: string[] } }) => {
      stored = mutedWords.values;
      return { settings: { mutedWords: stored } };
    },
  };
  const change = (each: { add: string } | { remove: string }) =>
    changeMutedWords(() => client as never, "c1", each);
  await change({ add: "あほ" });
  expect(stored).toEqual(["ばか", "elsewhere", "あほ"]);
  expect((await change({ remove: "ばか" }))?.mutedWords).toEqual(["elsewhere", "あほ"]);
  // Already so on the server: nothing to write, and no line in the log.
  const { updateSafetySettings } = client;
  client.updateSafetySettings = async () => {
    throw new Error("written");
  };
  expect((await change({ add: "あほ" }))?.mutedWords).toEqual(stored);
  expect((await change({ remove: "ばか" }))?.mutedWords).toEqual(stored);
  client.updateSafetySettings = updateSafetySettings;
  client.getSafetySettings = async () => {
    throw new Error("offline");
  };
  await expect(change({ add: "x" })).rejects.toThrow("offline");
  expect(stored).toEqual(["elsewhere", "あほ"]);
});

it("offers a value another client stored, and names what a log line is about", () => {
  expect(offeredWith(AUTO_HIDE_REPORTS, 7)).toEqual([0, 2, 3, 5, 7, 10, 20]);
  expect(offeredWith(AUTO_HIDE_REPORTS, 5)).toHaveLength(AUTO_HIDE_REPORTS.length);
  expect(loggedContent({ replyId: "r", threadId: "t", eventId: "" })).toEqual({
    case: "replyId",
    value: "r",
  });
  expect(loggedContent({ replyId: "", threadId: "", eventId: "" }).case).toBeUndefined();
});
