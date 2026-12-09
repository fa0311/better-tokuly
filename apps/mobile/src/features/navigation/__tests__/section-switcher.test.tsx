import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { SectionFrame, SectionSwitcher, sectionOfPage } from "../section-switcher";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), navigate: jest.fn() },
}));
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "ja" } }),
}));
jest.mock("#/features/session/store", () => ({ useMe: () => ({ roles: [] }) }));

beforeEach(() => jest.clearAllMocks());

test("a pushed sub-page gets its section's switcher, other screens do not", async () => {
  expect(sectionOfPage("/footprints")).toBe("map");
  expect(sectionOfPage("/notes/lists")).toBe("notes");
  expect(sectionOfPage("/moments")).toBe("plans");
  expect(sectionOfPage("/notes/n1")).toBeUndefined();

  await render(<SectionFrame route="footprints">{null}</SectionFrame>);
  expect(screen.getByTestId("section-switcher-map")).toBeOnTheScreen();
  expect(screen.getByTestId("section-footprints").props.accessibilityState).toMatchObject({
    selected: true,
  });
});

test("moving between sub-pages replaces the page; a tab is gone back to; the rest opens on the web", async () => {
  await render(<SectionSwitcher parent="notes" path="/notes/lists" />);
  await fireEvent.press(screen.getByTestId("section-drafts"));
  expect(router.replace).toHaveBeenLastCalledWith("/notes/drafts");
  await fireEvent.press(screen.getByTestId("section-timeline"));
  expect(router.navigate).toHaveBeenLastCalledWith("/notes");
  await fireEvent.press(screen.getByTestId("section-bookmarks"));
  expect(router.push).toHaveBeenLastCalledWith(`/web?path=${encodeURIComponent("/bookmarks")}`);
});
