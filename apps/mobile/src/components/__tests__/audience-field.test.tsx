import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { common, create, social } from "@tokuly/api";
import { PUBLISHED_FOR } from "@tokuly/core/audience";
import { useState } from "react";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { AudienceField } from "../audience-field";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));

const club = create(social.CircleSchema, {
  id: "c1",
  kind: social.CircleKind.CUSTOM,
  name: "部活",
  emoji: "⚽",
});

const listCircles = jest.fn();
const chosen = jest.fn();

function Field({ list = "" }: { list?: string }) {
  const [value, setValue] = useState(common.Visibility.FRIENDS);
  const [circleId, setCircleId] = useState(list);
  chosen(value, circleId);
  return (
    <AudienceField
      testID="who"
      open
      offer={PUBLISHED_FOR}
      value={value}
      onChange={setValue}
      circle={{ id: circleId, onChange: setCircleId }}
    />
  );
}

const draw = (list?: string) =>
  render(
    <QueryClientProvider
      client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Field list={list} />
    </QueryClientProvider>,
  );

beforeEach(() => {
  listCircles.mockReset().mockResolvedValue({ circles: [club] });
  chosen.mockReset();
  jest.mocked(api).mockReturnValue({ service: () => ({ listCircles }) } as never);
});

it("asks from the widest to the narrowest, and gives the place's own value", async () => {
  await draw();
  expect(screen.getAllByRole("radio").map((row) => row.props.testID)).toEqual([
    "who-public",
    "who-noFeed",
    "who-unlisted",
    "who-followers",
    "who-friends",
    "who-closeFriends",
    "who-circle",
    "who-private",
  ]);
  await fireEvent.press(screen.getByTestId("who-closeFriends"));
  expect(chosen).toHaveBeenLastCalledWith(common.Visibility.CLOSE_FRIENDS, "");
});

it("takes the first list when none was chosen yet", async () => {
  await draw();
  await fireEvent.press(screen.getByTestId("who-circle"));
  expect(await screen.findByText("⚽ 部活")).toBeOnTheScreen();
  expect(chosen).toHaveBeenLastCalledWith(common.Visibility.CIRCLE, "c1");
});

it("never swaps a list that is gone for another", async () => {
  await draw("gone");
  await fireEvent.press(screen.getByTestId("who-circle"));
  expect(await screen.findByText(/シェア先はもうないよ/)).toBeOnTheScreen();
  expect(chosen).toHaveBeenLastCalledWith(common.Visibility.CIRCLE, "gone");
});

it("offers another try when the lists could not be read", async () => {
  listCircles.mockRejectedValueOnce(new Error("away"));
  await draw();
  await fireEvent.press(screen.getByTestId("who-circle"));
  await fireEvent.press(await screen.findByTestId("who-list-failed-retry"));
  expect(await screen.findByText("⚽ 部活")).toBeOnTheScreen();
});
