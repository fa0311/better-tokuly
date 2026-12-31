import { render, screen } from "@testing-library/react-native";
import { Button } from "#/components/button";
import { keptWhole } from "#/lib/phrases";

jest.unmock("#/lib/phrases");

const LABEL = "マップで見る";

it("breaks wrapped words between phrases, and is read as written", async () => {
  await render(<Button wrap>{LABEL}</Button>);
  expect(screen.getByRole("button", { name: LABEL })).toBeTruthy();
  expect(screen.getByText(keptWhole(LABEL))).toBeTruthy();
});
