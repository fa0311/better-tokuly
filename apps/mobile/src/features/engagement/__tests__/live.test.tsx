import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, engagement } from "@tokuly/api";
import { api } from "#/lib/api";
import { realtime } from "#/lib/realtime";
import { testQueryClient } from "#/testing/query";
import EngagementBackground from "../background";
import { ReactionBar } from "../reactions";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/realtime", () => ({ realtime: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));

const THREAD = common.SubjectType.COMMUNITY_THREAD;
type Frame = { body: { case: string; value: unknown } };

/** The realtime connection: who follows what, and a way to push. */
function connection() {
  const topics = new Set<string>();
  const listeners = new Set<(frame: Frame) => void>();
  jest.mocked(realtime).mockReturnValue({
    onFrame: (listener: (frame: Frame) => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    subscribe: (topic: string) => {
      topics.add(topic);
      return { release: () => topics.delete(topic) };
    },
    isSubscribed: () => false,
    start: () => {},
  } as never);
  return {
    topics,
    push: (frame: Frame) =>
      act(async () => {
        for (const listener of listeners) listener(frame);
      }),
  };
}

it("moves the counts of what is on screen as others react", async () => {
  const { topics, push } = connection();
  jest.mocked(api).mockReturnValue({
    service: () => ({
      batchGetEngagement: async () => ({
        engagements: [
          create(engagement.SubjectEngagementSchema, {
            // Asked for by its short ID, known by its UUID.
            subject: { type: THREAD, id: "uuid-1" },
            requestedId: "short1",
            reactions: { likeCount: 2n, rules: { emoji: true } },
            interactionsEnabled: true,
          }),
        ],
      }),
    }),
  } as never);
  const { unmount } = await render(
    <QueryClientProvider client={testQueryClient()}>
      <EngagementBackground />
      <ReactionBar subject={{ type: THREAD, id: "short1" }} testID="thread" />
    </QueryClientProvider>,
  );
  await waitFor(() => expect(screen.getByTestId("thread-like")).toHaveTextContent("2"));
  await waitFor(() => expect(topics.size).toBe(1));
  expect([...topics][0]).toContain("uuid-1");
  await push({
    body: {
      case: "engagement",
      value: create(engagement.EngagementEventSchema, {
        subject: { type: THREAD, id: "uuid-1" },
        event: {
          case: "countersChanged",
          value: create(engagement.CountersChangedSchema, { reactions: { likeCount: 3n } }),
        },
      }),
    },
  });
  await waitFor(() => expect(screen.getByTestId("thread-like")).toHaveTextContent("3"));
  await unmount();
  expect(topics.size).toBe(0);
});
