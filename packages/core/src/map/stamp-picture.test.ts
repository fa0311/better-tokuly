import { create } from "@bufbuild/protobuf";
import { QueryClient } from "@tanstack/query-core";
import { social, stamp } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { stampPicture } from "./stamp-picture";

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
