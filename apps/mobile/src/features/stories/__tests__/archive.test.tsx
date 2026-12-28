import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, fromDate, type MessageInitShape, notes } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { StoryArchiveScreen } from "../archive-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  Stack: { Screen: () => null },
}));

const today = new Date();
const pad = (value: number) => String(value).padStart(2, "0");
/** A day of this month, as the API writes it. */
const day = (number: number) =>
  `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(number)}`;

const story = (id: string, fields: MessageInitShape<typeof notes.StorySchema> = {}) =>
  create(notes.StorySchema, {
    id,
    title: `記憶${id}`,
    expired: true,
    viewCount: 3,
    createdAt: fromDate(new Date(today.getFullYear(), today.getMonth(), 1, 12)),
    items: [
      {
        content: { case: "media" as const, value: { image: { url: `https://media/${id}.webp` } } },
      },
    ],
    ...fields,
  });

/** The archive of someone with `stories`; what the story service was asked. */
function serve(stories: notes.Story[], fail?: Error) {
  const asked: string[] = [];
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getStoryCalendar: async (request: { year: number; month: number }) => {
        asked.push(`calendar ${request.year}-${request.month}`);
        return {
          days: stories.length ? [{ date: day(1), storyCount: stories.length }] : [],
        };
      },
      listArchivedStories: async (request: { date: string }) => {
        asked.push(`archive ${request.date}`);
        if (fail) throw fail;
        return { stories, page: { nextCursor: "" } };
      },
    }),
  } as never);
  return asked;
}

async function show() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <StoryArchiveScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

afterEach(() => jest.clearAllMocks());

describe("the stories archive", () => {
  it("shows the kept stories with their marks, and opens one in the viewer", async () => {
    serve([story("a", { expired: false }), story("b", { highlighted: true })]);
    await show();
    expect(await screen.findByText("記憶a")).toBeOnTheScreen();
    expect(screen.getByText("ぜんぶの記憶")).toBeOnTheScreen();
    expect(screen.getByText("公開中")).toBeOnTheScreen();
    expect(screen.getByText("ハイライト")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("archived-story-b"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/stories/archive/[storyId]",
      params: { storyId: "b", date: "" },
    });
  });

  it("narrows to the day picked on the calendar, and back to all", async () => {
    const asked = serve([story("a"), story("b")]);
    await show();
    await fireEvent.press(await screen.findByTestId(`story-calendar-${day(1)}`));
    await waitFor(() => expect(asked).toContain(`archive ${day(1)}`));
    await fireEvent.press(screen.getByTestId("story-archive-all"));
    expect(screen.getByText("ぜんぶの記憶")).toBeOnTheScreen();
  });

  it("offers the first story to someone who kept none", async () => {
    serve([]);
    await show();
    expect(await screen.findByText("記憶はまだないよ")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("fill-story"));
    expect(router.push).toHaveBeenCalledWith("/stories/new");
  });

  it("says a read that failed, with another try", async () => {
    serve([], new Error("offline"));
    await show();
    expect(await screen.findByRole("alert")).toBeOnTheScreen();
    expect(screen.queryByText("記憶はまだないよ")).toBeNull();
  });
});
