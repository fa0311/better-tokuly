import type { Drawn, Happening } from "@tokuly/core/happenings";
import { PIN } from "@tokuly/core/map";
import {
  along,
  gatheredLines,
  grounder,
  type Host,
  hostsOf,
  middleOf,
  placed,
  projector,
  sameLine,
  samePlaced,
} from "../happenings/geometry";

const HERE = { lng: 139.7, lat: 35.66 };
const view = { center: [HERE.lng, HERE.lat] as const, zoom: 15, bearing: 0 };

it("projects like the engine: the centre in the middle, north up, east right", () => {
  const project = projector(view, 400, 800);
  expect(project(HERE)).toEqual({ x: 200, y: 400 });
  // 0.001° of longitude at zoom 15: 512 × 2^15 / 360 000 points.
  expect(project({ lng: HERE.lng + 0.001, lat: HERE.lat }).x).toBeCloseTo(200 + 46.6, 1);
  expect(project({ lng: HERE.lng, lat: HERE.lat + 0.001 }).y).toBeLessThan(400);
});

it("finds the middle of the screen from what is visible, whatever the padding of the camera", () => {
  const [lng, lat] = middleOf([139.6, 0, 139.8, 60]);
  expect(lng).toBeCloseTo(139.7);
  // Halfway up a Mercator map from the equator to 60° north is 35.26°, not 30°.
  expect(lat).toBeCloseTo(35.264, 2);
});

it("finds the ground under a point of the screen, however the map is turned", () => {
  const turned = { ...view, bearing: 130 };
  const at = projector(turned, 400, 800)(grounder(turned, 400, 800)({ x: 260, y: 90 }));
  expect([at.x, at.y]).toEqual([expect.closeTo(260), expect.closeTo(90)]);
});

it("has a face that is fanned out of a stack where it stands, and a line end under it", () => {
  const project = projector(view, 400, 800);
  const [host] = hostsOf({
    pins: [{ userId: "aoi", position: HERE, offset: [-44, 0] }],
    crowds: [],
    own: null,
    viewerId: "me",
    pinHeight: 71,
    project,
    ground: grounder(view, 400, 800),
  });
  expect(host).toMatchObject({ x: 156, y: 400 - 71 + PIN.points / 2, spot: HERE });
  expect(project(host?.end ?? HERE).x).toBeCloseTo(156);
});

it("turns with the map: with east up, what lies east is above", () => {
  const east = projector({ ...view, bearing: 90 }, 400, 800)({ ...HERE, lng: HERE.lng + 0.001 });
  expect(east.x).toBeCloseTo(200);
  expect(east.y).toBeLessThan(400);
});

it("ties a bubble to the point its pin stands on, wherever the camera goes", () => {
  const at = (center: readonly [number, number]) => {
    const project = projector({ ...view, center }, 400, 800);
    const hosts = hostsOf({
      pins: [{ userId: "aoi", position: HERE } as never],
      crowds: [],
      own: null,
      viewerId: "me",
      pinHeight: 71,
      project,
      ground: grounder(view, 400, 800),
    });
    const face = hosts[0] as Host;
    const entry = { key: "pin:aoi", form: "bubble", x: face.x, y: face.y - 62 } as Drawn;
    return placed([entry], hosts, project)[0];
  };
  const here = at([HERE.lng, HERE.lat]);
  expect(here?.spot).toEqual(HERE);
  expect(here?.offset[1]).toBeCloseTo(-71 + PIN.points / 2 - 62);
  expect(at([HERE.lng + 0.01, HERE.lat])?.offset[0]).toBeCloseTo(here?.offset[0] ?? 1);
});

it("joins the viewer with those in their room, and friends in another with each other", () => {
  const host = (id: string, lng: number): Host => ({
    id,
    memberIds: [id],
    size: 44,
    spot: { lng, lat: 35 },
    end: { lng, lat: 35 },
    x: 0,
    y: 0,
  });
  const together = {
    id: "call:1:aoi",
    kind: "together",
    room: "call:1",
    user: { id: "aoi" },
  } as unknown as Happening;
  const lines = gatheredLines(
    [together],
    [host("me", 139), host("aoi", 140), host("ren", 141)],
    "me",
    new Set(),
  );
  expect(lines).toHaveLength(1);
  expect(lines[0]?.id).toBe("me aoi");
  const line = lines[0]?.spots ?? [];
  expect(along(line, 0)).toEqual({ lng: 139, lat: 35 });
  expect(along(line, 1).lng).toBeCloseTo(140);
  expect(along(line, 0.5).lat).toBeGreaterThan(35);
  expect(gatheredLines([together], [host("aoi", 140)], "me", new Set())).toEqual([]);
  const apart = ["aoi", "ren"].map(
    (id) => ({ ...together, id, kind: "room", user: { id } }) as Happening,
  );
  const between = gatheredLines(
    apart,
    [host("me", 139), host("aoi", 140), host("ren", 141)],
    "me",
    new Set(),
  );
  expect(between.map(({ id }) => id)).toEqual(["aoi ren"]);
});

it("leaves a thing alone that only got laid out again, and draws one that changed", () => {
  const of = (change: object = {}, top: object = {}) => {
    const thing = { id: "a", kind: "post", emoji: "📝", path: "/notes/1", startedAt: 1, ...top };
    const entry = {
      key: "pin:aoi",
      form: "bubble",
      top: thing,
      things: [thing],
      faces: [],
      ...change,
    };
    return {
      entry: entry as unknown as Drawn,
      spot: { ...HERE },
      offset: [0, -62] as [number, number],
    };
  };
  expect(samePlaced(of(), of())).toBe(true);
  expect(samePlaced(of(), { ...of(), spot: { ...HERE, lng: 139.8 } })).toBe(false);
  expect(samePlaced(of(), of({ form: "badge" }))).toBe(false);
  expect(samePlaced(of(), of({}, { id: "b" }))).toBe(false);
  expect(samePlaced(of(), of({}, { picture: "/new" }))).toBe(false);
  expect(samePlaced(of(), of({ faces: [{ id: "aoi" }] }))).toBe(false);
  expect(samePlaced(of(), of({ things: [{ id: "a" }, { id: "b" }] }))).toBe(false);
});

it("draws the line of a call again only when one of its ends moved", () => {
  const line = (lng: number) => ({ id: "aoi", spots: [HERE, { ...HERE, lng }] });
  expect(sameLine(line(140), line(140))).toBe(true);
  expect(sameLine(line(140), line(140.001))).toBe(false);
  expect(sameLine(line(140), { ...line(140), id: "ren" })).toBe(false);
});
