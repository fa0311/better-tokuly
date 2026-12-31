import { fireEvent, render, screen } from "@testing-library/react-native";
import { RelationButton } from "../relation-button";

const CONTROLS = [{ key: "leave", label: "フォローをやめる", onPress: () => {} }];

it("stays the same button when the tie is made, so a screen reader keeps its place", async () => {
  const follow = jest.fn();
  await render(<RelationButton kind="follow" state="none" onPress={follow} testID="tie" />);
  const before = screen.getByTestId("tie");
  await fireEvent.press(before);
  expect(follow).toHaveBeenCalledTimes(1);
  await screen.rerender(
    <RelationButton kind="follow" state="active" actions={CONTROLS} testID="tie" />,
  );
  expect(screen.getByTestId("tie")).toBe(before);
  await fireEvent.press(screen.getByTestId("tie"));
  expect(await screen.findByText("フォローをやめる")).toBeOnTheScreen();
  await screen.rerender(<RelationButton kind="follow" state="none" testID="tie" />);
  expect(screen.getByTestId("tie")).toBe(before);
});
