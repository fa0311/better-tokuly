import { act, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { ShowTogether, useHold } from "../show-together";

const DONE = { isFetching: false, isPending: false, failureCount: 0 };
const READING = { isFetching: true, isPending: true, failureCount: 0 };

function Part({ query }: { query: typeof DONE }) {
  useHold(query);
  return <Text>{query.isPending ? "late" : "there"}</Text>;
}
const page = (...queries: (typeof DONE)[]) => (
  <ShowTogether placeholder={<Text>placeholder</Text>}>
    {queries.map((query, index) => (
      <Part key={String(index)} query={query} />
    ))}
  </ShowTogether>
);

beforeEach(() => void jest.useFakeTimers());
afterEach(() => void jest.useRealTimers());

it("shows at once with nothing to wait for", async () => {
  await render(page(DONE));
  expect(screen.getByText("there")).toBeOnTheScreen();
  expect(screen.queryByText("placeholder")).toBeNull();
});

it("waits for every first read, then stays shown", async () => {
  await render(page(READING, READING));
  expect(screen.getByText("placeholder")).toBeOnTheScreen();
  await screen.rerender(page(DONE, READING));
  await act(() => jest.advanceTimersByTime(100));
  expect(screen.getByText("placeholder")).toBeOnTheScreen();
  await screen.rerender(page(DONE, DONE));
  await act(() => jest.advanceTimersByTime(100));
  expect(screen.queryByText("placeholder")).toBeNull();
  await screen.rerender(page(READING, DONE));
  expect(screen.queryByText("placeholder")).toBeNull();
});

it("holds nothing back for a read that failed, or for one that takes too long", async () => {
  await render(page({ ...READING, failureCount: 1 }));
  expect(screen.queryByText("placeholder")).toBeNull();
  await screen.unmount();
  await render(page(READING));
  await act(() => jest.advanceTimersByTime(4_100));
  expect(screen.queryByText("placeholder")).toBeNull();
});
