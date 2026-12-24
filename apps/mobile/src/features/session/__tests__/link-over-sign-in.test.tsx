import { waitFor } from "@testing-library/react-native";
import { Slot } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { Text } from "react-native";
import AppLayout from "../../../../app/(app)/_layout";
import { usePendingLink } from "../routing";
import { useSessionStore } from "../store";

// Signed out, the layout shows none of these: only where it sends the person matters here.
jest.mock("#/features/navigation/page-stack", () => ({ PageStack: () => null }));
jest.mock("#/seams/background", () => ({ BackgroundFeatures: () => null }));
jest.mock("#/features/settings/first-run", () => ({ FirstRunGate: () => null }));
jest.mock("#/seams/badges", () => ({ BadgeSourceRunner: () => null }));

it("keeps the whole link someone signed out opened, its query included, for after sign-in", async () => {
  useSessionStore.setState({ state: { status: "signedOut" } } as never);
  const start = () => <Text>start</Text>;
  await renderRouter(
    {
      _layout: () => <Slot />,
      "(app)/_layout": AppLayout,
      "(app)/settings/connections/callback": () => <Text>callback</Text>,
      "(auth)/welcome": start,
      "(auth)/server": start,
    },
    { initialUrl: "/settings/connections/callback?code=abc%2B1&state=s1" },
  );
  await waitFor(() => expect(screen.getByText("start")).toBeOnTheScreen());
  expect(usePendingLink.getState().link).toBe(
    "/settings/connections/callback?code=abc%2B1&state=s1",
  );
});
