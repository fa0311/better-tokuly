import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { noteHeard, saysPush } from "./heard";
import { readsHere, saysItself } from "./said-here";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const says = (push: { kind?: string; path?: string; notificationId?: string }, connected = true) =>
  saysPush({ kind: "note.reply", path: "/notes/1", notificationId: "", ...push }, { connected });

it("says an entry the connection brought, before its push or just after", async () => {
  noteHeard("a");
  expect(await says({ notificationId: "a" })).toBe(true);
  const early = says({ notificationId: "b" });
  await vi.advanceTimersByTimeAsync(300);
  noteHeard("b");
  expect(await early).toBe(true);
});

it("leaves to the system what it did not hear of, and everything while the connection is down", async () => {
  const unheard = says({ notificationId: "c" });
  await vi.advanceTimersByTimeAsync(1000);
  expect(await unheard).toBe(false);
  noteHeard("d");
  expect(await says({ notificationId: "d" }, false)).toBe(false);
});

it("leaves what has no entry to the system, unless it is read or said on screen", async () => {
  const message = { kind: "chat.message", path: "/chat/1" };
  expect(await says(message)).toBe(false);
  const twice = [readsHere("/chat/1"), readsHere("/chat/1")];
  twice[0]?.();
  expect(await says(message)).toBe(true);
  expect(await says({ ...message, path: "/chat/2" })).toBe(false);
  twice[1]?.();
  expect(await says(message)).toBe(false);

  const off = saysItself(["social.knock"]);
  expect(await says({ kind: "social.knock" })).toBe(true);
  off();
  expect(await says({ kind: "social.knock" })).toBe(false);
});
