import { renderHook } from "@testing-library/react-native";
import type { VideoPlayer } from "expo-video";
import { PixelRatio } from "react-native";
import { useRenditionLimit } from "../playback";

let mockType = "WIFI";
jest.mock("expo-network", () => ({
  NetworkStateType: { WIFI: "WIFI", CELLULAR: "CELLULAR" },
  useNetworkState: () => ({ type: mockType }),
}));
jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({
  default: () => ({ width: 440, height: 956, scale: 3, fontScale: 1 }),
}));

async function limitOf(video: { width: number; height: number } | undefined) {
  const player = { maxResolution: undefined } as unknown as VideoPlayer;
  await renderHook(() => useRenditionLimit(player, video));
  return player.maxResolution;
}

describe("the renditions a player may load", () => {
  beforeEach(() => {
    mockType = "WIFI";
    jest.spyOn(PixelRatio, "getPixelSizeForLayoutSize").mockImplementation((size) => size * 3);
  });

  it("cover the screen turned to the video's side, and no more", async () => {
    expect(await limitOf({ width: 3840, height: 2160 })).toEqual({ width: 2562, height: 1442 });
    expect(await limitOf({ width: 1080, height: 1920 })).toEqual({ width: 1442, height: 2562 });
  });

  it("stop at 1080p on mobile data", async () => {
    mockType = "CELLULAR";
    expect(await limitOf({ width: 3840, height: 2160 })).toEqual({ width: 1922, height: 1082 });
  });

  it("are not limited while the video's size is unknown", async () => {
    expect(await limitOf(undefined)).toBeNull();
  });
});
