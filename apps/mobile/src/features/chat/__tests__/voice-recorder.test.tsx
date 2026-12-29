import { act, render, screen } from "@testing-library/react-native";
import { View } from "react-native";
import { GestureHandlerRootView, State } from "react-native-gesture-handler";
import { fireGestureHandler, getByGestureTestId } from "react-native-gesture-handler/jest-utils";
import { VoiceRecorder } from "#/platform/recorder";
import { useVoiceRecorder } from "../voice-recorder";

// The finger is a real gesture, fired through Gesture Handler's test tools.
jest.mock("react-native-gesture-handler", () => jest.requireActual("react-native-gesture-handler"));
jest.mock("#/platform/recorder", () => ({ VoiceRecorder: { start: jest.fn() } }));
jest.mock("#/components/permission", () => ({ askPermission: async () => true }));
jest.mock("#/lib/livekit", () => ({ voiceHeld: () => false }));

const session = {
  elapsedSeconds: 3,
  cancel: jest.fn(async () => {}),
  stop: jest.fn(async () => ({ uri: "file:///voice.m4a", durationSeconds: 3, levels: [] })),
};
const sent = jest.fn();

function Recorder() {
  const { recording, bar, button } = useVoiceRecorder(sent);
  return (
    <View>
      {recording && bar}
      {button}
    </View>
  );
}

beforeEach(async () => {
  jest.clearAllMocks();
  jest.mocked(VoiceRecorder.start).mockResolvedValue(session as never);
  await render(
    <GestureHandlerRootView>
      <Recorder />
    </GestureHandlerRootView>,
  );
});

it("goes on after a tap, however late the app hears of the finger", async () => {
  let now = Date.now();
  const clock = jest.spyOn(Date, "now").mockImplementation(() => (now += 1000));
  await act(async () => {
    fireGestureHandler(getByGestureTestId("voice-press"), [
      { state: State.BEGAN, translationX: 0 },
      { state: State.ACTIVE, translationX: 0 },
      { state: State.END, translationX: 0 },
    ]);
  });
  clock.mockRestore();
  expect(screen.getByTestId("voice-recording")).toBeOnTheScreen();
  expect(sent).not.toHaveBeenCalled();
});

it("is thrown away by sliding from the button, however quickly", async () => {
  await act(async () => {
    fireGestureHandler(getByGestureTestId("voice-press"), [
      { state: State.BEGAN },
      { state: State.ACTIVE },
      { state: State.ACTIVE, translationX: -200 },
      { state: State.END, translationX: -200 },
    ]);
  });
  expect(screen.queryByTestId("voice-recording")).not.toBeOnTheScreen();
  expect(session.stop).not.toHaveBeenCalled();
  expect(sent).not.toHaveBeenCalled();
});
