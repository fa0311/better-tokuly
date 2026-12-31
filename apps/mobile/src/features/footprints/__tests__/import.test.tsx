import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, geo, media } from "@tokuly/api";
import * as DocumentPicker from "expo-document-picker";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { uploadPicked } from "#/features/media/upload";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ImportScreen } from "../import-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/media/upload", () => ({ uploadPicked: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  useMe: () => ({ timeZone: "Asia/Tokyo", user: { id: "me" } }),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));

const completed = create(geo.ImportSchema, {
  id: "i1",
  status: geo.ImportStatus.COMPLETED,
  fileName: "walk.gpx",
  formats: [geo.ImportFormat.GPX],
  newCellCount: 1234n,
  newCountryCount: 1,
  newAdmin1Count: 2,
  suggestionCount: 1,
});
const reading = create(geo.ImportSchema, {
  id: "i2",
  status: geo.ImportStatus.READING,
  fileName: "takeout.zip",
  bytesRead: 50n,
  bytesTotal: 100n,
  pointsRead: 300n,
});
const cafe = create(geo.PlaceSuggestionSchema, {
  id: "s1",
  importId: "i1",
  source: geo.PlaceSuggestionSource.IMPORT,
  suggestedName: "いつものカフェ",
  center: { lat: 35.68, lng: 139.75 },
});

/** The account's import and place services; every write is listed. */
function servicesWith(imports: geo.Import[]) {
  const written: { name: string; request: unknown }[] = [];
  const write = (name: string) => (request: unknown) => {
    written.push({ name, request });
    return Promise.resolve({ import: imports[0], place: { name: "いつものカフェ" } });
  };
  const client = {
    service: () => ({
      listImports: async () => ({ imports }),
      listPlaceSuggestions: async () => ({
        suggestions: [cafe, { ...cafe, id: "s2", suggestedName: "いつもの本屋" }],
      }),
      startImport: write("start"),
      setImportShared: write("share"),
      cancelImport: write("cancel"),
      undoImport: write("undo"),
      createPlace: write("create"),
      dismissPlaceSuggestion: write("dismiss"),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "me", api: client as never });
  jest.mocked(isActive).mockReturnValue(true);
  return written;
}

function show(children: ReactNode) {
  const cache = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={cache}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {});
afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe("the import screen", () => {
  it("shares nothing unless asked, and reads a picked file into an import", async () => {
    const written = servicesWith([]);
    jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValue({
      canceled: false,
      assets: [{ uri: "file:///walk.gpx", name: "walk.gpx", mimeType: "application/gpx+xml" }],
    } as never);
    jest.mocked(uploadPicked).mockResolvedValue(create(media.AssetSchema, { id: "a1" }));
    await show(<ImportScreen />);

    expect(await screen.findByText("まだインポートしていないよ")).toBeTruthy();
    const share = screen.getByTestId("import-share");
    expect(share.props.accessibilityState?.checked ?? share.props.value).toBeFalsy();
    expect(screen.getByText(/「行ったことがある場所」として/)).toBeTruthy();

    fireEvent.press(screen.getByTestId("import-choose"));
    await waitFor(() => expect(written.map((entry) => entry.name)).toEqual(["start"]));
    expect(jest.mocked(uploadPicked).mock.calls[0]?.[1]).toBe(media.AssetPurpose.LOCATION_IMPORT);
    expect(written[0]?.request).toEqual({ assetId: "a1", shared: false });
  });

  it("sums a completed import up, and adds or drops its suggestions", async () => {
    const written = servicesWith([completed]);
    await show(<ImportScreen />);

    expect(await screen.findByText("新しく 1,234 マス・1か国・2都道府県を解放！")).toBeTruthy();
    expect(await screen.findByText("いつものカフェ")).toBeTruthy();
    fireEvent.press(screen.getAllByTestId("import-suggestion-accept")[0]!);
    await waitFor(() => expect(written.at(-1)?.name).toBe("create"));
    expect(written.at(-1)?.request).toMatchObject({ name: "いつものカフェ", suggestionId: "s1" });

    expect(await screen.findByText("登録したよ！")).toBeTruthy();
    // The one that was added has no buttons any more: the only ones are the other's.
    fireEvent.press(screen.getByTestId("import-suggestion-dismiss"));
    await waitFor(() =>
      expect(written.at(-1)).toEqual({ name: "dismiss", request: { suggestionId: "s2" } }),
    );

    // Undone only once confirmed.
    fireEvent.press(screen.getByTestId("import-undo"));
    expect(written.some((entry) => entry.name === "undo")).toBe(false);
    await answerNextConfirm(true);
    await waitFor(() =>
      expect(written.at(-1)).toEqual({ name: "undo", request: { importId: "i1" } }),
    );
  });

  it("says which application brought an import in, and nothing of the person's own", async () => {
    const byApp = create(geo.ImportSchema, {
      ...completed,
      id: "i3",
      fileName: "atlas.gpx",
      broughtInBy: create(geo.ImportAccessSchema, { name: "Atlas", appId: "app1" }),
    });
    servicesWith([byApp, completed]);
    await show(<ImportScreen />);

    expect(await screen.findByText("atlas.gpx")).toBeTruthy();
    expect(screen.getAllByText(/がとりこみ/)).toHaveLength(1);
    expect(screen.getByText("「Atlas」がとりこみ")).toBeTruthy();
  });

  it("shows how far an import being read is, and stops it; no second file meanwhile", async () => {
    const written = servicesWith([reading]);
    await show(<ImportScreen />);

    expect(await screen.findByText("300 地点を読んだ")).toBeTruthy();
    expect(screen.getByLabelText("読みこみの進み具合").props.accessibilityValue.now).toBe(50);
    expect(screen.getByText("いまインポート中だよ。終わるまで待ってね")).toBeTruthy();
    // Stopped only once confirmed: what was read so far goes with it.
    fireEvent.press(screen.getByTestId("import-cancel"));
    expect(written.some((entry) => entry.name === "cancel")).toBe(false);
    await answerNextConfirm(true);
    await waitFor(() =>
      expect(written.at(-1)).toEqual({ name: "cancel", request: { importId: "i2" } }),
    );
  });
});
