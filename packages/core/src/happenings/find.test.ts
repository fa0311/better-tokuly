import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClient } from "@tanstack/query-core";
import { Code, ConnectError, common, create, engagement, feed, moments } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { findPost, type PostClients } from "./find";

const AT = 1_700_000_000_000;
const point = { lat: 35.6, lng: 139.7 };
const where = { id: "w1", point, at: timestampFromMs(AT), source: common.WhereSource.OWN_POSITION };
const standing = { viewerId: "me", streams: [], reels: [] };

/** The server: what it says of the post itself, and what it lists. */
function clients(answers: {
  whereId?: string;
  listed?: string[];
  kind?: string;
  moment?: object | Code;
}) {
  const listHappenings = vi.fn(async (_request: feed.ListHappeningsRequest) => ({
    happenings: (answers.listed ?? []).map((id) =>
      create(feed.HappeningSchema, {
        activity: {
          id: `a-${id}`,
          kind: answers.kind ?? "note.posted",
          actor: { id: "aoi" },
          subject: { type: common.SubjectType.NOTE, id },
          occurredAt: timestampFromMs(AT),
          path: `/notes/${id}`,
          where,
        },
      }),
    ),
  }));
  const found: PostClients = {
    engagement: () =>
      ({
        batchGetEngagement: async ({ subjects }: { subjects: common.SubjectRef[] }) => ({
          engagements: subjects.map((subject) =>
            create(engagement.SubjectEngagementSchema, { subject, whereId: answers.whereId }),
          ),
        }),
      }) as never,
    happenings: () => ({ listHappenings }) as never,
    moments: () =>
      ({
        getMoment: async () => {
          if (typeof answers.moment === "number") throw new ConnectError("no", answers.moment);
          return { moment: create(moments.MomentSchema, answers.moment ?? {}) };
        },
      }) as never,
  };
  return { found, listHappenings };
}

const note = { kind: "note", id: "n1" } as const;
const moment = { kind: "moment", id: "m1" } as const;

describe("a post on the viewer's map", () => {
  it("is asked of the map's own list, by the ID of its place", async () => {
    const { found, listHappenings } = clients({ whereId: "w1", listed: ["n1"] });
    const answer = await findPost(new QueryClient(), found, note, standing);
    expect(answer).toMatchObject({ post: note, point, thing: { subjectId: "n1" } });
    expect(listHappenings.mock.calls[0]?.[0]).toEqual({ whereId: "w1" });
  });

  it("of a vlog is asked for the same way", async () => {
    const { found, listHappenings } = clients({ whereId: "w1", listed: ["v1"] });
    await findPost(new QueryClient(), found, { kind: "vlog", id: "v1" }, standing);
    expect(listHappenings.mock.calls[0]?.[0]).toEqual({ whereId: "w1" });
  });

  it("is not there when the server names no place, and nothing more is asked", async () => {
    const { found, listHappenings } = clients({ listed: ["n1"] });
    expect(await findPost(new QueryClient(), found, note, standing)).toBeNull();
    expect(listHappenings).not.toHaveBeenCalled();
  });

  it("is not there when the server's list leaves it out", async () => {
    const { found } = clients({ whereId: "w1", listed: [] });
    expect(await findPost(new QueryClient(), found, note, standing)).toBeNull();
  });

  it("of a moment is where the moment says", async () => {
    const on = clients({ moment: { id: "m1", author: { id: "aoi" }, where } });
    const answer = await findPost(new QueryClient(), on.found, moment, standing);
    expect(answer).toMatchObject({ post: moment, point });
    for (const gone of [{ id: "m1", author: { id: "aoi" } }, Code.NotFound])
      expect(
        await findPost(new QueryClient(), clients({ moment: gone }).found, moment, standing),
      ).toBeNull();
    await expect(
      findPost(new QueryClient(), clients({ moment: Code.Unavailable }).found, moment, standing),
    ).rejects.toThrow();
  });
});
