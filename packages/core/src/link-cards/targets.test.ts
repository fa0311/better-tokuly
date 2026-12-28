import { create } from "@bufbuild/protobuf";
import { common, engagement } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { firstOwnLink, isOwnLink, ownLinkPath } from "../links";
import { linkTargetLoader, toLinkCard } from "./index";

const ORIGIN = "https://tokuly.example";

function target(
  url: string,
  fields: { available?: boolean; title?: string; imageUrl?: string; emoji?: string } = {},
  type = common.SubjectType.VIDEO,
) {
  const available = fields.available ?? true;
  return create(engagement.LinkTargetSchema, {
    url,
    subject: {
      subject: { type, id: available ? "id-1" : "" },
      available,
      title: fields.title ?? "",
      imageUrl: fields.imageUrl ?? "",
      emoji: fields.emoji ?? "",
    },
  });
}

describe("links of this instance", () => {
  it("are told from other sites by host and port, not by scheme", () => {
    expect(isOwnLink("https://tokuly.example/watch/abc", ORIGIN)).toBe(true);
    expect(isOwnLink("http://tokuly.example/watch/abc", ORIGIN)).toBe(true);
    expect(isOwnLink("https://tokuly.example:8443/watch/abc", ORIGIN)).toBe(false);
    expect(isOwnLink("https://tokuly.example.evil.test/watch/abc", ORIGIN)).toBe(false);
    expect(isOwnLink("https://example.com/", ORIGIN)).toBe(false);
    expect(isOwnLink("javascript:alert(1)", ORIGIN)).toBe(false);
    expect(isOwnLink("not a link", ORIGIN)).toBe(false);
    expect(isOwnLink("http://localhost:53000/u/a", "http://localhost:53000")).toBe(true);
    expect(isOwnLink("http://localhost:58081/u/a", "http://localhost:53000")).toBe(false);
  });

  it("the first one in a text is the one that gets a card", () => {
    const text =
      "これ https://example.com/a と https://tokuly.example/notes/1を見て https://tokuly.example/u/b";
    expect(firstOwnLink(text, ORIGIN)).toBe("https://tokuly.example/notes/1");
    expect(firstOwnLink("https://example.com/a だけ", ORIGIN)).toBeUndefined();
    expect(ownLinkPath("https://tokuly.example/watch/abc?t=10#c")).toBe("/watch/abc?t=10#c");
    expect(ownLinkPath("nope")).toBe("");
  });
});

describe("the card of a link", () => {
  it("is plain when the link names no thing", () => {
    expect(toLinkCard(null)).toEqual({ status: "plain" });
    expect(toLinkCard(create(engagement.LinkTargetSchema, { url: "https://x.test/" }))).toEqual({
      status: "plain",
    });
  });

  it("says nothing of a thing the viewer may not see", () => {
    const card = toLinkCard(
      target("u", { available: false, title: "", imageUrl: "" }, common.SubjectType.NOTE),
    );
    expect(card).toEqual({ status: "unavailable", kind: "note" });
  });

  it("carries what to show, the owner and the state", () => {
    const live = target(
      "u",
      { title: "配信", imageUrl: "https://tokuly.example/media/x.webp" },
      common.SubjectType.LIVE_STREAM,
    );
    live.state = engagement.SubjectState.ON_AIR;
    expect(toLinkCard(live)).toMatchObject({
      status: "available",
      kind: "live",
      title: "配信",
      state: "onAir",
    });
    expect(toLinkCard(target("u", {}, common.SubjectType.PLACE))).toMatchObject({ emoji: "📍" });
    expect(toLinkCard(target("u", { emoji: "☕" }, common.SubjectType.PLACE))).toMatchObject({
      emoji: "☕",
    });
    expect(toLinkCard(target("u", {}, common.SubjectType.PLAN))).toMatchObject({
      kind: "plan",
      state: undefined,
    });
    expect(toLinkCard(target("u", {}, common.SubjectType.COMMUNITY_THREAD))).toMatchObject({
      kind: "thread",
    });
  });
});

describe("the loader", () => {
  it("asks once for the links of one moment, in batches of twenty", async () => {
    vi.useFakeTimers();
    const resolveLinks = vi.fn(async ({ urls }: { urls: string[] }) => ({
      targets: urls.map((url) => target(url)),
    }));
    const load = linkTargetLoader(() => ({ resolveLinks }) as never);
    const urls = Array.from({ length: 25 }, (_, index) => `${ORIGIN}/watch/${index}`);
    const asked = [...urls, urls[0] as string].map((url) => load(url));
    await vi.runAllTimersAsync();
    const answers = await Promise.all(asked);
    expect(resolveLinks).toHaveBeenCalledTimes(2);
    expect(resolveLinks.mock.calls.map(([request]) => request.urls.length)).toEqual([20, 5]);
    expect(answers.map((answer) => answer?.url)).toEqual([...urls, urls[0]]);
    vi.useRealTimers();
  });

  it("fails everyone who waited on a batch that failed", async () => {
    const load = linkTargetLoader(
      () => ({ resolveLinks: () => Promise.reject(new Error("offline")) }) as never,
    );
    await expect(load(`${ORIGIN}/watch/1`)).rejects.toThrow("offline");
  });
});
