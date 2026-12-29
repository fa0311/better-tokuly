import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { create, notify, realtime } from "@tokuly/api";
import { SAID_BY, saysItself } from "@tokuly/core/notifications/said-here";
import type { ReactElement } from "react";
import { AppState } from "react-native";
import { toast } from "#/components/toast";
import { openHref } from "#/features/navigation/tabs-under";
import { requestAnswered } from "#/lib/announced";
import { testQueryClient } from "#/testing/query";
import { markRead } from "../data";
import { useNotificationsSync } from "../sync";

const mockFrames = new Set<(frame: realtime.ServerFrame) => void>();
const mockPlace = { path: "/map" };
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    connectionStatus: "connected",
    start: () => {},
    onFrame: (listen: (frame: realtime.ServerFrame) => void) => {
      mockFrames.add(listen);
      return () => mockFrames.delete(listen);
    },
  }),
}));
jest.mock("expo-router", () => ({ usePathname: () => mockPlace.path }));
jest.mock("#/features/navigation/tabs-under", () => ({ openHref: jest.fn() }));
jest.mock("#/platform/notifications", () => ({
  dismissEnded: jest.fn(async () => {}),
  forgetOpeningTap: jest.fn(),
  onPushTap: () => () => {},
  prepareChannels: jest.fn(async () => {}),
  setIconBadge: jest.fn(async () => {}),
  showWhileOpen: jest.fn(),
}));
jest.mock("../push", () => ({ usePushRegistration: () => {} }));
jest.mock("../data", () => ({
  markRead: jest.fn(async () => 1),
  useUnread: () => ({ total: 0, byCategory: {} }),
}));

const Signed = () => {
  useNotificationsSync();
  return null;
};
const open = (path = "/map") => {
  mockPlace.path = path;
  return render(
    <QueryClientProvider client={testQueryClient()}>
      <Signed />
    </QueryClientProvider>,
  );
};
const heard = (value: notify.NotifyEvent) =>
  act(() => {
    const frame = create(realtime.ServerFrameSchema);
    for (const listen of mockFrames) listen({ ...frame, body: { case: "notify", value } } as never);
  });
const comes = (kind: string, more: { silent?: boolean; urgent?: boolean } = {}) =>
  heard(
    create(notify.NotifyEventSchema, {
      event: {
        case: "received",
        value: {
          silent: more.silent ?? false,
          notification: {
            id: "n1",
            kind,
            title: "Aoi replied",
            body: "See you there",
            path: "/map",
            collapseKey: "social.friend_request:aoi",
            urgent: more.urgent ?? false,
          },
        },
      },
    }),
  );

const custom = jest.fn();
const dismiss = jest.fn();
beforeEach(() => {
  AppState.currentState = "active";
  mockFrames.clear();
  custom.mockClear();
  dismiss.mockClear();
  Object.assign(toast, { custom, dismiss });
});

it("says what comes while the app is in front, and opens it", async () => {
  await open();
  await comes("social.friend_request");
  expect(custom.mock.calls[0][1]).toMatchObject({ id: "notify:n1", duration: 6000 });
  await render(
    <QueryClientProvider client={testQueryClient()}>
      {custom.mock.calls[0][0] as ReactElement}
    </QueryClientProvider>,
  );
  expect(screen.getByText("Aoi replied")).toBeOnTheScreen();
  expect(screen.getByText("See you there")).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId("announcement"));
  expect(dismiss).toHaveBeenCalledWith("notify:n1");
  expect(markRead).toHaveBeenCalledWith(expect.anything(), { ids: ["n1"] });
  expect(openHref).toHaveBeenCalledTimes(1);
});

it("leaves an urgent one up longer", async () => {
  await open();
  await comes("geo.sos", { urgent: true });
  expect(custom.mock.calls[0][1]).toMatchObject({ duration: 20_000 });
});

it("says nothing on the inbox, behind another app, of what is silent and of what its area says", async () => {
  await open("/notifications");
  await comes("note.reply");
  mockFrames.clear();
  await open();
  await comes("note.reply", { silent: true });
  const listening = Object.values(SAID_BY).map(saysItself);
  for (const kind of Object.values(SAID_BY).flat()) await comes(kind);
  for (const off of listening) off();
  AppState.currentState = "background";
  await comes("note.reply");
  expect(custom).not.toHaveBeenCalled();
});

it("goes when the entry is read elsewhere, and when the request it tells of is answered", async () => {
  await open();
  await comes("social.friend_request");
  await heard(
    create(notify.NotifyEventSchema, {
      event: { case: "read", value: { notificationIds: ["n1"] } },
    }),
  );
  expect(dismiss.mock.calls).toEqual([["notify:n1"]]);
  requestAnswered("friend", "aoi");
  expect(dismiss).toHaveBeenCalledTimes(2);
});
