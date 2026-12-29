import { render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { FillsDown, HeldBack, HeldScope, useHeld } from "../held";

function Part({ isLoading }: { isLoading: boolean }) {
  useHeld({ isLoading });
  return <Text>{isLoading ? "late" : "there"}</Text>;
}
function Named({ name, isLoading }: { name: string; isLoading: boolean }) {
  useHeld({ isLoading });
  return <Text>{name}</Text>;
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

it("fills from the top down: a part waits for every one over it and for none under it", async () => {
  const column = (...parts: [string, boolean][]) => (
    <FillsDown>
      {parts.map(([name, isLoading]) => (
        <Named key={name} name={name} isLoading={isLoading} />
      ))}
    </FillsDown>
  );
  const seen = (name: string) => screen.getByText(name, { includeHiddenElements: true });
  await render(column(["first", false], ["second", true], ["third", false]));
  expect(seen("first")).toBeVisible();
  expect(seen("second")).toBeVisible();
  expect(seen("third")).not.toBeVisible();
  await screen.rerender(column(["first", false], ["second", false], ["third", true]));
  expect(seen("third")).toBeVisible();
});
