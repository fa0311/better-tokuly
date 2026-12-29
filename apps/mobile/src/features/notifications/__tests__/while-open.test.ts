import { SAID_AS_NEWS, SAID_WITH_EFFECTS } from "@tokuly/core/map";
import { noteHeard } from "@tokuly/core/notifications/heard";
import { readsHere, saysItself } from "@tokuly/core/notifications/said-here";
import { whileOpen } from "../sync";

const mockConnection = { connectionStatus: "connected" };
jest.mock("#/lib/realtime", () => ({ realtime: () => mockConnection }));

const push = (kind: string, path = "/map", notificationId = "") =>
  whileOpen({ kind, path, notificationId });
/** Those of `kinds` whose push shows a banner. */
const banners = async (kinds: readonly string[]) => {
  const shown = await Promise.all(kinds.map((kind) => push(kind)));
  return kinds.filter((_, at) => shown[at]?.banner);
};
const SHOWN = { banner: true, sound: true };
const QUIET = { banner: false, sound: false };

beforeEach(() => {
  jest.useFakeTimers();
  mockConnection.connectionStatus = "connected";
});
afterEach(() => jest.useRealTimers());

it("leaves what the map says to the map, and shows it where the map is not open", async () => {
  const kinds = [...SAID_WITH_EFFECTS, ...SAID_AS_NEWS];
  const off = saysItself(kinds);
  expect(await banners(kinds)).toEqual([]);
  expect(await banners(["chat.message", "geo.checkin"])).toHaveLength(2);
  off();
  expect(await banners(kinds)).toEqual(kinds);
});

it("shows it while the connection that brings it to the map is down", async () => {
  const off = saysItself(["social.knock"]);
  mockConnection.connectionStatus = "disconnected";
  expect(await push("social.knock")).toEqual(SHOWN);
  off();
});

it("still sounds for an SOS the map says", async () => {
  const off = saysItself(SAID_AS_NEWS);
  expect(await push("geo.sos")).toEqual({ banner: false, sound: true });
  expect(await push("geo.place_alert")).toEqual(QUIET);
  off();
});

it("is quiet about the talk being read", async () => {
  const off = readsHere("/chat/c1");
  expect(await push("chat.message", "/chat/c1")).toEqual(QUIET);
  expect(await push("chat.message", "/chat/c2")).toEqual(SHOWN);
  off();
  expect(await push("chat.message", "/chat/c1")).toEqual(SHOWN);
});

describe("an inbox entry, which the app says in a toast", () => {
  it("is said once, whichever comes first", async () => {
    noteHeard("n1");
    expect(await push("note.reply", "/notes/1", "n1")).toEqual(QUIET);
    const early = push("note.reply", "/notes/2", "n2");
    jest.advanceTimersByTime(500);
    noteHeard("n2");
    expect(await early).toEqual(QUIET);
  });

  it("is a banner where the connection did not bring it", async () => {
    const missed = push("note.reply", "/notes/3", "n3");
    jest.advanceTimersByTime(1000);
    expect(await missed).toEqual(SHOWN);
    noteHeard("n4");
    mockConnection.connectionStatus = "disconnected";
    expect(await push("note.reply", "/notes/4", "n4")).toEqual(SHOWN);
  });

  it("still sounds for an SOS", async () => {
    noteHeard("n5");
    expect(await push("geo.sos", "/map", "n5")).toEqual({ banner: false, sound: true });
  });

  it("is said once too where the push may not say what it is of", async () => {
    jest.advanceTimersByTime(60_000);
    const alone = push("notification", "/notifications");
    jest.advanceTimersByTime(1000);
    expect(await alone).toEqual(SHOWN);
    noteHeard("n6");
    expect(await push("notification", "/notifications")).toEqual(QUIET);
  });
});
