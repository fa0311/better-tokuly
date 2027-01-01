import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, engagement } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { CommentThread } from "../comment-thread";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: () => () => {},
    subscribe: () => ({ release: () => {} }),
    start: () => {},
  }),
}));
jest.mock("expo-router", () => ({
  usePreventRemove: () => {},
  useLocalSearchParams: () => ({}),
  router: { push: jest.fn(), setParams: jest.fn() },
}));
// As the app has them: what is not drawn again is the compiler's doing.
jest.mock("../thread", () =>
  require("#/testing/compiled").compiled(require.resolve("../thread"), require),
);
jest.mock("../data", () =>
  require("#/testing/compiled").compiled(require.resolve("../data"), require),
);
jest.mock("#/components/arrivals", () =>
  require("#/testing/compiled").compiled(require.resolve("#/components/arrivals"), require),
);
jest.mock("#/components/message/line", () =>
  require("#/testing/compiled").compiled(require.resolve("#/components/message/line"), require),
);
/** The comments that were drawn, one after the other. */
const mockDrawn: string[] = [];
jest.mock("../comment-text", () => ({
  CommentText: ({ comment }: { comment: { id: string } }) => {
    mockDrawn.push(comment.id);
    return null;
  },
}));

const SUBJECT = { type: common.SubjectType.PLAN, id: "5f0c1a52-6a0e-4d8e-9f57-0d9b8a4f1c11" };

it("draws the comment again that is liked, and no other row", async () => {
  const user = { id: "yui", handle: "yui", displayName: "ゆい" };
  const comments = ["c1", "c2", "c3"].map((id) =>
    create(engagement.CommentSchema, {
      id,
      subject: SUBJECT,
      author: { user },
      text: id,
      viewer: {},
    }),
  );
  const service = {
    listComments: async () => ({
      comments,
      page: { nextCursor: "" },
      totalCount: 3n,
      commentsEnabled: true,
    }),
    setReaction: async () => ({}),
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: { id: "me" } } },
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <CommentThread subject={SUBJECT} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  const like = await screen.findByTestId("comment-like-c2");
  mockDrawn.length = 0;
  await act(async () => fireEvent.press(like));
  await waitFor(() => expect(screen.getByTestId("comment-like-c2")).toBeSelected());
  expect([...new Set(mockDrawn)]).toEqual(["c2"]);
});
