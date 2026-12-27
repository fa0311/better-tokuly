import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, geo } from "@tokuly/api";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { LeaveDropForm } from "../drops/leave";
import { useLocations } from "../locations-store";
import { MapScreen } from "../map-screen";
import type { SharingState } from "../sharing";

const mockEaseTo = jest.fn();
jest.mock("@maplibre/maplibre-react-native", () => {
  const { forwardRef, useImperativeHandle } = require("react");
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return {
    Map: Stub,
    Camera: forwardRef((_props: unknown, ref: unknown) => {
      useImperativeHandle(ref, () => ({ fitBounds: jest.fn(), easeTo: mockEaseTo }));
      return null;
    }),
    GeoJSONSource: () => null,
    Images: () => null,
    Layer: () => null,
    Marker: Stub,
  };
});
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useFocusEffect: () => undefined,
  useIsFocused: () => true,
  useLocalSearchParams: jest.fn(() => ({})),
  useNavigation: () => ({ setParams: jest.fn() }),
}));
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => ({}) }));
jest.mock("../happenings/sources", () => ({
  useHappeningSources: () => ({ happenings: [], withdrawn: new Set(), rooms: new Set() }),
}));
let mockSharing: SharingState = "sharing";
jest.mock("../sharing", () => ({
  ...jest.requireActual("../sharing"),
  useSharingState: () => mockSharing,
}));
const mockReport = jest.fn(async () => null);
jest.mock("../fresh-fix", () => ({ reportFreshFix: () => mockReport() }));
jest.mock("#/features/session/as-account", () => ({
  asAccount: (run: (account: unknown) => unknown) =>
    run({ api: jest.requireMock<typeof import("#/lib/api")>("#/lib/api").api() }),
}));

const mockAnswers: Record<string, jest.Mock> = {};
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () =>
      new Proxy({}, { get: (_, name: string) => mockAnswers[name] ?? (async () => ({})) }),
  }),
}));

const HERE = { lat: 35.1, lng: 139.2 };
const AOI = { id: "aoi", handle: "aoi", displayName: "あおい" };
const REN = { id: "ren", handle: "ren", displayName: "れん" };
const at = (days: number) => ({
  seconds: BigInt(Math.floor(Date.now() / 1000) + days * 86_400),
  nanos: 0,
});
const drop = (more: object = {}) =>
  create(geo.DropSchema, {
    id: "d1",
    author: AOI,
    placedAt: at(-1),
    endsAt: at(29),
    where: { id: "w1", point: HERE },
    ...more,
  } as object);
const CONTENT = { text: "ベンチの裏を見てね" };
const refused = (reason: string) =>
  new ConnectError(reason, Code.FailedPrecondition, { "x-tokuly-error": reason });

/** What the server has of the drop now, and who opened it. */
function serve(now: geo.Drop | undefined, openings: object[] = []) {
  mockAnswers.getDrop = jest.fn(async () => {
    if (!now) throw new ConnectError("no", Code.NotFound);
    return { drop: now };
  });
  mockAnswers.listDropOpenings = jest.fn(async () =>
    create(geo.ListDropOpeningsResponseSchema, { openings } as object),
  );
}
const standAt = (lat: number) =>
  useLocations.setState({
    own: { ...HERE, lat, accuracyMeters: 5, recordedAt: Date.now() } as never,
  });

beforeEach(() => {
  jest.clearAllMocks();
  for (const name of Object.keys(mockAnswers)) delete mockAnswers[name];
  mockAnswers.getGhostSettings = jest.fn(async () => ({ overrides: {} }));
  mockSharing = "sharing";
  useLocations.setState({ friends: {}, own: null });
  jest.mocked(useLocalSearchParams).mockReturnValue({ drop: "d1" });
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s", me: { user: { id: "me" } } } as never,
  });
});

const inside = (children: ReactNode) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );

describe("a sealed drop", () => {
  it("opens at its pin from a link, says whose it is and nothing of what is in it", async () => {
    serve(drop());
    await inside(<MapScreen />);
    expect(await screen.findByTestId("drop-sealed")).toBeOnTheScreen();
    expect(screen.getByText("あおいさんのドロップ")).toBeOnTheScreen();
    expect(
      screen.getByText("ひらくと、あおいさんと、ここをひらいたともだちにもわかるよ"),
    ).toBeOnTheScreen();
    expect(mockEaseTo).toHaveBeenCalledWith(
      expect.objectContaining({ center: [HERE.lng, HERE.lat] }),
    );
    expect(mockAnswers.listDropOpenings).not.toHaveBeenCalled();
  });

  it("offers to open it only where it lies", async () => {
    serve(drop());
    standAt(HERE.lat + 0.01);
    await inside(<MapScreen />);
    expect(await screen.findByTestId("drop-says")).toHaveTextContent("ここに行くとひらけるよ");
    expect(screen.queryByTestId("drop-open")).toBeNull();
  });

  it("is opened there, and shows what is in it and which friends opened it too", async () => {
    serve(drop(), [{ user: REN, openedAt: at(0) }]);
    const openings = Promise.withResolvers<void>();
    const answer = mockAnswers.listDropOpenings!;
    mockAnswers.listDropOpenings = jest.fn(() => openings.promise.then(() => answer()));
    standAt(HERE.lat);
    mockAnswers.openDrop = jest.fn(async () => ({ drop: drop({ content: CONTENT }) }));
    await inside(<MapScreen />);
    await fireEvent.press(await screen.findByTestId("drop-open"));
    expect(await screen.findByText(CONTENT.text)).toBeOnTheScreen();
    // Who opened it is read after the drop itself: until then nobody is named, and nobody is said to be missing.
    expect(screen.getByTestId("drop-openers")).toHaveTextContent("");
    openings.resolve();
    expect(await screen.findByText("れん")).toBeOnTheScreen();
    expect(screen.getByTestId("drop-report")).toBeOnTheScreen();
    expect(screen.queryByTestId("drop-delete")).toBeNull();
    // The request says which one, never where they are.
    expect(mockAnswers.openDrop).toHaveBeenCalledWith({ dropId: "d1" });
  });

  it("leads to the setting while this phone does not share", async () => {
    mockSharing = "needsConsent";
    serve(drop());
    standAt(HERE.lat);
    await inside(<MapScreen />);
    expect(await screen.findByTestId("drop-says")).toHaveTextContent(/位置情報の共有をオン/);
    expect(screen.queryByTestId("drop-open")).toBeNull();
    await fireEvent.press(screen.getByTestId("drop-to-sharing"));
    expect(await screen.findByTestId("sharing-needsConsent")).toBeOnTheScreen();
  });

  it("that is gone is one line, and no sheet", async () => {
    serve(undefined);
    await inside(<MapScreen />);
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(screen.queryByTestId("drop-sealed")).toBeNull();
  });
});

describe("one's own drop", () => {
  it("says who opened it, and is deleted once that was asked", async () => {
    serve(drop({ mine: true, content: CONTENT, audience: geo.DropAudience.CIRCLE }));
    mockAnswers.deleteDrop = jest.fn(async () => ({}));
    await inside(<MapScreen />);
    expect(await screen.findByText("まだだれもひらいてないよ")).toBeOnTheScreen();
    expect(screen.getByText("見える人：サークル")).toBeOnTheScreen();
    expect(screen.queryByTestId("drop-report")).toBeNull();
    await fireEvent.press(screen.getByTestId("drop-delete"));
    expect(mockAnswers.deleteDrop).not.toHaveBeenCalled();
    await answerNextConfirm(true);
    await waitFor(() => expect(mockAnswers.deleteDrop).toHaveBeenCalledWith({ dropId: "d1" }));
    await waitFor(() => expect(screen.queryByTestId("drop-opened")).toBeNull());
  });
});

describe("leaving a drop", () => {
  const form = async () => {
    const onClose = jest.fn();
    await inside(<LeaveDropForm visible spot={{ ...HERE, name: "神南" }} onClose={onClose} />);
    return onClose;
  };

  it("sends where was pointed and who it is for, and opens it on the map", async () => {
    mockAnswers.createDrop = jest.fn(async () => ({ drop: drop({ mine: true }) }));
    const onClose = await form();
    expect(screen.getByTestId("leave-drop-submit")).toBeDisabled();
    await fireEvent.changeText(screen.getByTestId("leave-drop-text"), CONTENT.text);
    await waitFor(() => expect(screen.getByTestId("leave-drop-submit")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("leave-drop-submit"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mockAnswers.createDrop).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { case: "position", value: HERE },
        text: CONTENT.text,
        audience: geo.DropAudience.FRIENDS,
      }),
    );
    expect(router.push).toHaveBeenCalledWith("/map?drop=d1");
  });

  it("stays open with what was written when it is refused", async () => {
    mockAnswers.createDrop = jest.fn(async () => {
      throw refused("TOO_MANY_DROPS");
    });
    const onClose = await form();
    await fireEvent.changeText(screen.getByTestId("leave-drop-text"), CONTENT.text);
    await fireEvent.press(screen.getByTestId("leave-drop-submit"));
    await waitFor(() =>
      expect(said).toHaveBeenCalledWith(expect.stringMatching(/ドロップがいっぱい/)),
    );
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByTestId("leave-drop-text")).toHaveDisplayValue(CONTENT.text);
  });
});
