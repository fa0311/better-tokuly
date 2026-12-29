import { create } from "@bufbuild/protobuf";
import { QueryClient } from "@tanstack/query-core";
import { social, stamp } from "@tokuly/api";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { MapEffect } from "./effects";
import { stampPicture, withStampName } from "./stamp-picture";

describe("the picture of a thrown stamp", () => {
  /** What is shown for a stamp thrown with `imageUrl`, where the store answers `found`; and what the store was asked. */
  const shown = async (
    init: Parameters<typeof create<typeof social.MapReactionSchema>>[1],
    found: () => string | undefined = () => "/store.webp",
    load = async (url: string) => `loaded:${url}`,
  ) => {
    const asked: unknown[] = [];
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const store = () =>
      ({
        getStamp: async (request: unknown) => {
          asked.push(request);
          const imageUrl = found();
          return create(stamp.GetStampResponseSchema, {
            stamp: imageUrl ? { stampRef: { id: "s", imageUrl } } : undefined,
          });
        },
      }) as never;
    const throwIt = () => stampPicture(client, store, create(social.MapReactionSchema, init), load);
    return { first: await throwIt(), again: await throwIt(), asked: asked.length };
  };
  const STAMP = social.MapReactionKind.STAMP;

  it("is looked up by its id, once, where the reaction brings no more", async () => {
    expect(await shown({ kind: STAMP, stamp: { id: "s" } })).toEqual({
      first: "loaded:/store.webp",
      again: "loaded:/store.webp",
      asked: 1,
    });
  });

  it("is the reaction's own where it brings one, and nothing where no stamp was thrown", async () => {
    const own = await shown({ kind: STAMP, stamp: { id: "s", imageUrl: "/own.webp" } });
    expect(own).toMatchObject({ first: "loaded:/own.webp", asked: 0 });
    expect(await shown({ kind: social.MapReactionKind.HEARTS })).toMatchObject({
      first: undefined,
      asked: 0,
    });
  });

  it("is none for a stamp that is gone, a store that fails and a picture that does not load", async () => {
    const thrown = { kind: STAMP, stamp: { id: "s" } };
    const fails = () => {
      throw new Error("down");
    };
    expect((await shown(thrown, () => undefined)).first).toBeUndefined();
    expect((await shown(thrown, fails)).first).toBeUndefined();
    expect((await shown(thrown, undefined, async () => fails())).first).toBeUndefined();
  });
});

describe("the name of a received stamp", () => {
  afterEach(() => vi.useRealTimers());
  const thrown = (init: Parameters<typeof create<typeof social.MapReactionSchema>>[1]) =>
    ({
      kind: "reaction",
      direction: "incoming",
      reaction: create(social.MapReactionSchema, init),
    }) satisfies MapEffect;
  const STAMP = { kind: social.MapReactionKind.STAMP, stamp: { id: "s" } };
  const nameOf = (effect: MapEffect) => effect.kind === "reaction" && effect.reaction.stamp?.name;
  const handedOn = (effect: MapEffect, getStamp: () => Promise<unknown>) => {
    const played: MapEffect[] = [];
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    withStampName(
      client,
      () => ({ getStamp }) as never,
      effect,
      (one) => played.push(one),
    );
    return played;
  };
  const found = async () =>
    create(stamp.GetStampResponseSchema, { stamp: { stampRef: { id: "s", name: "ねこ" } } });

  it("is looked up before the reaction is played", async () => {
    const played = handedOn(thrown(STAMP), found);
    expect(played).toEqual([]);
    await vi.waitFor(() => expect(played.map(nameOf)).toEqual(["ねこ"]));
  });

  it("is not waited for where there is none to find", () => {
    const hearts = thrown({ kind: social.MapReactionKind.HEARTS });
    const named = thrown({ ...STAMP, stamp: { id: "s", name: "いぬ" } });
    const knock: MapEffect = { kind: "newGround", region: undefined } as never;
    for (const effect of [hearts, named, knock]) expect(handedOn(effect, found)).toEqual([effect]);
  });

  it("keeps the reaction no longer than a moment, and plays it once", async () => {
    vi.useFakeTimers();
    let answer: (value: unknown) => void = () => undefined;
    const effect = thrown(STAMP);
    const played = handedOn(effect, () => new Promise((resolve) => (answer = resolve)));
    await vi.advanceTimersByTimeAsync(1_500);
    expect(played).toEqual([effect]);
    answer(await found());
    await vi.advanceTimersByTimeAsync(10);
    expect(played).toHaveLength(1);
    const failing = handedOn(effect, () => Promise.reject(new Error("down")));
    await vi.advanceTimersByTimeAsync(10);
    expect(failing).toEqual([effect]);
  });
});
