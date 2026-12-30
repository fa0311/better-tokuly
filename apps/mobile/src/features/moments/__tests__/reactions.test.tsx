import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, moments } from "@tokuly/api";
import { momentKeys } from "@tokuly/core/moments";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { MomentReactionPicker, MomentReactionStrip } from "../reactions";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/platform/transfer", () => ({ keepFile: jest.fn(), forgetFiles: jest.fn() }));
jest.mock("#/features/media/camera-screen", () => ({ CameraScreen: () => null }));

const { SMILE } = moments.RealmojiEmoji;
const MOMENT = create(moments.MomentSchema, { id: "m1", author: { id: "aoi" } });

function Reacting() {
  const { data } = useQuery<moments.Moment>({
    queryKey: momentKeys.moment("m1"),
    queryFn: async () => MOMENT,
    staleTime: Number.POSITIVE_INFINITY,
  });
  return (
    data && (
      <>
        <MomentReactionStrip moment={data} />
        <MomentReactionPicker moment={data} />
      </>
    )
  );
}

it("lights a face of the library at the tap and leaves the others free, and puts it out when it is refused", async () => {
  let refuse: (error: Error) => void = () => {};
  const react = jest.fn(
    () =>
      new Promise((_, reject) => {
        refuse = reject;
      }),
  );
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listRealmojis: async () => ({
        realmojis: [{ emoji: SMILE, image: { url: "https://media/smile.webp" } }],
      }),
      react,
    }),
  } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s", me: { user: { id: "me" } } as never },
  });
  const queryClient = testQueryClient();
  queryClient.setQueryData(momentKeys.moment("m1"), MOMENT);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <Reacting />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  const smile = () => screen.getByTestId(`moment-react-${SMILE}`);
  await waitFor(() => expect(smile()).toBeEnabled());
  await act(() => fireEvent.press(smile()));
  await waitFor(() => expect(smile()).toBeSelected());
  expect(screen.getByText("リアクション 1")).toBeOnTheScreen();
  expect(smile()).toBeEnabled();
  expect(react).toHaveBeenCalledWith({
    momentId: "m1",
    reaction: { case: "realmoji", value: SMILE },
  });
  await act(async () => refuse(new Error("no")));
  await waitFor(() => expect(smile()).not.toBeSelected());
  expect(screen.queryByText("リアクション 1")).toBeNull();
  expect(said).toHaveBeenCalledTimes(1);
});
