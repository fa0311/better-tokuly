import { fireEvent, render, screen, within } from "@testing-library/react-native";
import { router } from "expo-router";
import Me from "../../../../app/(app)/(pages)/(tabs)/me";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("react-i18next", () => ({
  ...jest.requireActual("react-i18next"),
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "ja" } }),
}));
jest.mock("#/features/profile/profile-screen", () => ({
  ProfileScreen: ({ hub }: { hub: React.ReactNode }) => hub,
}));
jest.mock("#/features/session/store", () => ({
  useMe: () => ({ user: { handle: "me" } }),
}));
jest.mock("#/seams/badges", () => ({ useBadges: () => ({ friends: 2, notifications: 4 }) }));

test("じぶん's hub: the sections and entries of the shared navigation, the bell and search", async () => {
  await render(<Me />);

  for (const section of ["connect", "fun", "create", "account"])
    expect(screen.getByText(`common:hub.sections.${section}`)).toBeOnTheScreen();
  const friends = screen.getByTestId("me-friends");
  expect(within(friends).getByText("common:nav.friends")).toBeOnTheScreen();
  expect(within(friends).getByText("2")).toBeOnTheScreen();

  await fireEvent.press(friends);
  expect(router.push).toHaveBeenLastCalledWith("/friends");
  await fireEvent.press(screen.getByTestId("me-community"));
  expect(router.push).toHaveBeenLastCalledWith("/communities");
  await fireEvent.press(screen.getByTestId("me-create"));
  expect(router.push).toHaveBeenLastCalledWith("/studio");

  expect(within(screen.getByTestId("notifications-bell")).getByText("4")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("notifications-bell"));
  expect(router.push).toHaveBeenLastCalledWith("/notifications");
  await fireEvent.press(screen.getByTestId("me-search"));
  expect(router.push).toHaveBeenLastCalledWith("/search");
});
