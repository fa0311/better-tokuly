import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useSessionStore } from "#/features/session/store";
import { discardPost, type Post, retryPost, usePosts } from "../posts";
import { PostsPill } from "../posts-pill";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("../posts", () => ({
  ...jest.requireActual("../posts"),
  retryPost: jest.fn(),
  discardPost: jest.fn(async () => {}),
}));

const post = (id: string, change: Partial<Post>): Post => ({
  id,
  sessionId: "session-me",
  kind: "video",
  media: [],
  status: "uploading",
  progress: 0.37,
  createdAt: 0,
  ...change,
});
const have = (...posts: Post[]) => act(() => usePosts.setState({ posts }));

beforeEach(() => {
  usePosts.setState({ posts: [] });
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "session-me", me: {} },
  } as never);
});

it("lies over the page while a post is on its way, and is gone once it is up", async () => {
  await render(<PostsPill kind="video" />);
  expect(screen.queryByTestId("posts-pill-going")).toBeNull();
  await have(post("a", {}), post("other", { kind: "short" }));
  expect(screen.getByText("アップロード中… 37%")).toBeOnTheScreen();
  expect(screen.getByTestId("posts-pill-going").parent).toHaveStyle({ position: "absolute" });
  await have(post("a", { status: "done" }));
  expect(screen.queryByTestId("posts-pill-going")).toBeNull();
});

it("shows the one that is stuck first, and asks what to do about it", async () => {
  await render(<PostsPill kind="video" />);
  await have(post("a", {}), post("b", { status: "failed", error: "大きすぎるよ" }));
  await fireEvent.press(screen.getByTestId("posts-pill-stuck"));
  await fireEvent.press(await screen.findByTestId("post-retry"));
  expect(retryPost).toHaveBeenCalledWith("b");
  await fireEvent.press(screen.getAllByTestId("post-discard")[1]!);
  expect(discardPost).toHaveBeenCalledWith("b");
});

it("says that a story is being checked before others may see it", async () => {
  await render(<PostsPill kind="story" />);
  await have(post("a", { kind: "story", progress: 1, checking: true }));
  expect(screen.getByText("確認中")).toBeOnTheScreen();
});
