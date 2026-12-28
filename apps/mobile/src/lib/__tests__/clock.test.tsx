import { act, render, screen } from "@testing-library/react-native";
import { AppState, type AppStateStatus, Text } from "react-native";
import { setFullScreenVideo, useAppActive, useAppInFront, useOnAppActive } from "../app-state";
import { useNow } from "../clock";

jest.spyOn(AppState, "addEventListener");

/** The phone tells everyone who listens that the app's state changed. */
async function appBecomes(state: AppStateStatus) {
  (AppState as { currentState: AppStateStatus }).currentState = state;
  await act(async () => {
    for (const [event, listener] of jest.mocked(AppState.addEventListener).mock.calls)
      if (event === "change") (listener as (state: AppStateStatus) => void)(state);
  });
}

function Clock({ back }: { back(): void }) {
  const now = useNow(1000);
  useOnAppActive(back);
  return (
    <Text testID="clock">
      {now} {useAppActive() ? "active" : "away"} {useAppInFront() ? "front" : "behind"}
    </Text>
  );
}

describe("the shared clock and the app's state", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: 1_000_000 });
    (AppState as { currentState: AppStateStatus }).currentState = "active";
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.mocked(AppState.addEventListener).mockClear();
  });

  it("ticks, and reads the time again when the app comes back to the front", async () => {
    const back = jest.fn();
    await render(<Clock back={back} />);
    expect(screen.getByTestId("clock")).toHaveTextContent("1000000 active front");
    await act(async () => jest.advanceTimersByTime(1000));
    expect(screen.getByTestId("clock")).toHaveTextContent("1001000 active front");

    // Under the notification shade: still on screen, not the one being used.
    await appBecomes("inactive");
    expect(screen.getByTestId("clock")).toHaveTextContent("1001000 away front");
    await appBecomes("background");
    expect(screen.getByTestId("clock")).toHaveTextContent("1001000 away behind");
    expect(back).not.toHaveBeenCalled();
    // Android's full-screen video is a window of its own: the app is called away, and is looked at.
    await act(async () => setFullScreenVideo(true));
    expect(screen.getByTestId("clock")).toHaveTextContent("1001000 away front");
    await act(async () => setFullScreenVideo(false));
    expect(screen.getByTestId("clock")).toHaveTextContent("1001000 away behind");

    // A night in the background: no tick ran, the label is right at once on return.
    jest.setSystemTime(9_000_000);
    await appBecomes("active");
    expect(screen.getByTestId("clock")).toHaveTextContent("9000000 active front");
    expect(back).toHaveBeenCalledTimes(1);
  });
});
