import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { geo } from "@tokuly/api";
import type { ReactNode } from "react";
import { reportFreshFix } from "#/features/map/fresh-fix";
import { api } from "#/lib/api";
import "#/lib/i18n";
import { testQueryClient } from "#/testing/query";
import { OnTheMapSwitch, useOnTheMap } from "../on-the-map";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/map/fresh-fix", () => ({ reportFreshFix: jest.fn(async () => null) }));
jest.mock("../data", () => ({
  useSettings: () => ({ isPending: false, data: { privacy: { sharePostsOnMap: true } } }),
}));

let sent: boolean | undefined;

function Composer({ liveId, idle }: { liveId?: string; idle?: boolean }) {
  const place = useOnTheMap(liveId);
  sent = place.onMap;
  return <OnTheMapSwitch place={place} idle={idle} />;
}

const show = async (
  getMyLocation: () => Promise<{ postedPlace: geo.PostedPlace }>,
  made: { liveId?: string; idle?: boolean } = {},
) => {
  const batchGetEngagement = async () => ({ engagements: [{ whereId: "w1" }] });
  jest
    .mocked(api)
    .mockReturnValue({ service: () => ({ getMyLocation, batchGetEngagement }) } as never);
  const queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(<Composer {...made} />, {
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
  await waitFor(() => expect(sent).toBe(true));
  expect(screen.getByText("これが見えるともだちに、いまの場所も見えるよ")).toBeOnTheScreen();
  await fireEvent(screen.getByRole("switch"), "valueChange", false);
  expect(sent).toBe(false);
});

test("starts off while they hide from everybody, and is theirs to turn on", async () => {
  await show(async () => ({ postedPlace: geo.PostedPlace.STARTS_OFF }));
  expect(await screen.findByText("ゴーストモード中だから、オフにしてあるよ")).toBeOnTheScreen();
  expect(sent).toBe(false);
  await fireEvent(screen.getByRole("switch"), "valueChange", true);
  expect(sent).toBe(true);
  expect(screen.getByText("これが見えるともだちに、いまの場所も見えるよ")).toBeOnTheScreen();
});

test("stays the author's to choose without an answer: the server decides as they post", async () => {
  await show(() => Promise.reject(new Error("offline")));
  await waitFor(() => expect(sent).toBe(true));
  expect(screen.getByText("これが見えるともだちに、いまの場所も見えるよ")).toBeOnTheScreen();
});

test("looks for where the author is as it opens, and is theirs to choose once the server has it", async () => {
  let arrive = () => {};
  jest.mocked(reportFreshFix).mockReturnValueOnce(
    new Promise((resolve) => {
      arrive = () => resolve(null);
    }),
  );
  let postedPlace = geo.PostedPlace.NO_POSITION;
  await show(async () => ({ postedPlace }));
  expect(await screen.findByText("いまの場所をさがしてるよ…")).toBeOnTheScreen();
  expect(sent).toBe(false);
  postedPlace = geo.PostedPlace.READY;
  arrive();
  await waitFor(() => expect(sent).toBe(true));
});

test("says that what is made from a live goes where the live was, wherever they are now", async () => {
  await show(async () => ({ postedPlace: geo.PostedPlace.NO_POSITION }), {
    liveId: "s1",
    idle: true,
  });
  expect(await screen.findByText("これが見えるともだちに、配信の場所も見えるよ")).toBeOnTheScreen();
  expect(screen.getByRole("switch")).toBeEnabled();
  expect(sent).toBe(true);
});
