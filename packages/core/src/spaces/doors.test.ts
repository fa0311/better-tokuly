import { QueryClient } from "@tanstack/query-core";
import { Code, ConnectError, create, spaces } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { hangoutDoor, type SpaceDoorway, spaceDoor, venuePath } from "./doors";
import { spacesKeys } from "./keys";

const SPACE = create(spaces.SpaceSchema, { id: "s1", title: "放課後" });

function doorway(service: object, more: Partial<SpaceDoorway> = {}) {
  const queryClient = new QueryClient();
  return {
    queryClient,
    service: { leaveSpace: vi.fn(async () => ({})), ...service } as never,
    onFailed: vi.fn(),
    onNotConnected: vi.fn(),
    ...more,
  };
}

it("a room lets in as what the person is there: a speaker talks, with the microphone still off", async () => {
  const me = { role: spaces.SpaceRole.SPEAKER };
  const door = spaceDoor(SPACE, doorway({ joinSpace: async () => ({ space: SPACE, me }) }));
  expect(await door.enter()).toMatchObject({ mayTalk: true, title: "放課後" });
  expect(door.opensMicrophone()).toBe(false);
});

it("a room that is gone is known as gone, said once, and left on the server", () => {
  const at = doorway({});
  at.queryClient.setQueryData(spacesKeys.space("s1"), SPACE);
  spaceDoor(SPACE, at).failed(new ConnectError("gone", Code.NotFound));
  expect(at.onFailed).toHaveBeenCalledTimes(1);
  expect(at.queryClient.getQueryData(spacesKeys.space("s1"))).toBeNull();
  expect((at.service as { leaveSpace: unknown }).leaveSpace).toHaveBeenCalledWith({
    spaceId: "s1",
  });
});

it("a host whose room is live but not connected stays its host", () => {
  const at = doorway({}, { ready: { credentials: undefined } });
  spaceDoor(SPACE, at).failed(new Error("no connection"));
  expect(at.onNotConnected).toHaveBeenCalled();
  expect((at.service as { leaveSpace: unknown }).leaveSpace).not.toHaveBeenCalled();
});

it("what is answered after the account left is dropped", async () => {
  const door = hangoutDoor({ id: "h1", name: "いつメン", emoji: "" }, {
    ...doorway({ joinGroupRoom: async () => ({}) }),
    stands: () => false,
  } as never);
  expect(await door.enter()).toBeNull();
});

it("a room has its page, and a voice room of a group is on the page of its group", () => {
  expect(venuePath({ kind: "space", id: "s1" })).toBe("/spaces/s1");
  expect(venuePath({ kind: "hangout", id: "h1" })).toBe("/chat/h1/info");
});
