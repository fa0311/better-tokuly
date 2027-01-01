// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const livekit = {
  Room: { getLocalDevices: vi.fn() },
  supportsAudioOutputSelection: vi.fn(),
};
vi.mock("livekit-client", () => livekit);

const { listAudioDevices } = await import("./session");

beforeEach(() => {
  livekit.Room.getLocalDevices.mockImplementation(async (kind: string) => [
    { kind, deviceId: kind, label: kind },
  ]);
});

describe("listAudioDevices", () => {
  it.each([true, false])("offers a speaker where a call can play on it: %s", async (can) => {
    livekit.supportsAudioOutputSelection.mockReturnValue(can);
    const { microphones, speakers } = await listAudioDevices();
    expect(microphones).toHaveLength(1);
    expect(speakers).toHaveLength(can ? 1 : 0);
  });
});
