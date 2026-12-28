import { Code, ConnectError } from "@connectrpc/connect";
import { onlineManager, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, live } from "@tokuly/api";
import { decodeOverlayDraft } from "@tokuly/core/live";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { OverlaysScreen } from "../overlays-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn() },
  usePreventRemove: jest.fn(),
}));
const mockInject = jest.fn();
jest.mock("react-native-webview", () => {
  const { useImperativeHandle } = jest.requireActual("react");
  return {
    WebView: ({ ref }: { ref: React.Ref<unknown> }) => {
      useImperativeHandle(ref, () => ({ injectJavaScript: mockInject }));
      return null;
    },
  };
});

const { OverlayKind } = live;
const chat = create(live.OverlaySchema, {
  id: "o1",
  kind: OverlayKind.CHAT_BOX,
  name: "Vertical",
  preset: "plain",
  customCss: "p { color: red }",
  url: "https://tokuly.example/overlay/secret-token",
  settings: { widget: { case: "chatBox", value: { maxMessages: 20 } } },
});

function server(overlays: live.Overlay[]) {
  const service = {
    listMyChannels: async () => ({
      channels: [{ summary: { id: "c1", name: "ミナ", handle: "mina" } }],
    }),
    listOverlays: jest.fn(async () => ({ overlays })),
    listOverlayPresets: async () => ({
      presets: [
        { id: "plain", kind: OverlayKind.CHAT_BOX, name: { ja: "プレーン" }, css: ".plain {}" },
        { id: "pop", kind: OverlayKind.CHAT_BOX, name: { ja: "ポップ" }, css: ".pop {}" },
      ],
    }),
    createOverlay: jest.fn(async (request: { kind: live.OverlayKind; name: string }) => ({
      overlay: create(live.OverlaySchema, { ...request, id: "new", url: "https://x.example/o/2" }),
    })),
    updateOverlay: jest.fn(async (request: Partial<live.UpdateOverlayRequest>) => ({
      overlay: { ...chat, name: request.name ?? chat.name, settings: request.settings },
    })),
    deleteOverlay: jest.fn(async () => ({})),
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest.mocked(currentAccount).mockReturnValue({ api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  return service;
}

const show = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <OverlaysScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

/** The draft the preview page was last handed. */
const handed = () => {
  const script = String(mockInject.mock.lastCall?.[0]);
  const page: Record<string, unknown> & { dispatchEvent(): void } = { dispatchEvent: () => {} };
  new Function("window", "Event", script)(page, class {});
  return decodeOverlayDraft(page.tokulyOverlayDraft);
};

beforeEach(() => mockInject.mockClear());
afterEach(() => onlineManager.setOnline(true));

describe("the OBS widgets of a channel", () => {
  it("keeps the URL masked, shows the form in the preview and saves only what changed", async () => {
    const service = server([chat]);
    await show();
    await fireEvent.press(await screen.findByTestId("overlay-configure"));
    expect(screen.getByTestId("overlay-url")).not.toHaveTextContent(/secret-token/);
    await fireEvent.press(screen.getByTestId("overlay-url-show"));
    expect(screen.getByTestId("overlay-url")).toHaveTextContent(/secret-token/);

    // A number on its way ("1" of "12") is not pushed into its bounds while it is typed.
    await fireEvent.changeText(screen.getByTestId("overlay-max-messages"), "");
    await fireEvent.changeText(screen.getByTestId("overlay-max-messages"), "12");
    await waitFor(() => {
      const draft = handed();
      expect(draft).toMatchObject({ presetCss: ".plain {}", customCss: "p { color: red }" });
      expect(draft?.settings.widget).toMatchObject({ case: "chatBox", value: { maxMessages: 12 } });
    });
    await fireEvent.press(screen.getByTestId("overlay-save"));
    await waitFor(() => expect(service.updateOverlay).toHaveBeenCalledTimes(1));
    expect(service.updateOverlay.mock.lastCall?.[0]).toMatchObject({
      overlayId: "o1",
      name: undefined,
      preset: undefined,
      customCss: undefined,
      settings: { widget: { value: { maxMessages: 12 } } },
    });
    await waitFor(() => expect(screen.getByTestId("overlay-save")).toBeDisabled());
  });

  it("asks before what was typed is closed away", async () => {
    server([chat]);
    await show();
    await fireEvent.press(await screen.findByTestId("overlay-configure"));
    await fireEvent.changeText(screen.getByTestId("overlay-name"), "Other");
    await fireEvent.press(screen.getByTestId("overlay-configure"));
    await answerNextConfirm(false);
    expect(screen.getByTestId("overlay-name").props.value).toBe("Other");
    await fireEvent.press(screen.getByTestId("overlay-configure"));
    await answerNextConfirm(true);
    await waitFor(() => expect(screen.queryByTestId("overlay-editor")).toBeNull());
  });

  it("adds one, open to be set up; a refusal stays in the sheet", async () => {
    const service = server([]);
    await show();
    await fireEvent.press(await screen.findByTestId("overlay-add"));
    await fireEvent.press(screen.getByTestId("overlay-kind-goal"));
    service.createOverlay.mockRejectedValueOnce(new ConnectError("", Code.Unavailable));
    await fireEvent.press(screen.getByTestId("overlay-create"));
    await screen.findByTestId("overlay-new-error");
    await fireEvent.press(screen.getByTestId("overlay-create"));
    await screen.findByTestId("overlay-editor");
    expect(screen.getByTestId("overlay-goal-target").props.value).toBe("1000");
  });

  it("deletes one after a question", async () => {
    const service = server([chat]);
    await show();
    await fireEvent.press(await screen.findByTestId("overlay-configure"));
    await fireEvent.press(screen.getByTestId("overlay-delete"));
    await answerNextConfirm(true);
    await waitFor(() => expect(service.deleteOverlay).toHaveBeenCalledWith({ overlayId: "o1" }));
    await screen.findByTestId("overlay-add");
    await waitFor(() => expect(screen.queryByTestId("overlay-o1")).toBeNull());
  });

  it("offline a save fails at once, keeps the form and is not sent when the network is back", async () => {
    const service = server([chat]);
    service.updateOverlay.mockRejectedValue(new ConnectError("", Code.Unavailable));
    await show();
    await fireEvent.press(await screen.findByTestId("overlay-configure"));
    await fireEvent.changeText(screen.getByTestId("overlay-name"), "Other");
    await act(async () => onlineManager.setOnline(false));
    await fireEvent.press(screen.getByTestId("overlay-save"));
    await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
    await act(async () => onlineManager.setOnline(true));
    expect(service.updateOverlay).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("overlay-name").props.value).toBe("Other");
    expect(screen.getByTestId("overlay-save")).toBeEnabled();
  });

  it("keeps what is typed while a save is on its way, still to be saved", async () => {
    const service = server([chat]);
    let answer: () => void = () => {};
    service.updateOverlay.mockImplementationOnce(
      (request) =>
        new Promise((resolve) => {
          answer = () =>
            resolve({ overlay: { ...chat, name: request.name ?? "", settings: chat.settings } });
        }),
    );
    await show();
    await fireEvent.press(await screen.findByTestId("overlay-configure"));
    await fireEvent.changeText(screen.getByTestId("overlay-name"), "One");
    await fireEvent.press(screen.getByTestId("overlay-save"));
    await waitFor(() => expect(service.updateOverlay).toHaveBeenCalledTimes(1));
    await fireEvent.changeText(screen.getByTestId("overlay-name"), "One more");
    await act(async () => answer());
    await waitFor(() => expect(screen.getByTestId("overlay-save")).toBeEnabled());
    expect(screen.getByTestId("overlay-name").props.value).toBe("One more");
  });
});
