import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react-native";
import { common, create, notes } from "@tokuly/api";
import { holdNamed } from "@tokuly/core/identity/held";
import { memo } from "react";
import { Text } from "react-native";
import { UserName, useNameOf } from "../identity";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const user = (id: string, version: bigint, displayName: string) =>
  create(common.UserSummarySchema, { id, handle: id, displayName, version });

it("draws the newest name wherever somebody is named, and only those parts again", async () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { gcTime: Number.POSITIVE_INFINITY } },
  });
  const drawn: string[] = [];
  const Label = memo(function Label({ user }: { user: common.UserSummary }) {
    const nameOf = useNameOf();
    drawn.push(user.id);
    return <Text accessibilityLabel={`of ${nameOf({ user })}`}>·</Text>;
  });
  const shown = [user("a", 1n, "old"), user("b", 1n, "other")];
  await render(
    <QueryClientProvider client={queryClient}>
      {shown.map((each) => [
        <UserName key={each.id} user={each} link={false} />,
        <Label key={`${each.id}-label`} user={each} />,
      ])}
    </QueryClientProvider>,
  );
  drawn.length = 0;
  await act(async () =>
    holdNamed(
      queryClient,
      notes.GetHomeTimelineResponseSchema,
      create(notes.GetHomeTimelineResponseSchema, {
        entries: [{ note: { author: user("a", 2n, "new") } }],
      }),
    ),
  );
  expect(screen.getByText("new")).toBeOnTheScreen();
  expect(screen.queryByText("old")).toBeNull();
  expect(screen.getByLabelText("of new")).toBeOnTheScreen();
  expect(screen.getByLabelText("of other")).toBeOnTheScreen();
  expect(new Set(drawn)).toEqual(new Set(["a"]));
  queryClient.clear();
});
