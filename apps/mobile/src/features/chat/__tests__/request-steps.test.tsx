import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { RequestSteps, RequestWaits } from "../request-steps";

const mockRespond = jest.fn(async (..._given: unknown[]) => true);
jest.mock("../actions", () => ({ useConversationActions: () => ({ respond: mockRespond }) }));

const { ACCEPTED, PENDING } = chat.RequestState;
const talk = (requestState: chat.RequestState, requestMessagesLeft: number, lastSeq = 1n) =>
  create(chat.ConversationSchema, {
    id: "c1",
    kind: chat.ConversationKind.DIRECT,
    lastSeq,
    viewer: { requestState, requestMessagesLeft },
  });

beforeEach(() => mockRespond.mockClear());

it("takes a request back beside what it waits for, and leaves the talk", async () => {
  const onGone = jest.fn();
  const sent = talk(ACCEPTED, 2);
  await render(<RequestWaits conversation={sent} onGone={onGone} />);
  expect(screen.getByTestId("request-left")).toHaveTextContent(/2/);
  await fireEvent.press(screen.getByText("リクエストを取り消す"));
  expect(mockRespond).toHaveBeenCalledWith(sent, "withdraw");
  await waitFor(() => expect(onGone).toHaveBeenCalled());
});

it("says that it waits once nothing more may be sent, and has nothing to take back before the first message", async () => {
  await render(<RequestWaits conversation={talk(ACCEPTED, 0)} onGone={jest.fn()} />);
  expect(screen.getByTestId("request-waiting")).toBeOnTheScreen();
  await screen.rerender(<RequestWaits conversation={talk(ACCEPTED, 3, 0n)} onGone={jest.fn()} />);
  expect(screen.queryByTestId("request-withdraw")).toBeNull();
});

it("stays in the talk that was accepted, and leaves the declined one", async () => {
  const onGone = jest.fn();
  const got = talk(PENDING, -1);
  await render(<RequestSteps conversation={got} onGone={onGone} />);
  await fireEvent.press(screen.getByTestId("request-accept"));
  expect(mockRespond).toHaveBeenLastCalledWith(got, "accept");
  expect(onGone).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByTestId("request-decline"));
  await waitFor(() => expect(onGone).toHaveBeenCalled());
});
