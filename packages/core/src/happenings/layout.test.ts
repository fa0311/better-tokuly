import { common, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { bubbleBudget, drawnAt, type LayoutInput, layOut, type PinHost } from "./layout";
import type { Happening, HappeningKind } from "./model";

const thing = (id: string, userId: string, kind: HappeningKind, more: Partial<Happening> = {}) =>
  ({
    id,
    kind,
    user: create(common.UserSummarySchema, { id: userId }),
    at: "pin",
    startedAt: 1,
    path: "",
    emoji: "📝",
    title: "",
    ...more,
  }) satisfies Happening;

const host = (id: string, x: number, y: number, memberIds = [id]): PinHost => ({
  id,
  memberIds,
  x,
  y,
  size: 60,
});

const view = (more: Partial<LayoutInput>): LayoutInput => ({
  shown: [],
  hosts: [],
  sosIds: new Set(),
  // One degree is 1000 points: enough to tell places apart.
  project: ({ lat, lng }) => ({ x: lng * 1000, y: lat * 1000 }),
  zoom: 15,
  width: 390,
  height: 800,
  calm: false,
  ...more,
});

describe("one thing at a pin", () => {
  const all = (["other", "post", "story", "plan", "together", "live"] as const).map((kind) =>
    thing(kind, "aoi", kind),
  );
  it("goes by the fixed order and counts the rest", () => {
    const tops = [];
    for (let shown = all; shown.length > 0; shown = shown.slice(0, -1)) {
      const [drawn] = layOut(view({ shown, hosts: [host("aoi", 100, 300)] }));
      tops.push([drawn?.top.kind, drawn?.more, drawn?.ring]);
    }
    expect(tops).toEqual([
      ["live", 5, "live"],
      ["together", 4, undefined],
      ["plan", 3, undefined],
      ["story", 2, "story"],
      ["post", 1, undefined],
      ["other", 0, undefined],
    ]);
  });

  it("shows what pops for the moment it pops, whatever else is there; the ring stays", () => {
    const hosts = [host("aoi", 100, 300)];
    const shown = [thing("s", "aoi", "story"), thing("n", "aoi", "post")];
    const [drawn] = layOut(view({ shown, hosts, popping: new Set(["n"]) }));
    expect(drawn).toMatchObject({ top: { id: "n" }, more: 1, ring: "story" });
    expect(layOut(view({ shown, hosts }))[0]?.top.id).toBe("s");
  });

  it("lets what began to pop first have its turn before the more urgent one", () => {
    const hosts = [host("aoi", 100, 300)];
    const shown = [thing("s", "aoi", "story"), thing("n", "aoi", "post")];
    const top = (...ids: string[]) =>
      layOut(view({ shown, hosts, popping: new Set(ids) }))[0]?.top.id;
    expect(top("n", "s")).toBe("n");
    expect(top("s")).toBe("s");
  });

  it("is silent while they have an SOS running", () => {
    const hosts = [host("aoi", 100, 300)];
    expect(layOut(view({ shown: all, hosts, sosIds: new Set(["aoi"]) }))).toEqual([]);
  });

  it("counts a stack of people together, without a ring", () => {
    const shown = [thing("a", "aoi", "live"), thing("m", "mei", "post")];
    const [drawn] = layOut(view({ shown, hosts: [host("s", 100, 300, ["aoi", "mei"])] }));
    expect(drawn).toMatchObject({ top: { id: "a" }, more: 1, ring: undefined });
  });

  it("draws nothing for someone without a pin here", () => {
    expect(layOut(view({ shown: all }))).toEqual([]);
  });
});

describe("density", () => {
  it("allows more the closer the map and the larger the screen", () => {
    expect(bubbleBudget(15, 390, 800)).toBe(26);
    expect(bubbleBudget(4, 390, 800)).toBe(9);
    expect(bubbleBudget(15, 1920, 1080)).toBe(40);
  });

  it("covers no bubble with another, and shows the others as badges", () => {
    const people = Array.from({ length: 60 }, (_, index) => `p${index}`);
    const hosts = people.map((id, index) =>
      host(id, 30 + (index % 8) * 46, 80 + (index >> 3) * 80),
    );
    const shown = people.map((id) => thing(id, id, "post"));
    const drawn = layOut(view({ shown, hosts }));
    const bubbles = drawn.filter((entry) => entry.form === "bubble");
    expect(drawn).toHaveLength(60);
    expect(bubbles.length).toBeLessThanOrEqual(26);
    for (const [index, one] of bubbles.entries())
      for (const other of bubbles.slice(index + 1))
        expect(
          Math.max(Math.abs(one.x - other.x), Math.abs(one.y - other.y)),
        ).toBeGreaterThanOrEqual(52);
    expect(layOut(view({ shown: [...shown].reverse(), hosts: [...hosts].reverse() }))).toEqual(
      drawn,
    );
  });

  it("puts what someone posted where they stand on their pin, and no bubble on another's face", () => {
    const here = thing("here", "aoi", "post", { at: { lat: 0.38, lng: 0.1 } });
    const hosts = [host("aoi", 100, 300)];
    expect(layOut(view({ shown: [here], hosts }))).toMatchObject([{ key: "pin:aoi" }]);
    const others = [...hosts, host("mei", 100, 230)];
    expect(layOut(view({ shown: [here], hosts: others }))).toMatchObject([
      { key: "pin:aoi", form: "badge" },
    ]);
  });

  it("stacks what is at one place", () => {
    const at = { lat: 0.3, lng: 0.2 };
    const shown = [
      thing("old", "aoi", "post", { at }),
      thing("new", "mei", "post", { at, startedAt: 2 }),
    ];
    const drawn = layOut(view({ shown }));
    expect(drawn).toHaveLength(1);
    expect(drawn[0]).toMatchObject({ key: "place:new", more: 1, top: { id: "new" } });
  });

  it("calm keeps what goes on right now, as badges", () => {
    const shown = [thing("a", "aoi", "live"), thing("m", "mei", "post")];
    const hosts = [host("aoi", 100, 300), host("mei", 300, 300)];
    expect(layOut(view({ shown, hosts, calm: true }))).toMatchObject([
      { key: "pin:aoi", form: "badge", ring: "live" },
    ]);
  });
});

it("a tap finds the bubble under it and leaves the face to the pin", () => {
  const shown = [thing("a", "aoi", "post")];
  const drawn = layOut(view({ shown, hosts: [host("aoi", 100, 300)] }));
  expect(drawnAt(drawn, 110, 225)?.key).toBe("pin:aoi");
  expect(drawnAt(drawn, 100, 300)).toBeUndefined();
});
