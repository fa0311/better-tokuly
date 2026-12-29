import { act, renderHook } from "@testing-library/react-native";
import { Accelerometer } from "expo-sensors";
import { tryBump } from "../nudges";
import { useShakeToBump } from "../shake-to-bump";

let mockWatched = true;
jest.mock("../happenings/watched", () => ({ useWatched: () => mockWatched }));
jest.mock("../nudges", () => ({ tryBump: jest.fn() }));
jest.mock("#/features/session/store", () => ({ useMe: () => ({ user: { id: "me" } }) }));

describe("shaking the phone to bump", () => {
  it("bumps while the map is looked at, and hears nothing otherwise", async () => {
    let feel: ((g: { x: number; y: number; z: number }) => void) | undefined;
    jest.mocked(Accelerometer.addListener).mockImplementation((listener) => {
      feel = listener as unknown as typeof feel;
      return { remove: () => (feel = undefined) } as never;
    });
    const { rerender } = await renderHook(() => useShakeToBump());
    await act(() => feel?.({ x: 0, y: 0, z: 1 }));
    expect(tryBump).not.toHaveBeenCalled();
    await act(() => feel?.({ x: 3, y: 0, z: 0 }));
    expect(tryBump).toHaveBeenCalledTimes(1);
    expect(jest.mocked(tryBump).mock.calls[0]?.[0]).toBe("me");
    expect(jest.mocked(tryBump).mock.calls[0]?.[1]).toBeCloseTo(3);
    mockWatched = false;
    await rerender({});
    expect(feel).toBeUndefined();
  });
});
