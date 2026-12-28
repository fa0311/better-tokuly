import { fireEvent, render, screen } from "@testing-library/react-native";
import { common, create } from "@tokuly/api";
import { Text } from "react-native";
import "#/lib/i18n";
import { type RankedPerson, RankingList } from "../ranking";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const read = { data: {}, isPending: false, error: null, refetch: jest.fn() };
const person = (rank: number, me = false): RankedPerson => ({
  rank,
  me,
  user: create(common.UserSummarySchema, {
    id: `u${rank}`,
    handle: `h${rank}`,
    displayName: `ひと${rank}`,
  }),
  value: String(1000 - rank),
  unit: "XP",
});
const many = Array.from({ length: 14 }, (_, index) => person(index + 1, index === 12));

const list = (props: Partial<Parameters<typeof RankingList>[0]>) => (
  <RankingList
    label="XP"
    read={read as never}
    namespace="quest"
    empty={<Text>だれもいない</Text>}
    invite="ともだちをふやそう"
    {...props}
  />
);

describe("the ranking list", () => {
  it("shows the first ten and one's own place, and everybody at a press", async () => {
    await render(list({ entries: many }));
    expect(screen.getByTestId("ranking-h10")).toBeTruthy();
    expect(screen.queryByTestId("ranking-h11")).toBeNull();
    expect(screen.getByText("⋯")).toBeTruthy();
    expect(screen.getByTestId("ranking-me")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("ranking-all"));
    expect(screen.getByTestId("ranking-h14")).toBeTruthy();
    expect(screen.queryByText("⋯")).toBeNull();
    expect(screen.queryByTestId("ranking-all")).toBeNull();
  });

  it("keeps the people without their numbers while another ranking is on its way", async () => {
    await render(list({ entries: many.slice(0, 2), waiting: true }));
    expect(screen.getByText("ひと1")).toBeTruthy();
    expect(screen.queryByText("🥇")).toBeNull();
    expect(screen.queryByText(/999/)).toBeNull();
  });

  it("invites friends only when nobody else is in it", async () => {
    const view = await render(list({ entries: [person(1, true)] }));
    expect(screen.getByText("ともだちをふやそう")).toBeTruthy();
    await view.rerender(list({ entries: [person(1, true), person(2)] }));
    expect(screen.queryByText("ともだちをふやそう")).toBeNull();
    await view.rerender(list({ entries: [], invite: undefined }));
    expect(screen.getByText("だれもいない")).toBeTruthy();
  });
});
