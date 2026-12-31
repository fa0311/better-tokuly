import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, fromDate, moments } from "@tokuly/api";
import { momentKeys } from "@tokuly/core/moments";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { MomentComposerScreen } from "../moment-composer-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  Stack: { Screen: () => null },
  useNavigation: () => ({ setOptions: jest.fn() }),
}));
// The camera and the device's files are the edges.
jest.mock("#/features/media/camera-screen", () => {
  const { Pressable } = require("react-native");
  return {
    CameraScreen: ({ onCapture }: { onCapture(file: unknown): void }) =>
      require("react").createElement(Pressable, {
        testID: "camera-shutter",
        onPress: () =>
          onCapture({
            uri: "file:///a.jpg",
            kind: "image",
            name: "a.jpg",
            contentType: "image/jpeg",
          }),
      }),
  };
});
jest.mock("#/platform/transfer", () => ({
  keepFile: jest.fn(async (_draft: string, uri: string) => ({ uri, size: 1200 })),
  forgetFiles: jest.fn(),
}));
const mockUpload = jest.fn(() => new Promise(() => {}));
jest.mock("#/features/media/upload", () => ({ uploadFile: () => mockUpload() }));

async function open(mine?: moments.Moment) {
  const today = {
    day: { date: "2026-12-25", promptAt: fromDate(new Date()) },
    settings: { audience: moments.MomentAudience.FRIENDS },
    posted: !!mine,
    mine,
  };
  const client = new Proxy({}, { get: () => async () => today });
  jest.mocked(api).mockReturnValue({ service: () => client } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "session-a", me: {} },
  } as never);
  const queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(momentKeys.today, today);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <MomentComposerScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}
const shoot = async () => {
  await fireEvent.press(await screen.findByTestId("camera-shutter"));
  await act(async () => {});
};
const prompt = () => screen.getByTestId("moment-prompt");

it("asks for the photo that is still missing, and for none once both are taken", async () => {
  await open();
  expect(prompt()).toHaveTextContent("まずは外カメ！");
  await fireEvent.press(screen.getByTestId("moment-photo-back"));
  await shoot();
  // The front camera opens by itself.
  expect(prompt()).toHaveTextContent("つぎは内カメで自分！");
  await shoot();
  await waitFor(() => expect(prompt()).toHaveTextContent("2枚そろったよ！"));
  expect(screen.queryByText("つぎは内カメで自分！")).toBeNull();
});

it("has the room of its progress before the moment is shared", async () => {
  await open();
  const progress = () => screen.getByTestId("moment-progress", { includeHiddenElements: true });
  expect(progress()).not.toBeVisible();
  await fireEvent.press(screen.getByTestId("moment-photo-back"));
  await shoot();
  await shoot();
  await waitFor(() => expect(prompt()).toHaveTextContent("2枚そろったよ！"));
  await fireEvent.press(screen.getByTestId("moment-post"));
  await waitFor(() => expect(mockUpload).toHaveBeenCalled());
  expect(progress().props.accessibilityElementsHidden).toBe(false);
});

it.each([
  [0n, "時間内"],
  [7200n, "2時間"],
])(
  "opens the page of what was posted today, and says if it was in time (%s s)",
  async (lateSeconds, said) => {
    await open(create(moments.MomentSchema, { id: "m1", lateSeconds }));
    expect(await screen.findByTestId("moment-lateness")).toHaveTextContent(new RegExp(said));
    await fireEvent.press(screen.getByTestId("moment-own"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/moments/friends/[momentId]",
      params: { momentId: "m1" },
    });
  },
);
