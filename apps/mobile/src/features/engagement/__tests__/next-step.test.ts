import { renderHook } from "@testing-library/react-native";
import { AFTER } from "@tokuly/core/actions";
import { router } from "expo-router";
import { toast } from "#/components/toast";
import { useNextStep } from "../next-step";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn() } }));

const place = { id: "p1", name: "カフェ" } as never;

beforeEach(() => jest.clearAllMocks());

describe("the step in the toast of something just done", () => {
  it("leads to a tab of the app, and the toast leaves the page it opens", async () => {
    const dismiss = jest.spyOn(toast, "dismiss");
    const { result } = await renderHook(() => useNextStep(AFTER.checkedIn));
    const step = result.current({ place });
    step?.action.onClick();
    expect(dismiss).toHaveBeenCalledWith(step?.id);
    expect(router.navigate).toHaveBeenCalledWith(expect.stringMatching(/^\/map\?/));
    expect(router.push).not.toHaveBeenCalled();
  });

  it("does the thing's own step, each toast with a name of its own", async () => {
    const message = jest.fn();
    const { result } = await renderHook(() => useNextStep(AFTER.friendAccepted));
    const things = { friend: { id: "u1", handle: "mio" }, reach: { messages: true } } as never;
    const first = result.current(things, { message });
    first?.action.onClick();
    expect(message).toHaveBeenCalledTimes(1);
    expect(result.current(things, { message })?.id).not.toBe(first?.id);
  });

  it("is absent where nothing can be taken", async () => {
    const { result } = await renderHook(() => useNextStep(AFTER.checkedIn));
    expect(result.current({})).toBeUndefined();
  });
});
