import { act, renderHook, waitFor } from "@testing-library/react-native";
import { answerConfirm } from "#/components/confirm";
import "#/lib/i18n";
import { takeHeadset } from "#/lib/livekit";
import { type AudioOutputs, audioOutputs, chooseAudioRoute } from "#/platform/audio-route";
import { permissionState } from "#/platform/permissions";
import {
  arrived,
  otherRoute,
  routeShown,
  rowsOf,
  startRoute,
  useAudioRoute,
} from "../calls/audio-route";

let mockLook = () => {};
jest.mock("#/platform/audio-route", () => ({
  audioOutputs: jest.fn(),
  chooseAudioRoute: jest.fn(async () => {}),
  watchAudioOutputs: (look: () => void) => {
    mockLook = look;
    return () => {};
  },
}));
jest.mock("#/lib/livekit", () => ({ takeHeadset: jest.fn(async () => {}) }));
jest.mock("#/platform/permissions", () => ({
  permissionState: jest.fn(async () => "granted"),
  requestPermission: jest.fn(async () => "granted"),
  openPermissionSettings: jest.fn(),
}));

const PHONE: AudioOutputs = { routes: ["speaker", "earpiece"], inUse: "earpiece" };

describe("choosing where a call's sound comes out", () => {
  it("starts a video call on the loudspeaker and a voice call on the earpiece", () => {
    expect(startRoute(true)).toBe("speaker");
    expect(startRoute(false)).toBe("earpiece");
  });

  it("notices headphones that came, not those that were there or went", () => {
    expect(arrived(["speaker", "earpiece"], ["speaker", "headset"])).toBe("headset");
    expect(arrived(["speaker"], ["speaker", "bluetooth"])).toBe("bluetooth");
    expect(arrived(["speaker", "headset"], ["speaker", "headset"])).toBeUndefined();
    expect(arrived(["speaker", "headset"], ["speaker", "earpiece"])).toBeUndefined();
  });

  it("shows a choice until the system had time to follow, then what the system says", () => {
    const chosen = { route: "speaker" as const, until: 100 };
    expect(routeShown(PHONE, chosen, 99)).toBe("speaker");
    expect(routeShown(PHONE, chosen, 100)).toBe("earpiece");
    // The chosen one was unplugged meanwhile.
    expect(routeShown(PHONE, { route: "headset", until: 100 }, 0)).toBe("earpiece");
  });

  it("switches at once between two, and asks when headphones are there too", () => {
    expect(otherRoute(PHONE)).toBe("speaker");
    expect(otherRoute({ ...PHONE, inUse: "speaker" })).toBe("earpiece");
    expect(otherRoute({ routes: ["speaker", "headset"], inUse: "headset" })).toBeNull();
    expect(otherRoute({ routes: ["speaker"], inUse: "speaker" })).toBeNull();
  });

  it("keeps the rows of an open list in place when outputs come and go", () => {
    expect(rowsOf(["speaker", "earpiece", "bluetooth"], ["speaker", "headset"])).toEqual([
      { route: "speaker", gone: false },
      { route: "earpiece", gone: true },
      { route: "bluetooth", gone: true },
      { route: "headset", gone: false },
    ]);
  });
});

describe("useAudioRoute", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(audioOutputs).mockResolvedValue(PHONE);
  });
  const look = () => act(async () => mockLook());

  it("moves the sound to headphones plugged in after another choice", async () => {
    const { result } = await renderHook(() => useAudioRoute(true));
    await waitFor(() => expect(result.current.outputs).toEqual(PHONE));
    // Nobody chose anything: the start is the audio session's.
    expect(chooseAudioRoute).not.toHaveBeenCalled();
    await act(() => result.current.choose("speaker"));
    expect(result.current.outputs?.inUse).toBe("speaker");

    jest.mocked(audioOutputs).mockResolvedValue({
      routes: ["speaker", "headset"],
      inUse: "speaker",
    });
    await look();
    expect(chooseAudioRoute).toHaveBeenLastCalledWith("headset");
    expect(result.current.outputs).toEqual({ routes: ["speaker", "headset"], inUse: "headset" });

    // Pulled out: the audio session goes back by itself, and it shows.
    jest.mocked(chooseAudioRoute).mockClear();
    jest.mocked(audioOutputs).mockResolvedValue(PHONE);
    await look();
    expect(result.current.outputs).toEqual(PHONE);
    expect(chooseAudioRoute).not.toHaveBeenCalled();
  });

  it("asks for Bluetooth when it is chosen, and leaves the sound alone after a no", async () => {
    jest.mocked(permissionState).mockResolvedValue("ask");
    jest.mocked(audioOutputs).mockResolvedValue({
      routes: ["speaker", "bluetooth"],
      inUse: "speaker",
    });
    const { result } = await renderHook(() => useAudioRoute(true));
    await waitFor(() => expect(result.current.outputs).not.toBeNull());
    for (const yes of [false, true]) {
      const choosing = result.current.choose("bluetooth");
      await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 0))));
      expect(chooseAudioRoute).not.toHaveBeenCalled();
      await act(() => answerConfirm(yes));
      await act(() => choosing);
    }
    expect(takeHeadset).toHaveBeenCalledTimes(1);
    expect(chooseAudioRoute).toHaveBeenCalledWith("bluetooth");
  });

  it("reads nothing before the call is connected, and waits out a session that is starting", async () => {
    jest.mocked(audioOutputs).mockResolvedValue({ routes: [], inUse: null });
    const { result, rerender } = await renderHook(
      ({ connected }: { connected: boolean }) => useAudioRoute(connected),
      { initialProps: { connected: false } },
    );
    expect(audioOutputs).not.toHaveBeenCalled();
    await rerender({ connected: true });
    await waitFor(() => expect(audioOutputs).toHaveBeenCalled());
    expect(result.current.outputs).toBeNull();
  });
});
