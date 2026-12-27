import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type MediaSessionError, watchOverWhep } from "./session";

/** A peer connection that connects only when the test says so. */
class Peer extends EventTarget {
  static last: Peer;
  iceGatheringState = "complete";
  connectionState = "new";
  localDescription = { sdp: "offer" };
  constructor() {
    super();
    Peer.last = this;
  }
  addTransceiver() {}
  async createOffer() {
    return {};
  }
  async setLocalDescription() {}
  async setRemoteDescription() {}
  become(state: string) {
    this.connectionState = state;
    this.dispatchEvent(new Event("connectionstatechange"));
  }
  close() {
    this.connectionState = "closed";
  }
}

const requests: string[] = [];

beforeEach(() => {
  vi.useFakeTimers();
  requests.length = 0;
  vi.stubGlobal("RTCPeerConnection", Peer);
  vi.stubGlobal("MediaStream", class {});
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    requests.push(`${init.method} ${url}`);
    return new Response("answer", { status: 201, headers: { location: "/whep/session" } });
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const watch = (signal = new AbortController().signal) =>
  watchOverWhep("https://media.test/whep", "token", () => {}, signal);
const ended = ["POST https://media.test/whep", "DELETE https://media.test/whep/session"];

describe("watchOverWhep", () => {
  it("gives the session once the connection is up", async () => {
    const session = watch();
    await vi.advanceTimersByTimeAsync(100);
    Peer.last.become("connected");
    expect((await session).connection.connectionState).toBe("connected");
    await vi.advanceTimersByTimeAsync(60_000);
    expect(requests).toEqual(["POST https://media.test/whep"]);
  });

  it("gives up, here and on the server, where no connection comes up", async () => {
    const failed = watch().catch((error: MediaSessionError) => error.status);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await failed).toBe(0);
    expect(Peer.last.connectionState).toBe("closed");
    expect(requests).toEqual(ended);
  });

  it("ends the session of whoever leaves before it is up", async () => {
    const leaving = new AbortController();
    const failed = watch(leaving.signal).catch((error: MediaSessionError) => error.status);
    await vi.advanceTimersByTimeAsync(100);
    leaving.abort();
    expect(await failed).toBe(0);
    expect(requests).toEqual(ended);
  });
});
