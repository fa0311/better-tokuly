import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, spaces, toMillis } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { SpaceForm } from "../space-form";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock("expo-crypto", () => ({ randomUUID: () => "nonce-1" }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: () => () => {},
    subscribe: () => ({ release: () => {} }),
    start: () => {},
  }),
}));
jest.mock("livekit-client", () => ({
  RoomEvent: new Proxy({}, { get: (_target, name) => String(name) }),
  DisconnectReason: {},
}));
jest.mock("#/lib/livekit", () => ({ openRoom: jest.fn(), closeRoom: jest.fn() }));
jest.mock("#/components/picker-sheet", () => ({ PickerSheet: () => null }));

interface Sent {
  title: string;
  tags: string[];
  audience: number;
  scheduledAt?: object;
}

/** The sheet over a server that answers the call of `mode` as `made` does; what it was sent. */
async function show(mode: "now" | "later", made: () => object) {
  const sent: Sent[] = [];
  const service = {
    getSpacesConfig: async () => ({ config: { audioEnabled: true, maxScheduleDays: 7 } }),
    [mode === "now" ? "createSpace" : "scheduleSpace"]: async (request: Sent) => {
      sent.push(request);
      return made();
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: {} } as never,
  });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <SpaceForm visible schedule={mode === "later"} onClose={() => {}} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  return sent;
}

beforeEach(() => jest.mocked(router.push).mockClear());

it("plans a room for later with its tags and opens it", async () => {
  const sent = await show("later", () => ({
    space: create(spaces.SpaceSchema, { id: "s9", state: spaces.SpaceState.SCHEDULED }),
  }));

  expect(screen.getByTestId("space-form-day")).toBeTruthy();
  await fireEvent.changeText(screen.getByTestId("space-form-title"), "文化祭の作戦会議");
  await fireEvent.changeText(screen.getByTestId("space-form-tags"), "#文化祭 雑談");
  await fireEvent.press(screen.getByTestId("space-form-audience"));
  await fireEvent.press(await screen.findByTestId("space-form-audience-public"));
  await fireEvent.press(screen.getByTestId("space-form-save"));

  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/spaces/s9"));
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({
    title: "文化祭の作戦会議",
    tags: ["文化祭", "雑談"],
    audience: spaces.SpaceAudience.PUBLIC,
  });
  // The next full hour at least half an hour away, as suggested.
  const at = toMillis(sent[0]?.scheduledAt as never);
  expect(at).toBeGreaterThan(Date.now() + 29 * 60_000);
  expect(at % 3_600_000).toBe(0);
});

it("says under the field what is wrong, before it is sent and when the server refuses it", async () => {
  const sent = await show("now", () => {
    throw new ConnectError(
      "no",
      Code.InvalidArgument,
      new Headers({ "x-tokuly-error": "INVALID_TAGS" }),
    );
  });
  await fireEvent.press(screen.getByTestId("space-form-save"));
  expect(await screen.findByText("タイトルは1〜80文字で入れてね")).toBeOnTheScreen();
  expect(sent).toEqual([]);

  await fireEvent.changeText(screen.getByTestId("space-form-title"), "作戦会議");
  await fireEvent.changeText(screen.getByTestId("space-form-tags"), "#部活");
  await fireEvent.press(screen.getByTestId("space-form-save"));
  const refusal = "タグは5こまで、ひとつ30文字までだよ";
  expect(await screen.findByText(refusal)).toBeOnTheScreen();
  expect(sent).toHaveLength(1);
  // What was typed is still there, and the refusal goes with the tags it was about.
  expect(screen.getByTestId("space-form-title").props.value).toBe("作戦会議");
  await fireEvent.changeText(screen.getByTestId("space-form-tags"), "#雑談");
  await waitFor(() => expect(screen.queryByText(refusal)).toBeNull());
  expect(router.push).not.toHaveBeenCalled();
});
