import { SAID_AS_NEWS, SAID_WITH_EFFECTS } from "@tokuly/core/map";
import { saysItself } from "@tokuly/core/notifications/said-here";
import { useLive } from "#/features/chat/live";
import { whileOpen } from "../sync";

const mockConnection = { connectionStatus: "connected" };
jest.mock("#/lib/realtime", () => ({ realtime: () => mockConnection }));

const banner = (kind: string) => whileOpen({ kind, path: "/map" }).banner;
beforeEach(() => {
  mockConnection.connectionStatus = "connected";
  useLive.setState({ readingIds: [] });
});

it("leaves what the map says to the map, and shows it where the map is not open", () => {
  const kinds = [...SAID_WITH_EFFECTS, ...SAID_AS_NEWS];
  const off = saysItself(kinds);
  expect(kinds.filter(banner)).toEqual([]);
  expect(["chat.message", "geo.checkin"].every(banner)).toBe(true);
  off();
  expect(kinds.every(banner)).toBe(true);
});

it("shows it while the connection that brings it to the map is down", () => {
  const off = saysItself(["social.knock"]);
  mockConnection.connectionStatus = "disconnected";
  expect(whileOpen({ kind: "social.knock", path: "/map" })).toEqual({ banner: true, sound: true });
  off();
});

it("still sounds for an SOS the map says", () => {
  const off = saysItself(SAID_AS_NEWS);
  expect(whileOpen({ kind: "geo.sos", path: "/map" })).toEqual({ banner: false, sound: true });
  expect(whileOpen({ kind: "geo.place_alert", path: "/map" })).toEqual({
    banner: false,
    sound: false,
  });
  off();
});

it("is quiet about the talk being read", () => {
  useLive.setState({ readingIds: ["c1"] });
  expect(whileOpen({ kind: "chat.message", path: "/chat/c1" })).toEqual({
    banner: false,
    sound: false,
  });
  expect(whileOpen({ kind: "chat.message", path: "/chat/c2" }).banner).toBe(true);
});
