import type { FoldFeature, HingeState } from "react-native-nitro-hinge";
import { heldFold, partingFold } from "../fold.android";

// The library's native half is not there under Jest, as in a build from before it was added.
jest.mock("react-native-nitro-hinge", () => {
  throw new Error("no native module");
});

const feature = (over: Partial<FoldFeature>) =>
  ({
    bounds: { x: 336, y: 0, width: 0, height: 841 },
    orientation: "vertical",
    isSeparating: true,
    ...over,
  }) as FoldFeature;
const lying = feature({
  orientation: "horizontal",
  bounds: { x: 0, y: 336, width: 841, height: 10 },
});

it("reads which way a parting fold runs and what it takes", () => {
  expect(partingFold([])).toBeNull();
  expect(partingFold([feature({ isSeparating: false })])).toBeNull();
  expect(partingFold([feature({})])).toEqual({ runs: "down", start: 336, end: 336 });
  expect(partingFold([lying])).toEqual({ runs: "across", start: 336, end: 346 });
});

describe("heldFold", () => {
  let tell: (state: HingeState) => void;
  let state: HingeState;
  const posture = (...foldFeatures: FoldFeature[]) => {
    state = { foldFeatures } as unknown as HingeState;
    tell?.(state);
  };
  const start = () =>
    heldFold({
      getState: () => state,
      addChangeListener: (listener) => {
        tell = listener;
        return { remove: () => {} } as never;
      },
    });
  beforeEach(() => {
    jest.useFakeTimers();
    tell = () => {};
    posture();
  });
  afterEach(() => jest.useRealTimers());

  it("never shows the half-open moment of a phone being shut or opened", () => {
    const fold = start();
    const changed = jest.fn();
    fold.subscribe(changed);
    posture(feature({}));
    jest.advanceTimersByTime(300);
    posture();
    jest.advanceTimersByTime(1000);
    expect(changed).not.toHaveBeenCalled();
  });

  it("parts once the posture is held, turns with it, and is whole again at once", () => {
    const fold = start();
    const changed = jest.fn();
    fold.subscribe(changed);
    posture(feature({}));
    jest.advanceTimersByTime(400);
    expect(fold.get()).toEqual({ runs: "down", start: 336, end: 336 });
    posture(lying);
    expect(fold.get()).toEqual({ runs: "across", start: 336, end: 346 });
    posture();
    expect(fold.get()).toBeNull();
    expect(changed).toHaveBeenCalledTimes(3);
  });

  it("opens in the posture the phone is held in", () => {
    posture(feature({}));
    expect(start().get()).toEqual({ runs: "down", start: 336, end: 336 });
  });
});
