import { act, render, screen, within } from "@testing-library/react-native";
import { AccessibilityInfo, Platform, Text, View } from "react-native";
import { Sheet } from "../sheet";
import { staysFor, Toaster, Urgent } from "../toast";

jest.mock("sonner-native", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  const toast = Object.assign(jest.fn(), {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    warning: jest.fn(),
    dismiss: jest.fn(),
    __said: jest.fn(),
  });
  return {
    toast,
    Toaster: ({ offset }: { offset?: number }) =>
      createElement(View, { testID: "toasts", accessibilityValue: { now: offset } }),
  };
});

const app = (first: boolean, second: boolean) => (
  <>
    <Toaster />
    <Sheet visible={first} onClose={() => {}} testID="first">
      <Text>a form</Text>
    </Sheet>
    <Sheet visible={second} onClose={() => {}} testID="second">
      <Text>a choice</Text>
    </Sheet>
  </>
);
const within_ = (id: string) => within(screen.getByTestId(id)).queryAllByTestId("toasts").length;

/** The time the device is asked to leave a message up. */
const asked = jest.spyOn(AccessibilityInfo, "getRecommendedTimeoutMillis");
beforeEach(() => void asked.mockResolvedValue(0));

describe("how long a toast with a button stays", () => {
  it("is no shorter than the device is asked for", async () => {
    asked.mockResolvedValue(30_000);
    const { unmount } = await render(<Toaster />);
    await act(async () => {});
    expect([staysFor(8000), staysFor(120_000)]).toEqual([30_000, 120_000]);
    await unmount();
    asked.mockResolvedValue(0);
    await render(<Toaster />);
    await act(async () => {});
    expect([staysFor(8000), staysFor()]).toEqual([8000, 4000]);
  });
});

describe("where toasts are drawn", () => {
  afterEach(() => jest.restoreAllMocks());

  it("is the sheet in front on Android, then what is behind it", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    const { rerender } = await render(app(true, true));
    expect(screen.getAllByTestId("toasts")).toHaveLength(1);
    expect(within_("second")).toBe(1);
    await rerender(app(true, false));
    expect(screen.getAllByTestId("toasts")).toHaveLength(1);
    expect(within_("first")).toBe(1);
    await rerender(app(false, false));
    expect(screen.getAllByTestId("toasts")).toHaveLength(1);
  });

  it("is always the app's own place on iOS, which is over sheets", async () => {
    jest.replaceProperty(Platform, "OS", "ios");
    await render(app(true, false));
    expect(screen.getAllByTestId("toasts")).toHaveLength(1);
    expect(within_("first")).toBe(0);
  });

  it("is under what is urgent, while that is there and its screen in front", async () => {
    jest
      .spyOn(View.prototype as never as { measureInWindow: unknown }, "measureInWindow" as never)
      .mockImplementation(((done: (...box: number[]) => void) => done(0, 200, 300, 60)) as never);
    const page = (on: boolean | null) => (
      <>
        <Toaster />
        {on !== null && <Urgent on={on} testID="urgent" />}
      </>
    );
    const offset = () => screen.getByTestId("toasts").props.accessibilityValue.now;
    // iOS's bar is 44, with 8 below it.
    const UNDER_THE_BAR = 52;
    const { rerender } = await render(page(null));
    expect(offset()).toBe(UNDER_THE_BAR);
    await rerender(page(true));
    await act(async () => {});
    expect(offset()).toBe(268);
    await rerender(page(false));
    expect(offset()).toBe(UNDER_THE_BAR);
    await rerender(page(true));
    expect(offset()).toBe(268);
    await rerender(page(null));
    expect(offset()).toBe(UNDER_THE_BAR);
  });
});
