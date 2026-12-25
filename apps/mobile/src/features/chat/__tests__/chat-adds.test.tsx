import { renderHook } from "@testing-library/react-native";
import { chat, create, social } from "@tokuly/api";
import { router } from "expo-router";
import { useFriendsById } from "#/features/map/data";
import { person } from "#/testing/person";
import { useChatAdds } from "../chat-adds";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/features/settings/preferences", () => ({ useFormatDistance: () => String }));
jest.mock("#/features/map/data", () => ({ useFriendsById: jest.fn(() => ({})) }));

const conversation = (kind: chat.ConversationKind) =>
  create(chat.ConversationSchema, {
    id: "c1",
    kind,
    members: [person({ id: "me" }), person({ id: "aoi", handle: "aoi" })],
  });
const adds = async (kind: chat.ConversationKind, open = true) =>
  (await renderHook(() => useChatAdds(conversation(kind), "me", open))).result.current;

it("makes a plan with a friend, and with nobody the plan could not invite", async () => {
  expect(await adds(chat.ConversationKind.DIRECT)).toEqual([]);
  jest.mocked(useFriendsById).mockReturnValue({
    aoi: create(social.FriendSchema, { user: { id: "aoi", handle: "aoi" } }),
  });
  const [plan, ...rest] = await adds(chat.ConversationKind.DIRECT);
  expect(rest).toEqual([]);
  plan?.onPress?.();
  expect(router.push).toHaveBeenLastCalledWith("/plans/new?invite=aoi&handle=aoi");
});

it("makes a plan of a group, once the group is one's own to write in", async () => {
  expect(await adds(chat.ConversationKind.GROUP)).toHaveLength(1);
  expect(await adds(chat.ConversationKind.GROUP, false)).toEqual([]);
});
