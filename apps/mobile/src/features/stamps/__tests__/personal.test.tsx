import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, stamp } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { pickFromLibrary } from "#/features/media/pick";
import { uploadPicked } from "#/features/media/upload";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { PersonalStamps, usePersonalStampMaker } from "../personal";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/media/upload", () => ({ uploadPicked: jest.fn() }));
jest.mock("react-native-vision-camera", () => ({}));
jest.mock("#/features/media/pick", () => ({ pickFromLibrary: jest.fn(), trimVideo: jest.fn() }));
// The editor has its own tests: here it cuts at once.
jest.mock("#/features/media/cutout-editor", () => {
  const { Pressable } = jest.requireActual("react-native");
  return {
    CutoutEditor: ({ onDone }: { onDone(cut: object): void }) => (
      <Pressable
        testID="fake-cut"
        onPress={() => onDone({ uri: "file:///cut.png", contentType: "image/png" })}
      />
    ),
  };
});

const own = (id: string, name: string) =>
  create(stamp.StampSchema, {
    stampRef: { id, name, imageUrl: "/x.webp" },
    emoji: "😺",
    keywords: ["neko"],
    personal: true,
    usable: true,
  });

function serve(stamps: stamp.Stamp[], methods: Record<string, unknown> = {}) {
  const service = {
    listPersonalStamps: jest.fn(async ({ page }: { page: { cursor: string } }) =>
      page.cursor
        ? { stamps: stamps.slice(1) }
        : { stamps: stamps.slice(0, 1), page: { nextCursor: stamps.length > 1 ? "2" : "" } },
    ),
    ...methods,
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest.mocked(currentAccount).mockReturnValue({ sessionId: "s", api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
}
/** The tab as the library holds it, with the maker its header opens. */
function Personal() {
  const maker = usePersonalStampMaker();
  return (
    <>
      <PersonalStamps maker={maker} />
      {maker.node}
    </>
  );
}
const show = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <Personal />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => jest.clearAllMocks());

it("makes a stamp of a picture; a refused word keeps it, and the second try sends no picture again", async () => {
  const createPersonalStamp = jest
    .fn()
    .mockRejectedValueOnce(
      new ConnectError("", Code.InvalidArgument, { "x-tokuly-error": "EMOJI_INVALID" }),
    )
    .mockResolvedValue({ stamp: own("s9", "ねこ") });
  serve([], { createPersonalStamp });
  jest.mocked(pickFromLibrary).mockResolvedValue({
    media: [{ uri: "file:///p.jpg", kind: "image", name: "p.jpg", contentType: "image/jpeg" }],
  });
  jest.mocked(uploadPicked).mockResolvedValue({ id: "a1" } as never);
  await show();
  await fireEvent.press(await screen.findByTestId("fill-makeStamp"));
  await fireEvent.press(await screen.findByText("ライブラリから選ぶ"));
  await fireEvent.press(await screen.findByTestId("fake-cut"));
  await fireEvent.changeText(await screen.findByTestId("stamp-name"), " ねこ ");
  await fireEvent.press(screen.getByTestId("stamp-maker-submit"));
  await waitFor(() => expect(createPersonalStamp).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(screen.getByTestId("stamp-maker-submit")).toBeEnabled());
  expect(screen.getByTestId("stamp-name").props.value).toBe(" ねこ ");
  await fireEvent.press(screen.getByTestId("stamp-maker-submit"));
  await waitFor(() => expect(screen.queryByTestId("stamp-maker")).toBeNull());
  expect(createPersonalStamp).toHaveBeenLastCalledWith({
    assetId: "a1",
    name: "ねこ",
    emoji: "",
    keywords: [],
  });
  expect(uploadPicked).toHaveBeenCalledTimes(1);
});

it("reads every page, saves only what changed, and puts a new order to the server", async () => {
  const updatePersonalStamp = jest.fn(async () => ({ stamp: own("s1", "たま") }));
  const reorderPersonalStamps = jest.fn(async () => ({}));
  serve([own("s1", "ねこ"), own("s2", "いぬ")], { updatePersonalStamp, reorderPersonalStamps });
  await show();
  await fireEvent(await screen.findByTestId("stamp-personal-s2"), "accessibilityAction", {
    nativeEvent: { actionName: "earlier" },
  });
  await waitFor(() =>
    expect(reorderPersonalStamps).toHaveBeenCalledWith({ stampIds: ["s2", "s1"] }),
  );
  await fireEvent.press(screen.getByTestId("stamp-personal-open-s1"));
  expect(screen.getByTestId("personal-save")).toBeDisabled();
  await fireEvent.changeText(screen.getByTestId("stamp-name"), "たま");
  await fireEvent.press(screen.getByTestId("personal-save"));
  await waitFor(() =>
    expect(updatePersonalStamp).toHaveBeenCalledWith({ stampId: "s1", name: "たま" }),
  );
});

it("deletes one after a question", async () => {
  const deletePersonalStamp = jest.fn(async () => ({}));
  serve([own("s1", "ねこ")], { deletePersonalStamp });
  await show();
  await fireEvent.press(await screen.findByTestId("stamp-personal-open-s1"));
  await fireEvent.press(screen.getByTestId("personal-delete"));
  await answerNextConfirm(true);
  await waitFor(() => expect(deletePersonalStamp).toHaveBeenCalledWith({ stampId: "s1" }));
  await waitFor(() => expect(screen.queryByTestId("personal-stamp")).toBeNull());
});

it("offers another try when the stamps cannot be read", async () => {
  serve([], {
    listPersonalStamps: async () => {
      throw new ConnectError("", Code.Unavailable);
    },
  });
  await show();
  expect(await screen.findByText("もう一度")).toBeOnTheScreen();
});
