import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, community, create } from "@tokuly/api";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, pendingConfirms, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ThreadPoll } from "../poll";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));

it("closes a poll after a question that stays until the answer, and says a refusal once", async () => {
  const closed: string[] = [];
  const client = {
    service: () => ({
      closePoll: async ({ threadId }: { threadId: string }) => {
        closed.push(threadId);
        throw new ConnectError("refused", Code.PermissionDenied);
      },
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <ThreadPoll
        community={create(community.CommunitySchema, {
          id: "c1",
          viewer: { status: community.MembershipStatus.MEMBER },
        })}
        thread={create(community.ThreadSchema, { id: "t1", viewer: { mine: true } })}
        poll={create(community.PollSchema, {
          options: [{ text: "カレー" }, { text: "ラーメン" }],
        })}
        canVote
      />
    </QueryClientProvider>,
  );
  await fireEvent.press(await screen.findByTestId("poll-end"));
  await waitFor(() => expect(pendingConfirms()[0]?.send).toBeDefined());
  expect(closed).toEqual([]);
  await answerNextConfirm(true);
  await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
  expect(closed).toEqual(["t1"]);
});
