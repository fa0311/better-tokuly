import { fireEvent, screen } from "expo-router/testing-library";
import { useState } from "react";
import { Text } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { LeaveQuestion, useLeaveGuard } from "#/components/leave-guard";
import { follow, page, renderApp } from "#/testing/app-layouts";

jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => undefined,
}));

/** The two ways a form asks: `confirm()`, and a sheet of its own with more than two answers. */
function Confirms() {
  useLeaveGuard(true, (leave) => {
    void confirm({ title: "leave?", confirmLabel: "yes", cancelLabel: "no", onConfirm: leave });
  });
  return <Text>the form</Text>;
}
function Chooses() {
  const [leaving, setLeaving] = useState<{ leave(): void }>();
  useLeaveGuard(true, (leave) => setLeaving({ leave }));
  return (
    <>
      <Text>the form</Text>
      <LeaveQuestion asked={leaving !== undefined}>
        <ActionSheet
          visible={leaving !== undefined}
          title="leave?"
          actions={[
            { key: "leave", label: "yes", onPress: () => leaving?.leave() },
            { key: "keep", label: "no", onPress: () => {} },
          ]}
          onClose={() => setLeaving(undefined)}
        />
      </LeaveQuestion>
    </>
  );
}

describe.each([
  ["confirm()", "tokuly://shorts/new", { "(app)/shorts/new": Confirms }],
  ["a sheet of its own", "tokuly://notes/compose", { "(app)/notes/compose": Chooses }],
])("a form that asks with %s before unsaved work is lost", (_, link, form) => {
  // What lies in a screen under another one is not found by `getByText`: the question has to be seen.
  it("asks over the form, and over a page that a link opened on it", async () => {
    const { getPathname } = await renderApp({
      ...form,
      "(app)/(pages)/notes/[id]": page("a note"),
    });
    await follow(link);
    await follow("tokuly://map");
    await fireEvent.press(screen.getByText("no"));
    expect(screen.queryByText("leave?")).toBeNull();
    expect(screen.getByText("the form")).toBeOnTheScreen();

    await follow("tokuly://notes/n1");
    expect(screen.queryByText("the form")).toBeNull();
    await follow("tokuly://map");
    expect(screen.getByText("leave?")).toBeOnTheScreen();
    expect(getPathname()).toBe("/notes/n1");
    await fireEvent.press(screen.getByText("yes"));
    expect(screen.queryByText("leave?")).toBeNull();
    expect(getPathname()).toBe("/map");
  });
});
