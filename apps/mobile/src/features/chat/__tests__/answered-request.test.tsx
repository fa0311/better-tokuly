import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { router } from "expo-router";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { ConversationRow } from "../conversation-row";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const onStep = jest.fn();

/** The row of a request in its list, as it is once `said` was said of it. */
async function row(said?: string) {
  const conversation = create(chat.ConversationSchema, {
    id: "c1",
    kind: chat.ConversationKind.DIRECT,
    lastSeq: 1n,
    members: [person({ id: "yui", handle: "yui", displayName: "ゆい" })],
    viewer: { requestState: chat.RequestState.PENDING, requestMessagesLeft: -1 },
  });
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <ConversationRow
        conversation={conversation}
        accountId="me"
        said={said}
        onStep={onStep}
        onLongPress={() => {}}
      />
    </QueryClientProvider>,
  );
}

beforeEach(() => jest.mocked(router.push).mockClear());

it("has its answers sent by the list it stands in", async () => {
  await row();
  await fireEvent.press(screen.getByTestId("request-accept-ゆい"));
  expect(onStep).toHaveBeenCalledWith("accept");
  expect(screen.queryByTestId("decided")).toBeNull();
});

it("leads to the talk that was accepted, and nowhere once it was declined", async () => {
  await row("承認したよ！話しかけてみよう");
  expect(screen.getByTestId("decided")).toHaveTextContent(/承認したよ！/);
  // Its answers are nobody's to press any more, and their room is still there: the rows under it stay.
  expect(screen.queryByTestId("request-accept-ゆい")).toBeNull();
  expect(
    screen.getByTestId("request-accept-ゆい", { includeHiddenElements: true }),
  ).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("conversation-ゆい"));
  expect(router.push).toHaveBeenCalledTimes(1);
  await screen.unmount();

  jest.mocked(router.push).mockClear();
  await row("リクエストを削除したよ");
  expect(screen.getByTestId("decided")).toHaveTextContent(/削除したよ/);
  await fireEvent.press(screen.getByTestId("conversation-ゆい"));
  expect(router.push).not.toHaveBeenCalled();
});
