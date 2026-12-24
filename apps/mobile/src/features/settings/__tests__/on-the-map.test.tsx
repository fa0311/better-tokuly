import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { geo } from "@tokuly/api";
import type { ReactNode } from "react";
import { api } from "#/lib/api";
import "#/lib/i18n";
import { testQueryClient } from "#/testing/query";
import { OnTheMapSwitch, useOnTheMap } from "../on-the-map";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("../data", () => ({
  useSettings: () => ({ isPending: false, data: { privacy: { sharePostsOnMap: true } } }),
}));

let sent: boolean | undefined;

function Composer() {
  const place = useOnTheMap();
  sent = place.onMap;
  return <OnTheMapSwitch place={place} />;
}

const show = async (getMyLocation: () => Promise<{ postedPlace: geo.PostedPlace }>) => {
  jest.mocked(api).mockReturnValue({ service: () => ({ getMyLocation }) } as never);
  const queryClient = testQueryClient();
  await render(<Composer />, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
};

test("says why a post would not be on the map, and does not send it as if it were", async () => {
  await show(async () => ({ postedPlace: geo.PostedPlace.NO_POSITION }));
  expect(await screen.findByText("いまの場所がとどいてないよ")).toBeOnTheScreen();
  expect(screen.getByRole("switch")).toBeDisabled();
  expect(sent).toBe(false);
});

test("is the author's to choose while the server has their place", async () => {
  await show(async () => ({ postedPlace: geo.PostedPlace.READY }));
  expect(await screen.findByText("正確な位置が見えるともだちにだけ")).toBeOnTheScreen();
  expect(sent).toBe(true);
  await fireEvent(screen.getByRole("switch"), "valueChange", false);
  expect(sent).toBe(false);
});

test("stays the author's to choose without an answer: the server decides as they post", async () => {
  await show(() => Promise.reject(new Error("offline")));
  expect(await screen.findByText("正確な位置が見えるともだちにだけ")).toBeOnTheScreen();
  expect(sent).toBe(true);
});
