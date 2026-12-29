import { renderHook } from "@testing-library/react-native";
import { AFTER } from "@tokuly/core/actions";
import { router } from "expo-router";
import { useNextStep } from "../next-step";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn() } }));

const place = { id: "p1", name: "カフェ" } as never;

beforeEach(() => jest.clearAllMocks());

describe("the step in the toast of something just done", () => {
  it("leads to a tab of the app", async () => {
    const { result } = await renderHook(() => useNextStep(AFTER.checkedIn));
    const step = result.current({ place });
    step?.action.onClick();
    expect(router.navigate).toHaveBeenCalledWith(expect.stringMatching(/^\/map\?/));
    expect(router.push).not.toHaveBeenCalled();
  });

  it("does the thing's own step", async () => {
    const message = jest.fn();
    const { result } = await renderHook(() => useNextStep(AFTER.friendAccepted));
    const things = { friend: { id: "u1", handle: "mio" }, reach: { messages: true } } as never;
    const first = result.current(things, { message });
    first?.action.onClick();
    expect(message).toHaveBeenCalledTimes(1);
  });

  it("is absent where nothing can be taken", async () => {
    const { result } = await renderHook(() => useNextStep(AFTER.checkedIn));
    expect(result.current({})).toBeUndefined();
  });
});
