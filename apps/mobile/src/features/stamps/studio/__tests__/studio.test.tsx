import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, stamp } from "@tokuly/api";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { pickFiles } from "#/features/media/files";
import { currentAccount, isActive } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { uploadAndProcess } from "#/lib/upload";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { StampStudioScreen } from "../home-screen";
import { StudioPackScreen } from "../pack-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/media/files", () => ({ pickFiles: jest.fn() }));
jest.mock("#/lib/upload", () => ({ uploadAndProcess: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), dismissTo: jest.fn() },
  useFocusEffect: jest.fn(),
  Stack: {
    Screen: ({ options }: { options?: { headerRight?: () => React.ReactNode } }) =>
      options?.headerRight?.() ?? null,
  },
}));

const { PackStatus } = stamp;
interface Shape {
  status?: stamp.PackStatus;
  price?: number;
  stamps?: number;
  note?: string;
  needsReview?: boolean;
  canManage?: boolean;
}
const pack = ({
  status = PackStatus.DRAFT,
  price = 0,
  stamps = 2,
  note = "",
  needsReview = true,
  canManage = true,
}: Shape = {}) =>
  create(stamp.PackSchema, {
    summary: {
      id: "p1",
      shortId: "neko",
      name: "ねこ",
      price,
      status,
      stampCount: stamps,
      viewer: { canManage },
    },
    stamps: Array.from({ length: stamps }, (_, index) => ({
      stampRef: { id: `s${index + 1}`, name: `スタンプ${index + 1}`, imageUrl: "/x.webp" },
      pendingReview: true,
    })),
    review: { needsReview, note, pendingStampCount: stamps },
  });
const PROFILE = {
  profile: create(stamp.CreatorProfileSchema, {
    packCount: 1,
    maxPacks: 50,
    maxStampsPerPack: 40,
    feePercent: 30,
    minPrice: 10,
    maxPrice: 10000,
  }),
};

function serve(methods: Record<string, unknown>) {
  const service = {
    getCreatorProfile: async () => PROFILE,
    listMyPacks: jest.fn(async () => ({ packs: [pack().summary] })),
    getPack: async () => ({ pack: pack() }),
    ...methods,
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest.mocked(currentAccount).mockReturnValue({ sessionId: "s", api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  return service;
}
const show = (element: React.ReactElement) =>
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
        {element}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

const signIn = (roles: string[], limits: { publicPostingLimited?: boolean } = {}) =>
  useSessionStore.setState({
    state: {
      status: "signedIn",
      sessionId: "s",
      me: { user: { id: "u1" }, roles, ...limits },
    } as never,
  });

beforeEach(() => {
  jest.clearAllMocks();
  signIn([]);
});

describe("the studio's front page", () => {
  it("makes a paid pack: the price in range, what a sale earns, and then the pack", async () => {
    const createPack = jest.fn(async () => ({ pack: pack() }));
    serve({ createPack });
    await show(<StampStudioScreen />);
    expect((await screen.findByTestId("creator-packs")).props.children).toBe("1 / 50");
    await fireEvent.press(screen.getByTestId("studio-new-pack"));
    await fireEvent.changeText(screen.getByTestId("pack-name"), " ねこ ");
    await fireEvent.changeText(screen.getByTestId("pack-tags"), "#ねこ かわいい");
    await fireEvent(screen.getByTestId("pack-paid"), "valueChange", true);
    await fireEvent.changeText(screen.getByTestId("pack-price"), "5");
    await fireEvent.press(screen.getByTestId("pack-save"));
    expect(createPack).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("pack-price"), "105");
    expect(screen.getByTestId("pack-net")).toHaveTextContent(/74$/);
    await fireEvent.press(screen.getByTestId("pack-save"));
    await waitFor(() =>
      expect(createPack).toHaveBeenCalledWith({
        name: "ねこ",
        description: "",
        tags: ["ねこ", "かわいい"],
        price: 105,
        official: false,
      }),
    );
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/stamps/studio/neko"));
  });

  it("keeps a refusal of the server under its field", async () => {
    serve({
      createPack: async () => {
        throw new ConnectError("", Code.InvalidArgument, {
          "x-tokuly-error": "PACK_NAME_INVALID",
        });
      },
    });
    await show(<StampStudioScreen />);
    await fireEvent.press(await screen.findByTestId("studio-new-pack"));
    await fireEvent.changeText(screen.getByTestId("pack-name"), "ねこ");
    await fireEvent.press(screen.getByTestId("pack-save"));
    await screen.findByText("パックのなまえは1〜40文字で入力してね");
    expect(said).not.toHaveBeenCalled();
    expect(router.push).not.toHaveBeenCalled();
  });

  it("shows Tokuly's own packs to an administrator only", async () => {
    const service = serve({});
    await show(<StampStudioScreen />);
    await screen.findByTestId("studio-pack-neko");
    expect(screen.queryByTestId("studio-scope")).toBeNull();
    await screen.unmount();
    signIn(["admin"]);
    await show(<StampStudioScreen />);
    await fireEvent.press(await screen.findByTestId("studio-scope-official"));
    await waitFor(() =>
      expect(service.listMyPacks).toHaveBeenLastCalledWith(
        expect.objectContaining({ official: true }),
      ),
    );
  });

  it("says a failed read and offers it again", async () => {
    let up = false;
    serve({
      listMyPacks: async () => {
        if (!up) throw new ConnectError("down", Code.Unavailable);
        return { packs: [pack().summary] };
      },
    });
    await show(<StampStudioScreen />);
    await screen.findByTestId("studio-packs-error");
    up = true;
    await fireEvent.press(screen.getByTestId("studio-packs-error-retry"));
    await screen.findByTestId("studio-pack-neko");
  });
});

describe("a pack in the studio", () => {
  it("goes to review, and shows the state the server answers with", async () => {
    const submitPack = jest.fn(async () => ({ pack: pack({ status: PackStatus.IN_REVIEW }) }));
    serve({ submitPack });
    await show(<StudioPackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("pack-submit"));
    expect(submitPack).toHaveBeenCalledWith({ packId: "p1" });
    await screen.findByTestId("pack-withdraw");
    // Nothing of a pack in review can be changed.
    expect(screen.getByTestId("pack-edit")).toBeDisabled();
    expect(screen.getByTestId("studio-add")).toBeDisabled();
    await fireEvent.press(screen.getByTestId("studio-stamp-s1"));
    await screen.findByTestId("stamp-editor");
    expect(screen.queryByTestId("stamp-save")).toBeNull();
  });

  it("is not offered to the store under 16, and says why; an official pack is", async () => {
    signIn([], { publicPostingLimited: true });
    serve({});
    await show(<StudioPackScreen packId="neko" />);
    await screen.findByText(/^16歳になるまで/);
    expect(screen.queryByTestId("pack-submit")).toBeNull();
    await screen.unmount();
    const official = pack();
    if (official.summary) official.summary.official = true;
    serve({ getPack: async () => ({ pack: official }) });
    await show(<StudioPackScreen packId="neko" />);
    await screen.findByTestId("pack-submit");
  });

  it("lets stamps leave a published pack under 16, and changes nothing else of it", async () => {
    signIn([], { publicPostingLimited: true });
    serve({ getPack: async () => ({ pack: pack({ status: PackStatus.PUBLISHED }) }) });
    await show(<StudioPackScreen packId="neko" />);
    expect(await screen.findByTestId("pack-edit")).toBeDisabled();
    expect(screen.getByTestId("studio-add")).toBeDisabled();
    expect(screen.getByTestId("pack-withdraw")).toBeEnabled();
    await fireEvent.press(screen.getByTestId("studio-stamp-s1"));
    await screen.findByTestId("stamp-remove");
    for (const id of ["stamp-name", "stamp-cover", "stamp-save"])
      expect(screen.queryByTestId(id)).toBeNull();
  });

  it("saves only what was changed of its listing: the price it has stays", async () => {
    const updatePack = jest.fn(async () => ({ pack: pack({ price: 100 }) }));
    serve({ updatePack, getPack: async () => ({ pack: pack({ price: 100 }) }) });
    await show(<StudioPackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("pack-edit"));
    await fireEvent.changeText(await screen.findByTestId("pack-name"), "いぬ");
    await fireEvent.press(screen.getByTestId("pack-save"));
    await waitFor(() => expect(updatePack).toHaveBeenCalledWith({ packId: "p1", name: "いぬ" }));
  });

  it("sends nothing once another account took over", async () => {
    const deletePack = jest.fn(async () => ({}));
    const submitPack = jest.fn(async () => ({ pack: pack() }));
    serve({ deletePack, submitPack });
    await show(<StudioPackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("studio-pack-menu"));
    await fireEvent.press(await screen.findByText("パックを削除"));
    // Another account is in use when the question is answered.
    const other = { sessionId: "other", api: api() };
    jest.mocked(currentAccount).mockReturnValue(other as never);
    jest.mocked(isActive).mockImplementation((account) => account.sessionId === "other");
    await answerNextConfirm(true);
    await fireEvent.press(screen.getByTestId("pack-submit"));
    await act(async () => {});
    expect(deletePack).not.toHaveBeenCalled();
    expect(submitPack).not.toHaveBeenCalled();
    expect(router.dismissTo).not.toHaveBeenCalled();
  });

  it("asks before a published pack leaves the store", async () => {
    const unpublishPack = jest.fn(async () => ({ pack: pack() }));
    serve({
      unpublishPack,
      getPack: async () => ({ pack: pack({ status: PackStatus.PUBLISHED }) }),
    });
    await show(<StudioPackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("pack-withdraw"));
    await answerNextConfirm(false);
    expect(unpublishPack).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("pack-withdraw"));
    await answerNextConfirm(true);
    await screen.findByTestId("pack-submit");
  });

  it("tells why a pack was declined, and cannot submit an empty one", async () => {
    serve({
      getPack: async () => ({
        pack: pack({ status: PackStatus.REJECTED, note: "似すぎています", stamps: 0 }),
      }),
    });
    await show(<StudioPackScreen packId="neko" />);
    expect(await screen.findByText("似すぎています")).toBeTruthy();
    expect(screen.getByTestId("pack-submit")).toBeDisabled();
  });

  it("adds the files that work and counts the ones that do not", async () => {
    const addStamps = jest.fn(async () => ({ pack: pack({ stamps: 3 }) }));
    serve({ addStamps });
    jest.mocked(pickFiles).mockResolvedValue([
      { uri: "file:///a", name: "happy_cat.lottie" },
      { uri: "file:///b", name: "broken.png", contentType: "image/png" },
      { uri: "file:///c", name: "backup.zip", contentType: "application/zip" },
    ]);
    jest.mocked(uploadAndProcess).mockImplementation(async (file) => {
      if (file.name === "broken.png") throw new Error("PROCESSING_FAILED");
      return { id: "asset1" } as never;
    });
    await show(<StudioPackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("studio-add"));
    await fireEvent.press(await screen.findByText(/ファイル$/));
    await waitFor(() =>
      expect(addStamps).toHaveBeenCalledWith({
        packId: "p1",
        stamps: [{ assetId: "asset1", name: "happy cat" }],
      }),
    );
    // What cannot be a stamp stays on the phone.
    expect(uploadAndProcess).toHaveBeenCalledTimes(2);
    expect(jest.mocked(uploadAndProcess).mock.calls[0]?.[0].type).toBe("application/zip+dotlottie");
    await waitFor(() => expect(said).toHaveBeenCalledTimes(2));
    expect(await screen.findByTestId("studio-stamp-s3")).toBeTruthy();
  });

  it("reads the pack again after a visit to the web's editor", async () => {
    const getPack = jest.fn(async () => ({ pack: pack() }));
    serve({ getPack });
    await show(<StudioPackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("studio-make"));
    expect(router.push).toHaveBeenCalledWith(
      expect.stringContaining(encodeURIComponent("/stamps/studio/p1")),
    );
    const before = getPack.mock.calls.length;
    await act(async () => jest.mocked(useFocusEffect).mock.lastCall?.[0]());
    await waitFor(() => expect(getPack.mock.calls.length).toBeGreaterThan(before));
  });

  it("puts a moved stamp's new order to the server", async () => {
    const reorderStamps = jest.fn(async () => ({ pack: pack() }));
    serve({ reorderStamps });
    await show(<StudioPackScreen packId="neko" />);
    await fireEvent(await screen.findByTestId("studio-stamps-s1"), "accessibilityAction", {
      nativeEvent: { actionName: "later" },
    });
    await waitFor(() =>
      expect(reorderStamps).toHaveBeenCalledWith({ packId: "p1", stampIds: ["s2", "s1"] }),
    );
  });

  it("edits a stamp, and deletes one after a question", async () => {
    const updateStamp = jest.fn(async () => ({}));
    const removeStamp = jest.fn(async () => ({ pack: pack({ stamps: 1 }) }));
    serve({ updateStamp, removeStamp });
    await show(<StudioPackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("studio-stamp-s2"));
    await fireEvent.changeText(await screen.findByTestId("stamp-emoji"), "ab");
    expect(screen.getByTestId("stamp-save")).toBeDisabled();
    await fireEvent.changeText(screen.getByTestId("stamp-emoji"), "😆");
    await fireEvent.changeText(screen.getByTestId("stamp-keywords"), "うれしい、笑顔");
    await fireEvent.press(screen.getByTestId("stamp-save"));
    await waitFor(() =>
      expect(updateStamp).toHaveBeenCalledWith({
        stampId: "s2",
        emoji: "😆",
        keywords: { keywords: ["うれしい", "笑顔"] },
      }),
    );
    await waitFor(() => expect(screen.queryByTestId("stamp-editor")).toBeNull());
    await fireEvent.press(screen.getByTestId("studio-stamp-s2"));
    await fireEvent.press(await screen.findByTestId("stamp-remove"));
    expect(removeStamp).not.toHaveBeenCalled();
    await answerNextConfirm(true);
    await waitFor(() => expect(removeStamp).toHaveBeenCalledWith({ stampId: "s2" }));
  });

  it("deletes the pack after a question and goes back to the studio", async () => {
    const deletePack = jest.fn(async () => ({}));
    serve({ deletePack });
    await show(<StudioPackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("studio-pack-menu"));
    await fireEvent.press(await screen.findByText("パックを削除"));
    expect(deletePack).not.toHaveBeenCalled();
    await answerNextConfirm(true);
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith("/stamps/studio"));
  });

  it("is nobody else's, and a failed read is not taken for that", async () => {
    serve({ getPack: async () => ({ pack: pack({ canManage: false }) }) });
    await show(<StudioPackScreen packId="neko" />);
    await screen.findByText("🗝️");
    await screen.unmount();
    serve({
      getPack: async () => {
        throw new ConnectError("down", Code.Unavailable);
      },
    });
    await show(<StudioPackScreen packId="neko" />);
    await screen.findByTestId("studio-pack-error");
  });
});
