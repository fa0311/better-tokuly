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
  covered: [],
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

  it("lets a post take its person's pin where it pops, from wherever they posted it", () => {
    const hosts = [host("aoi", 100, 300), host("mei", 160, 300)];
    const shown = [
      thing("l", "aoi", "live"),
      thing("m", "mei", "live", { startedAt: 2 }),
      thing("n", "aoi", "post", { at: { lat: 0.7, lng: 0.3 }, where: { id: "w", is: "person" } }),
    ];
    const during = layOut(view({ shown, hosts, popping: new Set(["n"]) }));
    expect(during[0]).toMatchObject({ key: "pin:aoi", form: "bubble", top: { id: "n" }, more: 1 });
    // The pin is where and as large as it was: only what is beside it changes.
    const after = layOut(view({ shown, hosts }));
    const aoi = after.find(({ key }) => key === "pin:aoi");
    expect(aoi).toMatchObject({ top: { id: "l" }, face: during[0]?.face });
    expect(after.map(({ key }) => key).sort()).toEqual(["pin:aoi", "pin:mei", "place:n"]);
  });

  it("draws what is about a place there with its author's face, popping or not, also beside them", () => {
    const about = (lat: number) =>
      thing("cafe", "aoi", "post", { at: { lat, lng: 0.1 }, where: { id: "w", is: "place" } });
    const hosts = [host("aoi", 100, 300)];
    for (const popping of [new Set<string>(), new Set(["cafe"])])
      expect(layOut(view({ shown: [about(0.6)], hosts, popping }))).toMatchObject([
        { key: "place:cafe", form: "bubble", faces: [{ id: "aoi" }] },
      ]);
    // Where they stand themselves, below the spot: their face stays free.
    const [beside] = layOut(view({ shown: [about(0.345)], hosts }));
    expect(beside).toMatchObject({ key: "place:cafe", form: "badge" });
    expect(beside?.y).toBeGreaterThan(345);
  });

  it("puts nothing on the pin of somebody with an SOS, whoever's it is and whatever pops", () => {
    const at = { lat: 0.33, lng: 0.1 };
    const shown = [
      thing("own", "aoi", "post"),
      thing("near", "mei", "post"),
      thing("cafe", "yui", "live", { at, where: { id: "w", is: "place" } }),
    ];
    const hosts = [host("aoi", 100, 300), host("mei", 92, 382)];
    const popping = new Set(["own", "near", "cafe"]);
    const drawn = layOut(view({ shown, hosts, popping, sosIds: new Set(["aoi"]) }));
    for (const { x, y, form } of drawn) {
      const reach = (60 + (form === "badge" ? 28 : 52)) / 2 - 16;
      expect(Math.max(Math.abs(x - 100), Math.abs(y - 300))).toBeGreaterThanOrEqual(reach);
    }
    expect(drawn.some(({ key }) => key === "pin:aoi")).toBe(false);
    // Nor on the pin of somebody else right under theirs: it would read as theirs.
    const under = [host("aoi", 100, 300), host("mei", 104, 296)];
    expect(
      layOut(view({ shown: shown.slice(0, 2), hosts: under, sosIds: new Set(["aoi"]) })),
    ).toEqual([]);
    // Nor on a stack one of whose people has one.
    const stack = [host("s", 100, 300, ["aoi", "mei"])];
    expect(
      layOut(view({ shown: shown.slice(0, 2), hosts: stack, sosIds: new Set(["aoi"]) })),
    ).toEqual([]);
  });

  it("draws nothing for someone without a pin here", () => {
    expect(layOut(view({ shown: all }))).toEqual([]);
  });
});

describe("several people on one spot", () => {
  const hosts = [host("s", 100, 300, ["aoi", "mei", "yui", "rin"])];
  const shown = [
    thing("a", "aoi", "live"),
    thing("a2", "aoi", "post"),
    thing("m", "mei", "post", { startedAt: 3 }),
    thing("y", "yui", "post", { startedAt: 2 }),
    thing("r", "rin", "other"),
  ];

  it("are a stack with their faces, none hidden by another, and no ring", () => {
    const [drawn] = layOut(view({ shown, hosts }));
    expect(drawn).toMatchObject({
      form: "stack",
      top: { id: "a" },
      more: 4,
      faces: [{ id: "aoi" }, { id: "mei" }, { id: "yui" }],
      ring: undefined,
    });
    expect(drawn?.things).toHaveLength(5);
  });

  it("are at the stack, which lies on the ground it means, when the server says where", () => {
    const here = { lat: 0.302, lng: 0.1 };
    const where = { id: "w", is: "person" } as unknown as Happening["where"];
    const shown = ["aoi", "mei"].map((id) => thing(id, id, "post", { at: here, where }));
    const [drawn, ...rest] = layOut(view({ shown, hosts: [host("s", 100, 300, ["aoi", "mei"])] }));
    expect(rest).toEqual([]);
    expect(drawn).toMatchObject({ key: "pin:s", form: "stack", more: 1 });
  });

  it("show whose it is while something of one of them pops, then are the stack again", () => {
    const [drawn] = layOut(view({ shown, hosts, popping: new Set(["m"]) }));
    expect(drawn).toMatchObject({ form: "bubble", top: { id: "m" }, faces: [{ id: "mei" }] });
  });

  it("is one bubble while only one of them did something", () => {
    const [drawn] = layOut(view({ shown: shown.slice(0, 2), hosts }));
    expect(drawn).toMatchObject({ form: "bubble", more: 1, faces: [{ id: "aoi" }] });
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

  it("keeps bubbles clear of what covers the top of the map: a badge at the face instead", () => {
    const shown = [thing("near", "aoi", "post"), thing("below", "mei", "post")];
    const hosts = [host("aoi", 100, 180), host("mei", 300, 240)];
    const drawn = layOut(view({ shown, hosts, covered: [{ top: 0, right: 390, bottom: 130 }] }));
    expect(Object.fromEntries(drawn.map(({ key, form }) => [key, form]))).toEqual({
      "pin:aoi": "badge",
      "pin:mei": "bubble",
    });
  });

  it("counts a row at the left as covering what is under it, and nothing beside it", () => {
    const shown = [thing("under", "aoi", "post"), thing("beside", "mei", "post")];
    const hosts = [host("aoi", 100, 280), host("mei", 300, 280)];
    const covered = [
      { top: 0, right: 390, bottom: 110 },
      { top: 110, right: 150, bottom: 260 },
    ];
    const drawn = layOut(view({ shown, hosts, covered }));
    expect(Object.fromEntries(drawn.map(({ key, form }) => [key, form]))).toEqual({
      "pin:aoi": "badge",
      "pin:mei": "bubble",
    });
  });

  it("has neither a bubble nor a badge under a card of the status line, and the map above it free", () => {
    const shown = ["above", "under", "edge", "beside"].map((id) => thing(id, id, "post"));
    const hosts = [
      host("above", 250, 180),
      host("under", 100, 280),
      host("edge", 180, 330),
      host("beside", 350, 280),
    ];
    const covered = [
      { top: 0, right: 390, bottom: 60 },
      { top: 220, right: 300, bottom: 300 },
    ];
    const drawn = layOut(view({ shown, hosts, covered }));
    expect(Object.fromEntries(drawn.map(({ key, form }) => [key, form]))).toEqual({
      "pin:above": "bubble",
      "pin:edge": "badge",
      "pin:beside": "bubble",
    });
  });

  it("puts a badge at a place below its spot where the map above it is covered", () => {
    const shown = [thing("there", "aoi", "post", { at: { lat: 0.3, lng: 0.2 } })];
    const [free] = layOut(view({ shown }));
    const spot = (free?.y ?? 0) + (free?.above ?? 0);
    const under = (bottom: number) =>
      layOut(view({ shown, covered: [{ top: 0, right: 390, bottom }] }));
    expect(under(spot - 20)).toMatchObject([{ form: "badge", y: spot + 20 }]);
    expect(under(spot + 20)).toEqual([]);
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
    expect(drawn[0]).toMatchObject({
      key: "place:new",
      form: "stack",
      more: 1,
      top: { id: "new" },
      faces: [{ id: "mei" }, { id: "aoi" }],
    });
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
