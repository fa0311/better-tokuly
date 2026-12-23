import { create, fromBinary, toBinary } from "@bufbuild/protobuf";
import * as common from "@tokuly/api/gen/tokuly/common/v1/common_pb.js";
import * as geo from "@tokuly/api/gen/tokuly/geo/v1/geo_pb.js";
import * as realtime from "@tokuly/api/gen/tokuly/realtime/v1/realtime_pb.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RealtimeClient } from "./client.js";

/**
 * React Native's `WebSocket`, as far as a client can tell: it has no
 * `bufferedAmount` (declared, never set), and closing says nothing more than
 * a code and a reason. The real transport runs on it here.
 */
class PhoneSocket {
  static readonly OPEN = 1;
  static last: PhoneSocket;
  readyState = 0;
  binaryType = "blob";
  readonly sent: realtime.ClientFrame[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: ArrayBuffer }) => void) | null = null;
  onclose: ((event: { code: number; reason: string }) => void) | null = null;
  onerror: (() => void) | null = null;

  constructor() {
    PhoneSocket.last = this;
    queueMicrotask(() => {
      this.readyState = PhoneSocket.OPEN;
      this.onopen?.();
    });
  }
  send(bytes: Uint8Array): void {
    this.sent.push(fromBinary(realtime.ClientFrameSchema, bytes));
  }
  close(): void {
    this.readyState = 3;
    this.onclose?.({ code: 1000, reason: "" });
  }
  server(frame: Parameters<typeof create<typeof realtime.ServerFrameSchema>>[1]): void {
    const bytes = toBinary(realtime.ServerFrameSchema, create(realtime.ServerFrameSchema, frame));
    this.onmessage?.({ data: new Uint8Array(bytes).buffer });
  }
  get locations(): realtime.ClientFrame[] {
    return this.sent.filter((frame) => frame.body.case === "location");
  }
}

const sample = (sequence: bigint) =>
  create(geo.LocationSampleSchema, { position: { lat: 35.66, lng: 139.7 }, sequence });

let client: RealtimeClient;

beforeEach(async () => {
  vi.stubGlobal("WebSocket", PhoneSocket);
  client = new RealtimeClient({
    getEndpoints: async () => ({
      webtransportUrl: "",
      webtransportCertHashes: [],
      websocketUrl: "ws://test",
    }),
    getAccessToken: async () => "token",
    platform: common.Platform.ANDROID,
    appVersion: "test",
    deviceId: "device",
    webTransport: false,
  });
  client.start();
  await vi.waitFor(() => expect(PhoneSocket.last?.sent).toHaveLength(1));
  PhoneSocket.last.server({
    replyTo: PhoneSocket.last.sent[0]?.id ?? 0n,
    body: { case: "welcome", value: { protocolVersion: 2 } },
  });
  expect(client.connectionStatus).toBe("connected");
});

afterEach(() => {
  client.stop();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("a position over a socket without bufferedAmount", () => {
  it("is sent, and accepted once the server says so", async () => {
    const outcome = client.sendLocation(sample(1n));
    const [frame] = PhoneSocket.last.locations;
    expect(frame?.id).not.toBe(0n);
    PhoneSocket.last.server({ replyTo: frame?.id, body: { case: "ack", value: {} } });
    expect(await outcome).toBe("accepted");
  });

  it("is dropped while the one before it is on its way, and the next goes out again", async () => {
    const first = client.sendLocation(sample(1n));
    expect(await client.sendLocation(sample(2n))).toBe("busy");
    expect(PhoneSocket.last.locations).toHaveLength(1);
    PhoneSocket.last.server({
      replyTo: PhoneSocket.last.locations[0]?.id,
      body: { case: "ack", value: {} },
    });
    expect(await first).toBe("accepted");
    void client.sendLocation(sample(3n));
    expect(PhoneSocket.last.locations).toHaveLength(2);
  });

  it("is told apart when the server wants fewer and when it refuses", async () => {
    const answer = async (code: string, message: string) => {
      const outcome = client.sendLocation(sample(1n));
      PhoneSocket.last.server({
        replyTo: PhoneSocket.last.locations.at(-1)?.id,
        body: { case: "error", value: { code, message, fatal: false } },
      });
      return outcome;
    };
    expect(await answer("resource_exhausted", "RATE_LIMITED")).toBe("busy");
    expect(await answer("invalid_argument", "LOCATION_INVALID")).toBe("refused");
    expect(await answer("unavailable", "BUS_UNAVAILABLE")).toBe("failed");
  });

  it("fails when no answer comes, so that it can go another way", async () => {
    vi.useFakeTimers();
    const outcome = client.sendLocation(sample(1n));
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await outcome).toBe("failed");
    // The next one is not held up by the lost one.
    void client.sendLocation(sample(2n));
    expect(PhoneSocket.last.locations).toHaveLength(2);
  });

  it("fails when the connection goes, at once without one", async () => {
    const outcome = client.sendLocation(sample(1n));
    PhoneSocket.last.close();
    expect(await outcome).toBe("failed");
    expect(await client.sendLocation(sample(2n))).toBe("failed");
  });
});
