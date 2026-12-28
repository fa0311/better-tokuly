import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, geo, type MessageInitShape, social } from "@tokuly/api";
import type { ReactElement } from "react";
import type { WidgetInfo } from "react-native-android-widget";
import i18n from "#/lib/i18n";
import { drawWidget, layoutOf, messageFit } from "../drawing";
import { notSharing, parseSnapshot, type Snapshot, snapshotOf } from "../snapshot";

// The library's parts as it reads them: named boxes, texts and pictures.
jest.mock("#/platform/home-widget", () => ({
  homeWidgets: { FlexWidget: "Flex", TextWidget: "Text", ImageWidget: "Image" },
}));

const NOW = Date.UTC(2026, 11, 24, 3, 4, 0);
const friend = (
  id: string,
  name: string,
  init: MessageInitShape<typeof social.FriendSchema> = {},
) =>
  create(social.FriendSchema, {
    user: { id, handle: id, displayName: name },
    ...(init as object),
  });
const pin = (
  userId: string,
  minutesAgo: number,
  init: MessageInitShape<typeof geo.FriendLocationSchema> = {},
) =>
  create(geo.FriendLocationSchema, {
    userId,
    position: { lat: 35.66, lng: 139.7 },
    precision: geo.GhostMode.PRECISE,
    recordedAt: timestampFromMs(NOW - minutesAgo * 60_000),
    locality: { ja: "渋谷区", en: "Shibuya" },
    ...(init as object),
  });
const taken = (friends: social.Friend[], pins: geo.FriendLocation[]) =>
  snapshotOf(
    "s-me",
    {
      friends,
      locations: Object.fromEntries(pins.map((each) => [each.userId, each])),
      own: null,
      ghost: undefined,
    },
    null,
    NOW,
  );

const box = (width: number, height: number, fontScale = 1) =>
  ({ width, height, screenInfo: { fontScale } }) as WidgetInfo;
const LARGE = box(330, 260);

interface Part {
  type: string;
  props: Record<string, unknown>;
}

/** What the library is handed, as a flat list. */
function parts(element: unknown): Part[] {
  if (Array.isArray(element)) return element.flatMap(parts);
  if (!element || typeof element !== "object") return [];
  const { type, props } = element as ReactElement<Record<string, unknown>>;
  if (typeof type === "function") return parts((type as (props: unknown) => unknown)(props));
  return [{ type: type as string, props }, ...parts(props.children)];
}
const drawn = (
  snapshot: Snapshot | null,
  { signedOut = false, at = LARGE, now = NOW, face = (_: string): string | null => null } = {},
) => parts(drawWidget({ box: at, snapshot, signedOut, face, now }).light);
const texts = (list: Part[]) =>
  list.filter(({ type }) => type === "Text").map(({ props }) => props.text);
const links = (list: Part[]) =>
  list.flatMap(({ props }) =>
    props.clickActionData ? [(props.clickActionData as { uri: string }).uri] : [],
  );

afterEach(() => i18n.changeLanguage("ja"));

describe("a friend is drawn as the map draws them", () => {
  const words = (init: MessageInitShape<typeof geo.FriendLocationSchema>, minutesAgo = 5) =>
    texts(drawn(taken([friend("aoi", "あおい")], [pin("aoi", minutesAgo, init)]).snapshot)).slice(
      -3,
    );

  it("at their place, with how long ago", () => {
    const cafe = { placeName: "ブルーカフェ", placeEmoji: "☕" };
    expect(words({})).toEqual(["あおい", "5分前", "渋谷区"]);
    expect(words(cafe)).toEqual(["あおい", "5分前", "☕ ブルーカフェ"]);
    expect(words({ ...cafe, placeLabel: geo.PlaceLabel.HOME })).toEqual([
      "あおい",
      "5分前",
      "おうち",
    ]);
    expect(words({ locality: {} })).toEqual(["あおい", "5分前", "どこかにいるよ"]);
  });

  it("frozen: at the frozen spot and its time, told apart from an old pin by nothing", () => {
    expect(words({}, 26 * 60)).toEqual(["あおい", "1日前", "渋谷区"]);
  });

  it("blurred: the area alone, said to be one", () => {
    const init = {
      precision: geo.GhostMode.BLURRED,
      placeLabel: geo.PlaceLabel.HOME,
      placeName: "ブルーカフェ",
    };
    expect(words(init)).toEqual(["あおい", "5分前", "渋谷区 · このへん"]);
  });

  it("paused: where they were last, said to be off", () => {
    expect(words({ sharingPaused: true }, 60)).toEqual(["あおい", "1時間前", "渋谷区 · 共有オフ"]);
  });

  it("hidden: not at all, in the widget and in what is kept", () => {
    const { snapshot } = taken(
      [friend("aoi", "あおい"), friend("ren", "れん")],
      [pin("aoi", 1, { position: undefined })],
    );
    expect(snapshot.friends).toEqual([]);
    expect(texts(drawn(snapshot))).toEqual(["いまマップに出ているともだちはいないよ"]);
  });

  it("by the nickname they were given", () => {
    const { snapshot } = taken(
      [friend("aoi", "あおい", { nickname: "あーちゃん" })],
      [pin("aoi", 1)],
    );
    expect(snapshot.friends[0]?.name).toBe("あーちゃん");
  });

  it("keeps of a pin only what is drawn", () => {
    const { snapshot } = taken([friend("aoi", "あおい")], [pin("aoi", 5, { batteryPercent: 64 })]);
    expect(snapshot.friends).toEqual([
      {
        id: "aoi",
        name: "あおい",
        place: { area: { ja: "渋谷区", en: "Shibuya" } },
        blurred: false,
        paused: false,
        at: NOW - 5 * 60_000,
      },
    ]);
  });
});

describe("the widget", () => {
  const many = taken(
    ["a", "b", "c", "d", "e"].map((id) => friend(id, id)),
    ["a", "b", "c", "d", "e"].map((id, index) => pin(id, index + 1)),
  ).snapshot;

  it("ages with the time it is drawn at, not the time it was read at", () => {
    expect(texts(drawn(many, { now: NOW + 60 * 60_000 }))).toContain("1時間前");
  });

  it("speaks the app's language", async () => {
    await i18n.changeLanguage("en");
    expect(texts(drawn(many))).toEqual(expect.arrayContaining(["Friends right now", "1m ago"]));
  });

  it("opens a friend on the map from their row, and the map from everywhere else", () => {
    expect(links(drawn(many))).toEqual([
      "tokuly://map",
      ...["a", "b", "c", "d"].map((id) => `tokuly://map?friend=${id}`),
    ]);
    expect(links(drawn(null))).toEqual(["tokuly://map"]);
  });

  it("says in one line why nobody is there", () => {
    expect(texts(drawn(many, { signedOut: true }))).toEqual([
      "ログインすると、ともだちのいまがここに出るよ",
    ]);
    expect(texts(drawn(notSharing("s-me")))).toEqual([
      "位置情報の共有がオフだよ。オンにすると、ともだちのいまがここに出るよ",
    ]);
    expect(texts(drawn(null))).toEqual(["アプリを開くと、ともだちのいまがここに出るよ"]);
  });

  it("gives a picture the room its initial had", () => {
    const init = { user: { id: "a", handle: "a", displayName: "a", avatar: { url: "/m/a.webp" } } };
    const { snapshot, faces } = taken([friend("a", "a", init)], [pin("a", 1)]);
    const file = [...faces.keys()][0] ?? "";
    expect(snapshot.friends[0]?.face).toBe(file);
    const { face: size } = layoutOf(LARGE, 1);
    const face = (list: Part[]) =>
      list
        .map(({ props }) => props.style as { width?: number; height?: number })
        .find((style) => style?.width === size);
    const without = drawn(snapshot);
    const having = drawn(snapshot, { face: (name) => (name === file ? "file:///a" : null) });
    expect(having.some(({ type }) => type === "Image")).toBe(true);
    expect(face(having)).toMatchObject({ width: size, height: size });
    expect(face(without)).toMatchObject({ width: size, height: size });
  });
});

describe("what fits", () => {
  it("is one friend at the smallest size and four at the largest, with a heading where it does", () => {
    expect(layoutOf(box(180, 40), 4)).toMatchObject({ rows: 1, heading: null });
    expect(layoutOf(box(300, 130), 4)).toMatchObject({ rows: 2, heading: null });
    const all = layoutOf(LARGE, 4);
    expect(all.rows).toBe(4);
    expect(all.heading).not.toBeNull();
  });

  it("shrinks a message only as far as it takes to be read whole", () => {
    const message = "ログインすると、ともだちのいまがここに出るよ";
    expect(messageFit(box(360, 218), 16, message).fontSize).toBe(14);
    expect(messageFit(box(360, 218, 2), 16, message).fontSize).toBe(28);
    const { fontSize, lines } = messageFit(box(237, 90, 2), 12, message);
    expect(fontSize).toBeLessThan(28);
    expect(message.length * fontSize).toBeLessThanOrEqual(lines * (237 - 24));
    expect(messageFit(box(180, 40, 2), 6, message).fontSize).toBeGreaterThanOrEqual(8.5);
  });

  it("draws rows larger in a box with room to spare, the same however many friends there are", () => {
    const usual = layoutOf(box(360, 218), 4);
    const tall = layoutOf(box(360, 570), 4);
    expect(tall.face).toBeGreaterThan(usual.face);
    expect(layoutOf(box(360, 570), 1).face).toBe(tall.face);
    expect(layoutOf(box(180, 570), 4).face).toBe(usual.face);
  });

  it.each([
    [180, 40],
    [180, 102],
    [300, 220],
    [420, 600],
  ])("stays inside %i × %i at the largest text", (width, height) => {
    for (const fontScale of [0.85, 1, 1.3, 2]) {
      const { pad, rows, row, heading } = layoutOf(box(width, height, fontScale), 4);
      const taken = 2 * pad + rows * row + (rows - 1) * 8 + (heading === null ? 0 : heading + 8);
      expect(taken).toBeLessThanOrEqual(height + 0.01);
    }
  });
});

it("reads nothing from what it did not write", () => {
  expect(parseSnapshot(null)).toBeNull();
  expect(parseSnapshot("{")).toBeNull();
  expect(parseSnapshot('{"version":0,"friends":[]}')).toBeNull();
});
