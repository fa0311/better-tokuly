import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { create, groupInvites, roomInvites } from "@tokuly/api";
import { router } from "expo-router";
import { act, fireEvent, screen } from "expo-router/testing-library";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { confirm } from "#/components/confirm";
import { useLeaveGuard } from "#/components/leave-guard";
import { GroupInviteScreen } from "#/features/chat/join-screen";
import { RoomInviteScreen } from "#/features/invites/room-screen";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { follow, page, renderApp } from "#/testing/app-layouts";
import { testQueryClient } from "#/testing/query";
import { SectionSwitcher } from "../section-switcher";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => undefined,
}));

const { RoomKind } = roomInvites;
const space = { kind: RoomKind.SPACE, id: "s1" };
/** Whether the person is in the space: they are once they stand in it, not at the press. */
let inside = true;
let client: QueryClient;
const asked = (children: ReactNode) => () => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);
beforeEach(() => {
  inside = true;
  client = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  useSessionStore.setState({ state: { status: "signedIn" } as never });
  jest.mocked(api).mockReturnValue({
    service: () => ({
      previewGroupInvite: async () =>
        create(groupInvites.PreviewGroupInviteResponseSchema, {
          name: "放課後",
          memberCount: 6,
          standing: groupInvites.GroupInviteStanding.MEMBER,
          conversationId: "c1",
        }),
      previewRoomInvite: async () =>
        create(roomInvites.PreviewRoomInviteResponseSchema, {
          kind: RoomKind.SPACE,
          title: "放課後",
          room: inside ? space : undefined,
        }),
      joinRoomByInvite: async () =>
        create(roomInvites.JoinRoomByInviteResponseSchema, { room: space }),
    }),
  } as never);
});

/** A form with unsaved words. */
function Form() {
  useLeaveGuard(true, (leave) => {
    void confirm({ title: "leave?", confirmLabel: "yes", cancelLabel: "no", onConfirm: leave });
  });
  return <Text>the form</Text>;
}

/**
 * A screen that covers the tab bar lies in another stack than the pages. Put in the place of a page it
 * takes the place of them all, the tabs included: the next link to a tab then stacks a second set of
 * them over whatever is open, and a form under it is never asked about.
 */
it.each([
  ["a talk, from its invitation", "tokuly://chat/join/abc", "invitation-open", "/chat/c1"],
  ["a space, from its invitation", "tokuly://room-invite/abc", "invitation-open", "/spaces/s1"],
  ["the camera, from a section's page", "tokuly://notes/lists", "section-moments", "/moments"],
])("keeps the tabs under %s", async (_, link, button, there) => {
  const { getPathname } = await renderApp({
    "(app)/(pages)/chat/join/[code]": asked(<GroupInviteScreen code="abc" />),
    "(app)/(pages)/room-invite/[code]": asked(<RoomInviteScreen code="abc" />),
    "(app)/(pages)/notes/lists/index": () => <SectionSwitcher parent="notes" path="/notes/lists" />,
    "(app)/chat/[id]/index": page("a talk"),
    "(app)/spaces/[id]": page("a space"),
    "(app)/moments/index": page("the camera"),
    "(app)/notes/compose": Form,
  });
  await follow(link);
  const from = getPathname();
  await fireEvent.press((await screen.findAllByTestId(button))[0] as never);
  expect(getPathname()).toBe(there);
  await act(async () => router.back());
  expect(getPathname()).toBe(from);

  await fireEvent.press(screen.getAllByTestId(button)[0] as never);
  await follow("tokuly://notes/compose");
  await follow("tokuly://map");
  expect(screen.getByText("leave?")).toBeOnTheScreen();
  await fireEvent.press(screen.getByText("yes"));
  expect(getPathname()).toBe("/map");
  expect(router.canGoBack()).toBe(false);
});

it("says at the invitation to a space whether they are in it, each time they are back", async () => {
  inside = false;
  await renderApp({
    "(app)/(pages)/room-invite/[code]": asked(<RoomInviteScreen code="abc" />),
    "(app)/spaces/[id]": page("a space"),
  });
  await follow("tokuly://room-invite/abc");
  await fireEvent.press(await screen.findByTestId("invitation-join"));
  await screen.findByText("a space");
  inside = true;
  await act(async () => router.back());
  await fireEvent.press(await screen.findByTestId("invitation-open"));
  inside = false;
  await act(async () => router.back());
  expect(await screen.findByTestId("invitation-join")).toBeOnTheScreen();
});
