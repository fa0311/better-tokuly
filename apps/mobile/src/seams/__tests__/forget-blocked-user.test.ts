import { common, engagement } from "@tokuly/api";
import { threadKeys } from "@tokuly/core/comments/thread";
import { engagementKeys } from "@tokuly/core/engagement";
import { searchKeys } from "@tokuly/core/search";
import { testQueryClient } from "#/testing/query";
import { forgetBlockedUser, forgetUser } from "../forget-user";

const NOTE = { type: common.SubjectType.NOTE, id: "n1" };
const THREAD = threadKeys.thread(NOTE, engagement.CommentSort.TOP);
const REACTORS = engagementKeys.reactors(NOTE, "");
const HITS = [...searchKeys.resultLists, "umi"];
const LIKERS = ["notes", "likers", "n1"];

/** What the phone has read, each list with somebody's and the other person's. */
function loaded() {
  const client = testQueryClient();
  const one = (page: unknown) => ({ pages: [page], pageParams: [""] });
  const by = (id: string) => ({ id, author: { user: { id } } });
  client.setQueryData(THREAD, one({ comments: [by("ren"), by("ex")] }));
  client.setQueryData(
    REACTORS,
    one({ reactors: [{ user: { id: "ren" } }, { user: { id: "ex" } }] }),
  );
  client.setQueryData(HITS, one({ hits: [{ owner: { id: "ren" } }, { owner: { id: "ex" } }] }));
  client.setQueryData(LIKERS, one({ users: [{ id: "ren" }, { id: "ex" }] }));
  // A list nobody looks at is dropped whole.
  const holds = (key: readonly unknown[]) =>
    JSON.stringify(client.getQueryData(key) ?? null).includes('"ex"');
  return { client, holds };
}

describe("the viewer's block on the phone", () => {
  it("takes what only a block hides off the screen at once", () => {
    const { client, holds } = loaded();
    forgetBlockedUser(client, "ex");
    for (const key of [THREAD, REACTORS, HITS, LIKERS]) expect(holds(key)).toBe(false);
  });

  it("is not told apart from an unfriend by the one who was blocked", () => {
    const { client, holds } = loaded();
    forgetUser(client, "ex");
    for (const key of [THREAD, HITS]) expect(holds(key)).toBe(true);
  });
});
