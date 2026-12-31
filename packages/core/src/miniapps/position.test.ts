import type { Response } from "@tokuly/miniapp/protocol";
import { describe, expect, it, vi } from "vitest";
import { pageCalls } from "./page";
import { handPosition, type PositionHost } from "./position";

const HERE = { latitude: 35.6595, longitude: 139.7005, accuracy: 12, timestamp: 1_767_000_000_000 };

/** A mini app that asked, what it hears, and an app that gives `HERE` unless told otherwise. */
function asking(changes: Partial<PositionHost> = {}) {
  const heard: Response[] = [];
  const calls = pageCalls((response) => heard.push(response));
  const host = {
    allowed: vi.fn(async () => true),
    read: vi.fn(async () => HERE),
    unknown: vi.fn(),
    ...changes,
  };
  return { heard, calls, host, asked: calls.asked("1", { method: "getCurrentPosition" }) };
}

const refused = (heard: Response[]) =>
  heard.map((response) => "error" in response && response.error.data.reason);

describe("handPosition", () => {
  it("hands over one reading, once", async () => {
    const { heard, host, asked } = asking();
    await handPosition(asked, host);
    expect(heard).toEqual([{ jsonrpc: "2.0", id: "1", result: HERE }]);
    expect(host.read).toHaveBeenCalledTimes(1);
    expect(host.unknown).not.toHaveBeenCalled();
  });

  it("refuses without reading where the system does not allow it", async () => {
    for (const allowed of [async () => false, () => Promise.reject(new Error("no answer"))]) {
      const { heard, host, asked } = asking({ allowed });
      await handPosition(asked, host);
      expect(refused(heard)).toEqual(["POSITION_UNAVAILABLE"]);
      expect(host.read).not.toHaveBeenCalled();
      expect(host.unknown).not.toHaveBeenCalled();
    }
  });

  it("tells the person and the mini app when the device does not know", async () => {
    for (const read of [async () => undefined, () => Promise.reject(new Error("timeout"))]) {
      const { heard, host, asked } = asking({ read });
      await handPosition(asked, host);
      expect(refused(heard)).toEqual(["POSITION_UNAVAILABLE"]);
      expect(host.unknown).toHaveBeenCalledTimes(1);
    }
  });

  it("does not ask the device for a page that is gone, and tells the next page nothing", async () => {
    const { heard, calls, host, asked } = asking();
    calls.left();
    await handPosition(asked, host);
    expect(host.read).not.toHaveBeenCalled();
    expect(heard).toEqual([]);
  });
});
