import { render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { HeldBack, HeldScope, useHeld } from "../held";

function Part({ isLoading }: { isLoading: boolean }) {
  useHeld({ isLoading });
  return <Text>{isLoading ? "late" : "there"}</Text>;
}
const page = (...loading: boolean[]) => (
  <HeldScope>
    <Text>top</Text>
    <HeldBack placeholder={<Text>placeholder</Text>}>
      {loading.map((isLoading, index) => (
        <Part key={String(index)} isLoading={isLoading} />
      ))}
      <Text>under</Text>
    </HeldBack>
  </HeldScope>
);

it("shows everything at once with nothing to wait for", async () => {
  await render(page(false));
  expect(screen.getByText("under")).toBeVisible();
  expect(screen.queryByText("placeholder")).toBeNull();
});

it("shows what is above at once, and what is under once every size is known", async () => {
  await render(page(true, true));
  expect(screen.getByText("top")).toBeVisible();
  expect(screen.getByText("placeholder")).toBeVisible();
  expect(screen.getByText("under", { includeHiddenElements: true })).not.toBeVisible();
  await screen.rerender(page(false, true));
  expect(screen.getByText("under", { includeHiddenElements: true })).not.toBeVisible();
  await screen.rerender(page(false, false));
  expect(screen.getByText("under")).toBeVisible();
  expect(screen.queryByText("placeholder")).toBeNull();
});
