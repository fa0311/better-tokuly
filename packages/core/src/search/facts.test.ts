import { common, create, live, search, spaces } from "@tokuly/api";
import { createInstance } from "i18next";
import { beforeAll, describe, expect, it } from "vitest";
import ja from "../../../i18n/src/ja/search";
import { hitFacts, hitLine, isOnNow } from "./facts";

const K = search.SearchKind;
const i18n = createInstance();
const NOW = Date.UTC(2027, 0, 4, 3);
const words = {
  i18n,
  nameOf: ({ user }: { user?: { displayName?: string } | null }) => user?.displayName ?? "",
  handleOf: (who: { user?: { handle?: string } | null; channel?: { handle?: string } | null }) => {
    const handle = who.user?.handle ?? who.channel?.handle;
    return handle ? `@${handle}` : "";
  },
  nowMs: NOW,
};
const owner = create(common.UserSummarySchema, { id: "u", handle: "hina", displayName: "ひな" });
const hit = (kind: search.SearchKind, extra: object, fields: object = {}) =>
  create(search.SearchHitSchema, {
    kind,
    id: "1",
    title: "さくら",
    extraJson: JSON.stringify(extra),
    createdAt: { seconds: BigInt(NOW / 1000 - 3 * 3600) },
    owner,
    ...fields,
  });
const said = (each: search.SearchHit) => hitFacts(each, words).map(({ id, text }) => [id, text]);

beforeAll(() =>
  i18n.init({
    lng: "ja",
    resources: { ja: { search: ja } },
    interpolation: { escapeValue: false },
  }),
);

describe("what is said of a result", () => {
  it("says what each kind is known by, and leaves out what is not known", () => {
    expect(said(hit(K.USER, {}))).toEqual([["handle", "@hina"]]);
    expect(said(hit(K.CHANNEL, { handle: "tv", subscriber_count: 12_000 }))).toEqual([
      ["handle", "@tv"],
      ["size", "登録者 1.2万人"],
    ]);
    expect(said(hit(K.HASHTAG, { note_count: 3 }))).toEqual([["size", "ノート 3件"]]);
    expect(said(hit(K.COMMUNITY, { handle: "club", member_count: 2 }))).toEqual([
      ["handle", "@club"],
      ["audience", "メンバー 2人"],
    ]);
    expect(said(hit(K.THREAD, { anonymous: true, reply_count: 0 }))[0]).toEqual(["detail", "匿名"]);
    expect(said(hit(K.STAMP_PACK, { official: true, stamp_count: 8 }))).toEqual([
      ["size", "スタンプ 8個"],
    ]);
  });

  it("says a reply, and when something that is announced will be", () => {
    expect(said(hit(K.NOTE, { reply_to_id: "9" })).map(([id]) => id)).toEqual([
      "author",
      "age",
      "reply",
    ]);
    const soon = hit(
      K.LIVE,
      { status: live.StreamStatus.UPCOMING },
      { createdAt: { seconds: BigInt(NOW / 1000 + 86_400) } },
    );
    expect(said(soon)[1]?.[1]).toContain("1月5日");
  });

  it("calls on only what is on now", () => {
    expect(isOnNow(hit(K.LIVE, { status: live.StreamStatus.LIVE }))).toBe(true);
    expect(isOnNow(hit(K.LIVE, { status: live.StreamStatus.UPCOMING }))).toBe(false);
    expect(isOnNow(hit(K.SPACE, { state: spaces.SpaceState.LIVE }))).toBe(true);
    expect(isOnNow(hit(K.NOTE, { status: live.StreamStatus.LIVE }))).toBe(false);
  });

  it("says that an emoji moves and that it is sensitive", () => {
    expect(said(hit(K.EMOJI, { category: "ねこ", animated: true, sensitive: true }))).toEqual([
      ["detail", "ねこ"],
      ["detail", i18n.t("search:hit.animated")],
      ["sensitive", i18n.t("search:hit.contentWarning")],
    ]);
  });

  it("says in one line what kind it is and whose", () => {
    expect(hitLine(hit(K.USER, {}), words)).toBe("@hina · ひと");
    expect(hitLine(hit(K.NOTE, {}), words)).toBe("ノート · ひな");
    expect(hitLine(hit(K.HASHTAG, { note_count: 3 }), words)).toBe("ノート 3件");
  });
});
