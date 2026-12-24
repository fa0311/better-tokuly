import { common, create, engagement } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { engagementLoader } from "./load";
import { postKindOf, postSubject } from "./subjects";

const { NOTE, VIDEO, PLACE } = common.SubjectType;

describe("the engagement of the rows of a list", () => {
  it("is asked for together, one request per kind, and each gets its own", async () => {
    const asked = vi.fn(async ({ subjects }: { subjects: common.SubjectRef[] }) => {
      if (subjects[0]?.type === VIDEO) throw new Error("not served");
      return {
        engagements: subjects
          .filter(({ id }) => id !== "gone")
          .map(({ type, id }) =>
            // The server answers with its own ID for a short one.
            create(engagement.SubjectEngagementSchema, {
              subject: { type, id: `long-${id}` },
              requestedId: id,
            }),
          ),
      };
    });
    const load = engagementLoader(() => ({ batchGetEngagement: asked }) as never);
    const answers = await Promise.allSettled([
      load({ type: NOTE, id: "a" }),
      load({ type: NOTE, id: "a" }),
      load({ type: NOTE, id: "gone" }),
      load({ type: VIDEO, id: "v" }),
    ]);
    expect(asked).toHaveBeenCalledTimes(2);
    expect(asked.mock.calls[0]?.[0].subjects).toHaveLength(2);
    expect(
      answers.map((one) => (one.status === "fulfilled" ? one.value?.subjectId : "no")),
    ).toEqual(["long-a", "long-a", undefined, "no"]);
    await load({ type: NOTE, id: "b" });
    expect(asked).toHaveBeenCalledTimes(3);
  });
});

describe("a post as a subject", () => {
  it("is named and read back; a thing that is no post is none", () => {
    for (const kind of ["note", "short", "video", "stream", "story", "moment", "vlog"] as const)
      expect(postKindOf(postSubject(kind, "x").type)).toBe(kind);
    expect(postKindOf(PLACE)).toBeUndefined();
    expect(postKindOf(undefined)).toBeUndefined();
  });
});
