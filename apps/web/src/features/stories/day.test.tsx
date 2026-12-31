// @vitest-environment jsdom
import { common, create, moments } from "@tokuly/api";
import type { DayReel } from "@tokuly/core/stories";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { useInPlace } from "./day";
import { openStoryViewer, useStoryViewer } from "./viewer-store";

vi.mock("#/stores/session", async (original) => ({
  ...(await original<typeof import("#/stores/session")>()),
  useMe: () => ({ user: { id: "me" } }),
}));

const reels = (...ids: string[]) =>
  ids.map(
    (id): DayReel => ({
      user: create(common.UserSummarySchema, { id }),
      posts: [{ kind: "moment", moment: create(moments.MomentSchema, { id: `of-${id}` }) }],
      unseen: false,
    }),
  );

let row: ReturnType<typeof useInPlace>;
function Row({ day, isPending = false }: { day: DayReel[]; isPending?: boolean }) {
  row = useInPlace({ reels: day, isPending });
  return null;
}
const ids = () => row.reels.map(({ user }) => user.id);

it("has who comes in at its end while it is looked at, and in their place once the player lay over it", async () => {
  const root = createRoot(document.createElement("div"));
  const draw = (day: DayReel[], isPending?: boolean) =>
    act(async () => root.render(<Row day={day} isPending={isPending} />));
  await draw(reels("aoi"), true);
  expect(row.isPending).toBe(true);
  await draw(reels("aoi", "mio"));
  // Read again with somebody new and one of mine: the row stays, and nobody in it moves.
  const day = reels("me", "ren", "mio", "aoi");
  await draw(day, true);
  expect(row.isPending).toBe(false);
  expect(ids()).toEqual(["me", "aoi", "mio", "ren"]);

  row.play(row.reels[1] as DayReel);
  expect(useStoryViewer.getState().reels?.map(({ user }) => user?.id)).toEqual(ids());
  await act(async () => openStoryViewer(row.reels, { reelIndex: 1 }));
  await act(async () => useStoryViewer.setState({ reels: null }));
  expect(ids()).toEqual(["me", "ren", "mio", "aoi"]);
  await act(async () => root.unmount());
});
