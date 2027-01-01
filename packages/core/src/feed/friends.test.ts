import { QueryClient } from "@tanstack/query-core";
import { common, create, feed, notes } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { engagementKeys, type Subject, toEngagement } from "../engagement";
import { notesKeys } from "../notes";
import { activityTitle, burstPictures, cardLook } from "./activity";
import { friendsActivityQuery } from "./friends";

const { ActivityCardType } = feed;
const { SubjectType } = common;

const card = (type: feed.ActivityCardType, subject: common.SubjectType, id: string, more = {}) =>
  create(feed.ActivityCardSchema, {
    type,
    activity: { id, subject: { type: subject, id }, ...more },
  });

it("draws a note as the note, what is looked at as its picture, and anything else as a line", () => {
  expect(cardLook(card(ActivityCardType.NOTE, SubjectType.NOTE, "n1"))).toEqual({
    look: "note",
    noteId: "n1",
  });
  expect(cardLook(card(ActivityCardType.VIDEO, SubjectType.VIDEO, "v1"))).toMatchObject({
    look: "picture",
    tall: false,
    takes: { id: "v1" },
  });
  // A story is seen and answered on its own page.
  expect(cardLook(card(ActivityCardType.STORY, SubjectType.STORY, "s1"))).toEqual({
    look: "picture",
    tall: true,
    takes: undefined,
  });
  expect(cardLook(create(feed.ActivityCardSchema, {}))).toEqual({ look: "line" });
});

it("names it as its domain does, else by what happened, and shows four pictures of the rest", () => {
  const named = (dataJson: string) =>
    activityTitle(create(feed.ActivitySchema, { summary: "動画を公開したよ", dataJson }));
  expect(named('{"title":"うみ"}')).toBe("うみ");
  expect(named('{"title":""}')).toBe("動画を公開したよ");
  expect(named("{")).toBe("動画を公開したよ");
  const more = ["a", "", "b", "c", "d", "e"].map((imageUrl) => ({ imageUrl }));
  expect(burstPictures(create(feed.ActivityCardSchema, { more }))).toHaveLength(4);
});

it("gives a page out with its notes and what people made of the rest, or without what cannot be read", async () => {
  const nobody = toEngagement({} as never);
  const loadNote = vi.fn(async (id: string) => {
    if (id === "broken") throw new Error("no answer");
    return create(notes.NoteSchema, { id });
  });
  const loadEngagement = vi.fn(async (_: Subject) => nobody);
  const client = {
    listFriendsActivity: async () => ({
      cards: [
        card(ActivityCardType.NOTE, SubjectType.NOTE, "n1"),
        card(ActivityCardType.NOTE, SubjectType.NOTE, "broken"),
        card(ActivityCardType.VIDEO, SubjectType.VIDEO, "v1"),
        card(ActivityCardType.STORY, SubjectType.STORY, "s1"),
      ],
    }),
  };
  const queryClient = new QueryClient();
  const query = friendsActivityQuery(() => client as never, "", loadNote, loadEngagement);
  const read = await queryClient.fetchInfiniteQuery(query as never);
  expect(read).toMatchObject({ pages: [{ cards: { length: 4 } }] });
  expect(queryClient.getQueryData(notesKeys.note("n1"))).toMatchObject({ id: "n1" });
  expect(
    queryClient.getQueryData(engagementKeys.subject({ type: SubjectType.VIDEO, id: "v1" })),
  ).toEqual(nobody);
  expect(loadEngagement.mock.calls.map(([{ id }]) => id).sort()).toEqual(["n1", "v1"]);
});
