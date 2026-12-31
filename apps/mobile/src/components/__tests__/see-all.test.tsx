import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import "#/lib/i18n";
import { SeeAll } from "../see-all";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

it("leads to all of it, in the one word", async () => {
  await render(<SeeAll testID="all" href="/wallet/history" />);
  expect(screen.getByText("ぜんぶ見る")).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole("link"));
  expect(router.push).toHaveBeenCalledWith("/wallet/history");
});

it("is a button where all of it is on the same page, with words of its own", async () => {
  const onPress = jest.fn();
  const words = "レポート";
  await render(<SeeAll onPress={onPress}>{words}</SeeAll>);
  await fireEvent.press(screen.getByRole("button", { name: words }));
  expect(onPress).toHaveBeenCalled();
});

it("beside a heading is 44 high to the finger, though its line is 20", async () => {
  await render(<SeeAll testID="all" href="/wallet/history" />);
  const { top, bottom } = screen.getByTestId("all").props.hitSlop;
  expect(top + 20 + bottom).toBe(44);
});
