import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { TrendingTagsScreen } from "../hashtag-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const show = (hashtags: { tag: string; shortCount: bigint; viewCount: bigint }[]) => {
  jest.mocked(api).mockReturnValue({
    service: () => ({ listTrendingHashtags: async () => ({ hashtags }) }),
  } as never);
  return render(
    <QueryClientProvider client={testQueryClient()}>
      <TrendingTagsScreen />
    </QueryClientProvider>,
  );
};

describe("the popular tags", () => {
  it("ranks the tags and opens one's shorts", async () => {
    await show([
      { tag: "ダンス", shortCount: 12n, viewCount: 3400n },
      { tag: "ねこ", shortCount: 5n, viewCount: 90n },
    ]);
    const first = await screen.findByTestId("shorts-tag-ダンス");
    expect(first).toHaveTextContent(/^1#ダンス/);
    await fireEvent.press(screen.getByTestId("shorts-tag-ねこ"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/shorts/tag/[tag]",
      params: { tag: "ねこ" },
    });
  });

  it("says so when there are none yet", async () => {
    await show([]);
    expect(await screen.findByText("まだ人気のタグはないよ")).toBeOnTheScreen();
  });
});
