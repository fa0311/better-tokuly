import { afterEach, expect, it, vi } from "vitest";
import {
  type RemoteFileState,
  remoteFileQuery,
  remoteFileShown,
  remoteFileState,
} from "./remote-file";

const FILE = "https://here.example/api/media/remote/image/s/t";

/** A server that answers with these statuses, one after the other. */
function server(...statuses: number[]) {
  const answer = async () => new Response(null, { status: statuses.shift() });
  vi.stubGlobal("fetch", answer);
}

afterEach(() => void vi.unstubAllGlobals());

it("tells one that is still checked from one that is not there", async () => {
  server(200, 503, 504, 404);
  expect(await remoteFileState(FILE)).toBe("shown");
  expect(await remoteFileState(FILE)).toBe("checking");
  expect(await remoteFileState(FILE)).toBe("unreachable");
  expect(await remoteFileState(FILE)).toBe("gone");
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
  expect(await remoteFileState(FILE)).toBe("gone");
});

it("is asked about only once it did not load, and less and less often while it is checked", () => {
  expect(remoteFileQuery(FILE, 0).enabled).toBe(false);
  const { enabled, refetchInterval } = remoteFileQuery(FILE, 1);
  expect(enabled).toBe(true);
  const next = (data: RemoteFileState, dataUpdateCount: number) =>
    refetchInterval({ state: { data, dataUpdateCount } });
  expect([1, 2, 3, 9].map((times) => next("checking", times))).toEqual([
    5_000, 10_000, 20_000, 60_000,
  ]);
  expect([1, 9].map((times) => next("unreachable", times))).toEqual([60_000, 60_000]);
  expect([next("shown", 1), next("gone", 1)]).toEqual([false, false]);
});

it("loads again once after each check, and gives up on one that never loads", () => {
  expect(remoteFileShown(0, undefined)).toEqual({ state: "shown", attempt: 0 });
  expect(remoteFileShown(1, undefined)).toEqual({ state: "shown", attempt: 0 });
  expect(remoteFileShown(1, "checking").state).toBe("checking");
  expect(remoteFileShown(1, "shown")).toEqual({ state: "shown", attempt: 1 });
  expect(remoteFileShown(2, undefined)).toEqual({ state: "shown", attempt: 1 });
  expect(remoteFileShown(3, "shown").state).toBe("gone");
  expect(remoteFileShown(1, "gone").state).toBe("gone");
  expect(remoteFileShown(1, "unreachable").state).toBe("gone");
});
