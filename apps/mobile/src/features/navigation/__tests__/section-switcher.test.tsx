import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { sectionOfPage } from "../destinations";
import { SectionFrame, SectionSwitcher } from "../section-switcher";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), navigate: jest.fn() },
}));
jest.mock("#/features/session/store", () => ({ useMe: () => ({ roles: [] }) }));

beforeEach(() => jest.clearAllMocks());

test("a pushed sub-page gets its section's switcher, other screens do not", async () => {
  expect(sectionOfPage("/footprints")).toBe("map");
  expect(sectionOfPage("/notes/lists")).toBe("notes");
  expect(sectionOfPage("/moments")).toBe("notes");
  expect(sectionOfPage("/notes/n1")).toBeUndefined();

  await render(<SectionFrame route="places/index">{null}</SectionFrame>);
  expect(screen.getByTestId("section-switcher-map")).toBeOnTheScreen();
  expect(screen.getByTestId("section-places").props.accessibilityState).toMatchObject({
    selected: true,
  });
});

test("moving between sub-pages replaces the page; a tab is gone back to", async () => {
  await render(<SectionSwitcher parent="notes" path="/notes/lists" />);
  await fireEvent.press(screen.getByTestId("section-drafts"));
  expect(router.replace).toHaveBeenLastCalledWith("/notes/drafts");
  await fireEvent.press(screen.getByTestId("section-timeline"));
  expect(router.navigate).toHaveBeenLastCalledWith("/notes");
  await fireEvent.press(screen.getByTestId("section-antennas"));
  expect(router.replace).toHaveBeenLastCalledWith("/notes/antennas");
  // The camera of a moment covers the tabs: it opens over the pages instead of in their place.
  await fireEvent.press(screen.getByTestId("section-moments"));
  expect(router.replace).toHaveBeenCalledTimes(2);
  expect(router.push).toHaveBeenLastCalledWith("/moments");
});
