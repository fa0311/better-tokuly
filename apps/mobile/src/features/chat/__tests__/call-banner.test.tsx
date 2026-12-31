import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { testQueryClient } from "#/testing/query";
import { joinCall } from "../calls/session";
import { useLive } from "../live";
import { UnderTalkHead } from "../talk-bars";

jest.mock("../calls/session", () => ({
  ...jest.requireActual<object>("../calls/session"),
  joinCall: jest.fn(),
}));

it("a call that runs is joined from the bar over its talk, which says how many are in it", async () => {
  const { JOINED, RINGING } = chat.CallParticipantState;
  const call = create(chat.CallSchema, {
    id: "call1",
    conversationId: "c1",
    participants: [
      { user: { id: "u1", displayName: "Aoi" }, state: JOINED },
      { user: { id: "u2", displayName: "Ren" }, state: RINGING },
    ],
  });
  const talk = create(chat.ConversationSchema, {
    id: "c1",
    activeCallId: "call1",
    viewer: { requestState: chat.RequestState.ACCEPTED },
  });
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <UnderTalkHead conversation={talk} myId="me" asks={false} onJump={() => {}}>
        {() => null}
      </UnderTalkHead>
    </QueryClientProvider>,
  );
  expect(screen.queryByTestId("call-banner")).toBeNull();

  await act(async () => useLive.setState({ calls: { call1: call } }));
  expect(screen.getByText("通話中（1人）")).toBeOnTheScreen();
  await act(async () => fireEvent.press(screen.getByTestId("call-banner-join")));
  expect(joinCall).toHaveBeenCalledWith(expect.anything(), call);
});
