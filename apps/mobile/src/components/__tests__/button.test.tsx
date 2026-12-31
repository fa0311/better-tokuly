import { render, screen, within } from "@testing-library/react-native";
import { View } from "react-native";
import { Button } from "#/components/button";
import { keptWhole } from "#/lib/phrases";

jest.unmock("#/lib/phrases");

const LABEL = "マップで見る";

it("breaks wrapped words between phrases, and is read as written", async () => {
  await render(<Button wrap>{LABEL}</Button>);
  expect(screen.getByRole("button", { name: LABEL })).toBeTruthy();
  expect(screen.getByText(keptWhole(LABEL))).toBeTruthy();
});

it("has its icon with its words where they may take a second line, beside them where not", async () => {
  const icon = <View testID="icon" />;
  const { rerender } = await render(
    <Button wrap icon={icon}>
      {LABEL}
    </Button>,
  );
  expect(within(screen.getByText(keptWhole(LABEL))).getByTestId("icon")).toBeTruthy();
  await rerender(<Button icon={icon}>{LABEL}</Button>);
  expect(within(screen.getByText(LABEL)).queryByTestId("icon")).toBeNull();
  expect(screen.getByTestId("icon")).toBeTruthy();
});
