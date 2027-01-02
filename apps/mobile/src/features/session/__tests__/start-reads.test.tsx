import { act, render, screen, waitFor } from "@testing-library/react-native";
import { AppState, Text } from "react-native";
import { useOutboxResend } from "#/features/chat/outbox";
import { VAULT } from "#/features/session/vault";
import { resetApi } from "#/lib/api";
import { SERVER_URL, serverScope } from "#/lib/config";
import { writeSecure } from "#/platform/secure-storage";
import { files } from "#/testing/files";
import { AccountScope } from "../account-scope";
import { clearDrafts, useDrafts, useDraftsKept } from "../drafts";
import { startSession } from "../session";
import { useSessionStore } from "../store";

jest.mock("#/generated/seams/lifecycle", () => ({ __esModule: true, default: [] }));
jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);
jest.mock("expo/fetch", () => ({
  fetch: async () => {
    throw new TypeError("Network request failed");
  },
}));

const scope = serverScope(SERVER_URL);
const at = (name: string) => `documents/kept/${scope}.${name}`;
const ACTIVE = JSON.stringify({ me: { user: { id: "me", handle: "me" } }, sessionId: "s-me" });

/** What a file may hold that no run of this version wrote whole. */
const BAD: Record<string, string> = {
  empty: "",
  "cut short": '{"version":1,"texts":{"c1":"またあ',
  "no object": "null",
  "a list": "[]",
  "a number": "7",
  "another shape":
    '{"version":1,"texts":7,"choices":"x","items":{"a":1},"buster":"old","secret":5}',
  "a list of nothing":
    '{"version":1,"texts":{"c1":null},"items":[null,7,{"clientId":"a","conversationId":"c"}]}',
};

function Kept() {
  useDraftsKept();
  useOutboxResend();
  return <Text testID="up">{String(useDrafts((state) => state.ready))}</Text>;
}

const rejected: unknown[] = [];
const note = (reason: unknown) => rejected.push(reason);
beforeAll(() => void process.on("unhandledRejection", note));
afterAll(() => void process.off("unhandledRejection", note));

describe.each(["cache", "drafts", "outbox"])("the kept %s", (file) => {
  it.each(Object.entries(BAD))("starts with %s", async (_name, text) => {
    jest.spyOn(AppState, "addEventListener");
    rejected.length = 0;
    const errors = jest.spyOn(console, "error").mockImplementation(() => {});
    clearDrafts();
    files.clear();
    files.set("documents/tokuly.installed", "");
    files.set(at("active"), ACTIVE);
    files.set(at(`s-me.${file}`), text);
    await writeSecure(VAULT.active, "rt-me");
    resetApi();
    useSessionStore.setState({ state: { status: "unknown" } });
    await act(startSession);
    const shown = await render(
      <AccountScope>
        <Kept />
      </AccountScope>,
    );
    await waitFor(() => expect(screen.getByTestId("up")).toHaveTextContent("true"));
    await shown.unmount();
    const said = errors.mock.calls.map((call) => String(call.slice(0, 2)));
    errors.mockRestore();
    expect({ said, rejected }).toEqual({ said: [], rejected: [] });
  });
});

it.each(Object.entries(BAD))("says so when who was signed in is %s", async (_name, text) => {
  files.clear();
  files.set("documents/tokuly.installed", "");
  files.set(at("active"), text);
  await writeSecure(VAULT.active, "rt-me");
  resetApi();
  useSessionStore.setState({ state: { status: "unknown" } });
  await act(startSession);
  expect(useSessionStore.getState().state).toMatchObject({ status: "unknown", unanswered: {} });
});
