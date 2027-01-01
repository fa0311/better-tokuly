import { type Drawn, type Happening, joinedPairs, type PinHost } from "@tokuly/core/happenings";
import { PIN } from "@tokuly/core/map";
import { nameAsGiven } from "#/components/identity";
import type { Crowd } from "../crowds";

/** What the camera shows, as the map reports it. */
export interface MapView {
  center: readonly [number, number];
  zoom: number;
  bearing: number;
}

export interface Spot {
  lng: number;
  lat: number;
}

/** A pin or stack where the engine anchors it, with its face for the layout. */
export interface Host extends PinHost {
  spot: Spot;
  /** The ground a line to it ends at: under the pin itself, where that stands beside its spot. */
  end: Spot;
}

/** Whose pin stands on its own, and where: a friend's, or in a replay whoever is on their way. */
export interface LonePin {
  userId: string;
  position?: Spot;
  /** How far beside that spot it stands: fanned out of a stack. */
  offset?: readonly [number, number];
}

/**
 * What lies over what: the rings under the faces they go around, the stickers over them, what
 * bursts out on top. The map orders its markers by this number alone, not by their order as
 * children.
 */
export const LAYERS = {
  place: 0,
  ring: 1,
  /** A stack whose members are fanned out around it. */
  fanned: 2,
  own: 3,
  /** People, one over the other by where they stand (+ their rank, below 900): the nearer one in front. */
  pin: 4,
  stack: 1000,
  gathering: 1001,
  sos: 1002,
  sticker: 1003,
  pop: 1004,
};

/** The width of a face in a stack of pins (`UserFace` `md`). */
const STACK_FACE_POINTS = 44;

const mercator = ({ lng, lat }: Spot) => ({
  x: (lng + 180) / 360,
  y: 0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI),
});

const latitudeOf = (y: number) =>
  (Math.atan(Math.exp((0.5 - y) * 2 * Math.PI)) * 360) / Math.PI - 90;

/** The coordinate in the middle of what is visible, `[west, south, east, north]`. */
export function middleOf([west, south, east, north]: readonly [number, number, number, number]): [
  number,
  number,
] {
  const y = (mercator({ lng: 0, lat: south }).y + mercator({ lng: 0, lat: north }).y) / 2;
  return [(west + east) / 2, latitudeOf(y)];
}

/**
 * Where a coordinate is on the screen, in points: the layout is worked out in
 * JavaScript, the engine then draws at the coordinate itself. A tilted map is
 * taken as a flat one: only what gives way to what is decided by it.
 */
export function projector(view: MapView, width: number, height: number) {
  const world = 512 * 2 ** view.zoom;
  const middle = mercator({ lng: view.center[0], lat: view.center[1] });
  const turn = (-view.bearing * Math.PI) / 180;
  return (spot: Spot) => {
    const at = mercator(spot);
    const x = (at.x - middle.x) * world;
    const y = (at.y - middle.y) * world;
    return {
      x: width / 2 + x * Math.cos(turn) - y * Math.sin(turn),
      y: height / 2 + x * Math.sin(turn) + y * Math.cos(turn),
    };
  };
}

/** The coordinate at a point of the screen: `projector` the other way round. */
export function grounder(view: MapView, width: number, height: number) {
  const world = 512 * 2 ** view.zoom;
  const middle = mercator({ lng: view.center[0], lat: view.center[1] });
  const turn = (view.bearing * Math.PI) / 180;
  return ({ x, y }: { x: number; y: number }): Spot => {
    const [right, down] = [x - width / 2, y - height / 2];
    const at = {
      x: middle.x + (right * Math.cos(turn) - down * Math.sin(turn)) / world,
      y: middle.y + (right * Math.sin(turn) + down * Math.cos(turn)) / world,
    };
    return { lng: at.x * 360 - 180, lat: latitudeOf(at.y) };
  };
}

/** The pins, one's own among them, and the stacks as the layout's hosts. */
export function hostsOf({
  pins,
  crowds,
  own,
  viewerId,
  pinHeight,
  project,
  ground,
}: {
  /** The pins that stand on their own. */
  pins: readonly LonePin[];
  crowds: readonly Crowd[];
  own: Spot | null;
  viewerId: string;
  /** From the top of the face to the point the pin stands on. */
  pinHeight: number;
  project(spot: Spot): { x: number; y: number };
  ground(point: { x: number; y: number }): Spot;
}): Host[] {
  const hosts: Host[] = [];
  /** A pin stands on its spot: the face is above it. */
  const pin = (id: string, spot: Spot, beside?: readonly [number, number]) => {
    const foot = project(spot);
    const [x, y] = [foot.x + (beside?.[0] ?? 0), foot.y + (beside?.[1] ?? 0)];
    hosts.push({
      id,
      memberIds: [id],
      size: PIN.points,
      spot,
      end: beside ? ground({ x, y }) : spot,
      x,
      y: y - pinHeight + PIN.points / 2,
    });
  };
  if (own && viewerId) pin(viewerId, { lng: own.lng, lat: own.lat });
  for (const { key, lng, lat, members } of crowds)
    hosts.push({
      id: `crowd-${key}`,
      memberIds: members.map((member) => member.userId),
      size: STACK_FACE_POINTS,
      spot: { lng, lat },
      end: { lng, lat },
      ...project({ lng, lat }),
    });
  for (const { userId, position, offset } of pins)
    if (position) pin(userId, { lng: position.lng, lat: position.lat }, offset);
  return hosts;
}

/** A thing of the layout tied to the ground: the map keeps it there while the camera moves. */
export interface Placed {
  entry: Drawn;
  spot: Spot;
  /** From the spot to the middle of the bubble or badge. */
  offset: [number, number];
  /** From the spot to the middle of the face, for its ring. */
  face?: [number, number];
}

export function placed(
  drawn: readonly Drawn[],
  hosts: readonly Host[],
  project: (spot: Spot) => { x: number; y: number },
): Placed[] {
  return drawn.flatMap((entry) => {
    const host = hosts.find(({ id }) => entry.key === `pin:${id}`);
    const spot = entry.ground ?? host?.spot;
    if (!spot) return [];
    const foot = project(spot);
    return [
      {
        entry,
        spot,
        offset: [entry.x - foot.x, entry.y - foot.y],
        face: host && [host.x - foot.x, host.y - foot.y],
      },
    ];
  });
}

/** Whether both look the same, open the same and stand at the same spot. */
export function samePlaced(one: Placed, other: Placed): boolean {
  const [a, b] = [one.entry, other.entry];
  const near = (x: number, y: number) => Math.abs(x - y) < 0.5;
  return (
    a.key === b.key &&
    a.form === b.form &&
    a.unseen === b.unseen &&
    a.top.kind === b.top.kind &&
    a.top.emoji === b.top.emoji &&
    a.top.picture === b.top.picture &&
    a.top.path === b.top.path &&
    a.top.startedAt === b.top.startedAt &&
    a.top.user?.avatar?.url === b.top.user?.avatar?.url &&
    nameAsGiven(a.top) === nameAsGiven(b.top) &&
    a.faces.length === b.faces.length &&
    a.faces.every(
      ({ id, avatar }, index) =>
        id === b.faces[index]?.id && avatar?.url === b.faces[index]?.avatar?.url,
    ) &&
    a.things.length === b.things.length &&
    a.things.every(({ id }, index) => id === b.things[index]?.id) &&
    a.top.id === b.top.id &&
    one.spot.lng === other.spot.lng &&
    one.spot.lat === other.spot.lat &&
    near(one.offset[0], other.offset[0]) &&
    near(one.offset[1], other.offset[1])
  );
}

/** A line of the layer: whom it joins, and its way. */
export interface Line {
  id: string;
  spots: Spot[];
}

/** Whether both ends are where they were: the way between them is worked out from these. */
export function sameLine(one: Line, other: Line): boolean {
  const same = (at: number) => {
    const [a, b] = [one.spots.at(at), other.spots.at(at)];
    return a?.lng === b?.lng && a?.lat === b?.lat;
  };
  return one.id === other.id && same(0) && same(-1);
}

/** One line between two who are in one call or room, bent like a thrown rope. */
export function gatheredLines(
  shown: readonly Happening[],
  hosts: readonly Host[],
  viewerId: string,
  sosIds: ReadonlySet<string>,
): Line[] {
  const hostOf = (id: string) => hosts.find((host) => host.memberIds.includes(id));
  return joinedPairs(shown, viewerId, sosIds).flatMap((pair) => {
    const [from, to] = pair.map(hostOf);
    return from && to && from !== to ? [{ id: pair.join(" "), spots: bent(from.end, to.end) }] : [];
  });
}

const STEPS = 24;

function bent(from: Spot, to: Spot): Spot[] {
  const dLng = to.lng - from.lng;
  const dLat = to.lat - from.lat;
  // Sideways, always to the north: a degree of longitude is shorter than one of latitude.
  const narrow = Math.cos((from.lat * Math.PI) / 180);
  const side = dLng < 0 ? -1 : 1;
  const middle = {
    lng: from.lng + dLng / 2 - ((side * dLat) / narrow) * 0.22,
    lat: from.lat + dLat / 2 + side * dLng * narrow * 0.22,
  };
  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const t = step / STEPS;
    const mix = (a: number, b: number, c: number) =>
      (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c;
    return { lng: mix(from.lng, middle.lng, to.lng), lat: mix(from.lat, middle.lat, to.lat) };
  });
}

/** The point `way` (0 to 1) along a line. */
export function along(line: readonly Spot[], way: number): Spot {
  const at = Math.min(line.length - 1, Math.max(0, way * (line.length - 1)));
  const from = line[Math.floor(at)] as Spot;
  const to = line[Math.ceil(at)] as Spot;
  const part = at % 1;
  return {
    lng: from.lng + (to.lng - from.lng) * part,
    lat: from.lat + (to.lat - from.lat) * part,
  };
}
