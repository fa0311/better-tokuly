import { act, fireEvent, render, screen, within } from "@testing-library/react-native";
import { A_TOAST } from "@tokuly/core/toast";
import { useRef } from "react";
import {
  AccessibilityInfo,
  Dimensions,
  type HostInstance,
  Platform,
  Text,
  View,
  type ViewProps,
} from "react-native";
import { FullScreenModal, ScreenInsets } from "../full-screen-modal";
import { Sheet } from "../sheet";

import { useStandsOnBottom } from "../stands-on-bottom";
import { useTops } from "../stands-on-top";
import { staysFor, Toaster, useCardPlace, useToastEnd } from "../toast";
import { StaysOver, Urgent } from "../urgent";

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
    Toaster: ({
      offset,
      enableStacking,
      onEnd,
      position,
    }: {
      position?: string;
      offset?: number;
      enableStacking?: boolean;
      onEnd?: (end: number) => void;
    }) =>
      createElement(View, {
        testID: "toasts",
        onEnd,
        accessibilityLabel: position,
        accessibilityValue: { now: offset, text: enableStacking ? "behind" : "under" },
      } as ViewProps),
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

  it("is as far down over a sheet as on the page under it, and at the top only over a tall one", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    jest
      .spyOn(View.prototype as never as { measureInWindow: unknown }, "measureInWindow" as never)
      .mockImplementation(((done: (...box: number[]) => void) => done(0, 100, 300, 60)) as never);
    const offset = () => screen.getByTestId("toasts").props.accessibilityValue.now;
    const page = (open: boolean) => (
      <>
        <Urgent testID="urgent" />
        {app(open, false)}
      </>
    );
    const { rerender } = await render(page(false));
    await act(async () => {});
    expect(offset()).toBe(168);
    await rerender(page(true));
    expect(offset()).toBe(168);
    const tall = (height: number) =>
      fireEvent(screen.getByTestId("first"), "layout", { nativeEvent: { layout: { height } } });
    await tall(200);
    expect(offset()).toBe(168);
    await tall(1200);
    expect(offset()).toBeUndefined();
  });

  it("shares the room with a celebration's card: whoever is there first has it, and nothing moves", async () => {
    const Card = ({ on }: { on: boolean }) => {
      const place = useCardPlace(on);
      return <View testID="card" accessibilityValue={{ now: place }} />;
    };
    const box = jest
      .spyOn(View.prototype as never as { measureInWindow: unknown }, "measureInWindow" as never)
      .mockImplementation(((done: (...box: number[]) => void) => done(0, 100, 300, 60)) as never);
    const page = (card: boolean) => (
      <>
        <Urgent testID="urgent" />
        <Toaster />
        <Card on={card} />
      </>
    );
    const at = (id: string) => screen.getByTestId(id).props.accessibilityValue;
    const reach = (end: number) => act(async () => screen.getByTestId("toasts").props.onEnd(end));
    const { rerender } = await render(page(true));
    await act(async () => {});
    expect(at("toasts")).toEqual({ now: 168, text: "under" });
    expect(at("card").now).toBe(168 + 336);
    // Much is urgent: three and a card do not fit under it.
    box.mockImplementation(((done: (...box: number[]) => void) => done(0, 300, 300, 60)) as never);
    await fireEvent(screen.getByTestId("urgent"), "layout");
    expect(at("toasts")).toEqual({ now: 368, text: "behind" });
    expect(at("card").now).toBe(368 + 128);
    // It goes while they are there, and one more comes: they stay as they are, and are apart the next time.
    await reach(250);
    await rerender(page(false));
    expect(at("toasts").text).toBe("behind");
    await reach(0);
    expect(at("toasts").text).toBe("under");
    // Several are apart: a card waits for them.
    await reach(250);
    await rerender(page(true));
    expect(at("card").now).toBeUndefined();
    expect(at("toasts").text).toBe("under");
    await reach(0);
    expect(at("card").now).toBe(368 + 128);
  });

  it("is under the small player in a photo, and stays there as a sheet opens over the photo", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    const offset = () => screen.getByTestId("toasts").props.accessibilityValue.now;
    const photo = (open: boolean, player: boolean) => (
      <>
        {player && <StaysOver testID="player" />}
        <FullScreenModal visible onClose={() => {}}>
          <Sheet visible={open} onClose={() => {}}>
            <Text>a question</Text>
          </Sheet>
        </FullScreenModal>
      </>
    );
    const { rerender } = await render(photo(false, false));
    const bar = offset();
    await rerender(photo(false, true));
    await fireEvent(screen.getByTestId("player"), "layout", {
      nativeEvent: { layout: { height: 50 } },
    });
    expect(offset()).toBe(bar + 50 + 8);
    await rerender(photo(true, true));
    expect(offset()).toBe(bar + 50 + 8);
  });

  it("is one under the other, so that each button is free, but over a tall sheet", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    const stand = () => screen.getByTestId("toasts").props.accessibilityValue.text;
    const { rerender } = await render(app(false, false));
    expect(stand()).toBe("under");
    await rerender(app(true, false));
    const tall = (height: number) =>
      fireEvent(screen.getByTestId("first"), "layout", { nativeEvent: { layout: { height } } });
    await tall(200);
    expect(stand()).toBe("under");
    await tall(1200);
    expect(stand()).toBe("behind");
  });

  it("is behind each other over a card of the page that leaves no room for three", async () => {
    let top = 1000;
    jest
      .spyOn(View.prototype as never as { measureInWindow: unknown }, "measureInWindow" as never)
      .mockImplementation(((done: (...box: number[]) => void) => done(0, top, 300, 60)) as never);
    function Card({ on }: { on: boolean }) {
      const ref = useRef<HostInstance>(null);
      return <View ref={ref} testID="card" onLayout={useStandsOnBottom(ref, on)} />;
    }
    const page = (on: boolean) => (
      <>
        <Toaster />
        <Card on={on} />
      </>
    );
    const stand = () => screen.getByTestId("toasts").props.accessibilityValue.text;
    const { rerender } = await render(page(true));
    expect(stand()).toBe("under");
    top = 300;
    await fireEvent(screen.getByTestId("card"), "layout");
    expect(stand()).toBe("behind");
    await rerender(page(false));
    expect(stand()).toBe("under");
  });

  it("reaches down to the last of them and one more, of the three that show at most", async () => {
    const End = () => <Text testID="end">{useToastEnd()}</Text>;
    await render(
      <>
        <Toaster />
        <End />
      </>,
    );
    const end = () => Number(screen.getByTestId("end").props.children);
    const reach = (px: number) => act(async () => screen.getByTestId("toasts").props.onEnd(px));
    await reach(0);
    const alone = end();
    await reach(140);
    expect(end()).toBe(alone + 140);
    await reach(210);
    expect(end()).toBe(alone + 2 * A_TOAST);
    await reach(0);
    expect(end()).toBe(alone);
  });

  it("is the foot of a page that plays something, over what floats there and over a sheet", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    const box = jest
      .spyOn(View.prototype as never as { measureInWindow: unknown }, "measureInWindow" as never)
      .mockImplementation(((done: (...box: number[]) => void) => done(0, 600, 300, 60)) as never);
    const Floats = () => {
      const ref = useRef<HostInstance>(null);
      useStandsOnBottom(ref, true);
      return <View ref={ref} />;
    };
    const page = { end: 90, lasting: 90, side: 0, bar: 0 };
    const on = (plays: boolean) =>
      act(async () => useTops.setState({ tops: { page: { ...page, plays } } }));
    const at = () => {
      const { accessibilityLabel, accessibilityValue } = screen.getByTestId("toasts").props;
      return [accessibilityLabel, accessibilityValue.now];
    };
    const { height } = Dimensions.get("window");
    const { rerender } = await render(app(false, false));
    await on(false);
    expect(at()).toEqual(["top-center", 98]);
    await on(true);
    const bars = at();
    expect(bars).toEqual(["bottom-center", 84]);
    // The small player, or a card that waits.
    await rerender(
      <>
        <Floats />
        {app(false, false)}
      </>,
    );
    expect(at()).toEqual(["bottom-center", height - 600 + 12]);
    await rerender(app(true, false));
    const tall = (px: number) =>
      fireEvent(screen.getByTestId("first"), "layout", {
        nativeEvent: { layout: { height: px } },
      });
    await tall(300);
    expect(at()).toEqual(["bottom-center", 300 + 48 + 12]);
    // The system's bar is under what a sheet has in it.
    await rerender(
      <ScreenInsets.Provider value={{ top: 0, left: 0, right: 0, bottom: 24 }}>
        {app(true, false)}
      </ScreenInsets.Provider>,
    );
    await tall(300);
    expect(at()).toEqual(["bottom-center", 300 + 48 + 24 + 12]);
    await rerender(app(true, false));
    // Over one that leaves no room they are at the top of the screen.
    await tall(height - 240);
    expect(at()[0]).toBe("top-center");
    await rerender(
      <>
        <Urgent testID="urgent" />
        {app(false, false)}
      </>,
    );
    // What is urgent has them under it, there as everywhere.
    expect(at()).toEqual(["top-center", 668]);
    box.mockRestore();
    await act(async () => useTops.setState({ tops: {} }));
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

describe("a fourth toast", () => {
  const { toastStore } = jest.requireActual<{
    toastStore: {
      addToast(toast: { id: string; title: string }): void;
      hold(id: string): void;
      letGo(id: string): void;
      dismissToast(id: string): void;
      getSnapshot(): { toasts: { id: string }[]; pressed?: { id: string; ahead: string[] } };
    };
  }>("../../../node_modules/sonner-native/lib/module/toast-store.js");
  const { getOrderedToastIds } = jest.requireActual<{
    getOrderedToastIds(
      toasts: { id: string }[],
      position: "top-center" | "bottom-center",
      stacked: boolean,
      pressed?: { id: string; ahead: string[] },
    ): string[];
  }>("../../../node_modules/sonner-native/lib/module/position-utils.js");
  const up = () => toastStore.getSnapshot().toasts.map(({ id }) => id);

  it("takes the place of the oldest, which goes only once no finger is on it", () => {
    jest.useFakeTimers();
    for (const id of ["a", "b", "c", "d"]) toastStore.addToast({ id, title: id });
    expect(up()).toEqual(["b", "c", "d"]);
    toastStore.hold("b");
    toastStore.addToast({ id: "e", title: "e" });
    expect(up()).toEqual(["b", "c", "d", "e"]);
    toastStore.addToast({ id: "f", title: "f" });
    expect(up()).toEqual(["b", "d", "e", "f"]);
    // The press of its button comes just after the finger is up.
    toastStore.letGo("b");
    expect(up()).toContain("b");
    jest.advanceTimersByTime(100);
    expect(up()).toEqual(["d", "e", "f"]);
    // One that is not too many stays when it is let go of.
    toastStore.hold("d");
    toastStore.letGo("d");
    jest.advanceTimersByTime(100);
    expect(up()).toEqual(["d", "e", "f"]);
    jest.useRealTimers();
  });

  it("comes in front of a stack, but behind the one a finger is on", () => {
    jest.useFakeTimers();
    for (const id of up()) toastStore.dismissToast(id);
    const fromTheFront = (stacked = true) => {
      const { toasts, pressed } = toastStore.getSnapshot();
      const ids = getOrderedToastIds([...toasts].reverse(), "top-center", stacked, pressed);
      // At the bottom the front is the last one.
      expect(getOrderedToastIds(toasts, "bottom-center", stacked, pressed)).toEqual(
        [...ids].reverse(),
      );
      return ids;
    };
    for (const id of ["a", "b"]) toastStore.addToast({ id, title: id });
    expect(fromTheFront()).toEqual(["b", "a"]);
    toastStore.hold("b");
    toastStore.addToast({ id: "c", title: "c" });
    expect(fromTheFront()).toEqual(["b", "c", "a"]);
    toastStore.addToast({ id: "d", title: "d" });
    expect(fromTheFront()).toEqual(["b", "d", "c"]);
    expect(fromTheFront(false)).toEqual(["d", "c", "b"]);
    toastStore.letGo("b");
    expect(fromTheFront()).toEqual(["b", "d", "c"]);
    jest.advanceTimersByTime(100);
    expect(fromTheFront()).toEqual(["d", "c", "b"]);
    // One that sticks out behind the front keeps its place too.
    toastStore.hold("c");
    toastStore.addToast({ id: "e", title: "e" });
    expect(fromTheFront()).toEqual(["d", "c", "e"]);
    // Swiped away, it holds nothing any more.
    toastStore.dismissToast("c");
    toastStore.addToast({ id: "f", title: "f" });
    expect(fromTheFront()).toEqual(["f", "e", "d"]);
    jest.useRealTimers();
  });
});

describe("the clocks of the toasts", () => {
  const { toastStore } = jest.requireActual<{
    toastStore: {
      addToast(toast: { id: string; title: string; duration?: number }): void;
      hold(id: string): void;
      letGo(id: string): void;
      dismissToast(id?: string): void;
      getSnapshot(): { toasts: { id: string }[] };
    };
  }>("../../../node_modules/sonner-native/lib/module/toast-store.js");
  const up = () => toastStore.getSnapshot().toasts.map(({ id }) => id);
  const come = (...ids: string[]) => {
    for (const id of ids) toastStore.addToast({ id, title: id, duration: 4000 });
  };
  beforeEach(() => {
    jest.useFakeTimers();
    toastStore.dismissToast();
  });
  afterEach(() => jest.useRealTimers());

  it("are all stopped while a finger is on one, that of one that comes meanwhile too", () => {
    come("a", "b");
    jest.advanceTimersByTime(3000);
    toastStore.hold("b");
    come("c");
    // Its words change meanwhile: its time begins again, once the finger is up.
    come("a");
    jest.advanceTimersByTime(60_000);
    expect(up()).toEqual(["a", "b", "c"]);
    toastStore.letGo("b");
    jest.advanceTimersByTime(1500);
    expect(up()).toEqual(["a", "c"]);
    jest.advanceTimersByTime(2000);
    expect(up()).toEqual(["a", "c"]);
    jest.advanceTimersByTime(1000);
    expect(up()).toEqual([]);
  });

  it("run again only once no finger is on any", () => {
    come("a", "b", "c");
    toastStore.hold("a");
    toastStore.hold("b");
    toastStore.letGo("a");
    jest.advanceTimersByTime(60_000);
    expect(up()).toEqual(["a", "b", "c"]);
    toastStore.letGo("b");
    jest.advanceTimersByTime(5000);
    expect(up()).toEqual([]);
  });

  it("run again when the one under the finger is taken away", () => {
    come("a", "b");
    toastStore.hold("b");
    toastStore.dismissToast("b");
    jest.advanceTimersByTime(5000);
    expect(up()).toEqual([]);
    come("a", "b");
    toastStore.hold("b");
    toastStore.dismissToast();
    come("b", "c");
    jest.advanceTimersByTime(5000);
    expect(up()).toEqual([]);
  });
});

describe("the button of a toast", () => {
  const { toast, Toaster: Sonner } =
    jest.requireActual<typeof import("sonner-native")>("sonner-native");

  it("takes the toast away as it is pressed, but not one said again under the same name", async () => {
    await render(<Sonner />);
    const opened = jest.fn();
    await act(
      async () => void toast("came", { id: "x", action: { label: "Open", onClick: opened } }),
    );
    await fireEvent.press(screen.getByText("Open"));
    expect(opened).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("came")).toBeNull();
    const again = () => toast("again", { id: "x", action: undefined });
    await act(
      async () => void toast("failed", { id: "x", action: { label: "Retry", onClick: again } }),
    );
    await fireEvent.press(screen.getByText("Retry"));
    expect(screen.queryByText("failed")).toBeNull();
    expect(screen.getByText("again")).toBeTruthy();
    await act(async () => void toast.dismiss());
  });
});

describe("the place of a toast", () => {
  const { keepPlaces } = jest.requireActual<{
    keepPlaces(
      places: Map<string, number>,
      ids: string[],
      heights: Record<string, number>,
      gap: number,
    ): number;
  }>("../../../node_modules/sonner-native/lib/module/position-utils.js");

  it("is kept while others come and go, and a new one takes the first room that is free", () => {
    const places = new Map<string, number>();
    const heights: Record<string, number> = { a: 90, b: 90, c: 90 };
    const now = (...ids: string[]) => {
      const next = keepPlaces(places, ids, heights, 10);
      return [Object.fromEntries(places), next];
    };
    expect(now("a")).toEqual([{ a: 0 }, 100]);
    // Not measured yet, it waits behind the others.
    expect(now("a", "tall")).toEqual([{ a: 0 }, 100]);
    expect(now("a", "b", "c")).toEqual([{ a: 0, b: 100, c: 200 }, 300]);
    expect(now("a", "c")).toEqual([{ a: 0, c: 200 }, 300]);
    // Too tall for the room between, then one that fits it.
    heights.tall = 120;
    heights.low = 50;
    expect(now("a", "c", "tall")[0]).toEqual({ a: 0, c: 200, tall: 300 });
    expect(now("a", "c", "tall", "low")[0]).toEqual({ a: 0, low: 100, c: 200, tall: 300 });
    // One whose words change makes room under it.
    heights.a = 120;
    expect(now("a", "low", "c")[0]).toEqual({ a: 0, low: 130, c: 200 });
  });
});
