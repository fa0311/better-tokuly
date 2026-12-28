import { describe, expect, it } from "vitest";
import { captureProblem, DEFAULT_DEVICE, deviceOptions } from "./capture";

const device = (kind: MediaDeviceKind, deviceId: string, label = "") =>
  ({ kind, deviceId, label, groupId: "", toJSON: () => ({}) }) as MediaDeviceInfo;

describe("captureProblem", () => {
  const named = (name: string) => Object.assign(new Error(name), { name });

  it("names a refusal, a missing device and anything else", () => {
    expect(captureProblem(named("NotAllowedError"), "camera")).toBe("denied");
    expect(captureProblem(named("NotFoundError"), "camera")).toBe("noDevice");
    expect(captureProblem(named("OverconstrainedError"), "camera")).toBe("noDevice");
    expect(captureProblem(named("NotReadableError"), "camera")).toBe("captureFailed");
    expect(captureProblem("?", "camera")).toBe("captureFailed");
  });

  it("never speaks of the camera and the microphone when a screen was asked for", () => {
    expect(captureProblem(named("NotAllowedError"), "screen")).toBe("notShared");
    expect(captureProblem(named("NotFoundError"), "screen")).toBe("captureFailed");
    expect(captureProblem(named("NotReadableError"), "screen")).toBe("captureFailed");
  });
});

describe("deviceOptions", () => {
  it("puts the system's choice first and numbers the devices it may not name yet", () => {
    const devices = [
      device("videoinput", "default"),
      device("videoinput", "cam-1", "FaceTime HD"),
      device("videoinput", "cam-2"),
      device("audioinput", "mic-1", "USB Mic"),
    ];
    expect(deviceOptions(devices, "videoinput", "カメラ")).toEqual([
      { value: DEFAULT_DEVICE, label: "カメラ" },
      { value: "cam-1", label: "FaceTime HD" },
      { value: "cam-2", label: "カメラ 2" },
    ]);
    expect(deviceOptions(devices, "audioinput", "マイク")).toEqual([
      { value: DEFAULT_DEVICE, label: "マイク" },
      { value: "mic-1", label: "USB Mic" },
    ]);
  });
});
