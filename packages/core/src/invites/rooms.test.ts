import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { create, roomInvites } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import {
  roomInviteHref,
  roomInviteQuery,
  roomInviteSubject,
  roomKindOf,
  roomLinks,
  USUAL_TERMS,
} from ".";

const { RoomKind } = roomInvites;
const invite = create(roomInvites.RoomInviteSchema, {
  id: "i1",
  code: "Ab12Cd34Ef56Gh78",
  url: "https://tokuly.example/join/room/Ab12Cd34Ef56Gh78",
  active: true,
  useCount: 2,
});

describe("the links of a hangout, a space and a study room", () => {
  it("name their room in every call, and are read as every other room's", async () => {
    const client = {
      listRoomInvites: vi.fn(async () => ({ invites: [invite] })),
      createRoomInvite: vi.fn(async () => ({ invite })),
      revokeRoomInvite: vi.fn(async () => ({})),
      resetRoomInvite: vi.fn(async () => ({ invite })),
      listRoomInviteUses: vi.fn(async () => ({ uses: [], page: { nextCursor: "" } })),
    };
    const links = roomLinks(() => client as never, "space", "s1");
    const room = { kind: RoomKind.SPACE, id: "s1" };
    const [link] = (await links.list("")).items;
    expect(link).toMatchObject({ id: "i1", active: true, useCount: 2, maxUses: 0 });
    if (!link) throw new Error("no link");
    await links.make(USUAL_TERMS);
    await links.renew?.(link);
    await links.end(link);
    await links.uses?.list(link, "");
    expect(client.createRoomInvite).toHaveBeenCalledWith({
      room,
      expiresInSeconds: 604_800,
      maxUses: 0,
    });
    expect(client.resetRoomInvite).toHaveBeenCalledWith({ room, inviteId: "i1" });
    expect(client.revokeRoomInvite).toHaveBeenCalledWith({ room, inviteId: "i1" });
    expect(client.listRoomInviteUses).toHaveBeenCalledWith({
      room,
      inviteId: "i1",
      page: { cursor: "" },
    });
    expect(roomInviteSubject(link).id).toBe(link.code);
    expect(roomInviteHref(link.code)).toBe(new URL(link.url).pathname);
  });

  it("are read anew each time one is opened: it may have ended, or one is in by now", async () => {
    // As both apps keep every other read.
    const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });
    const previewRoomInvite = vi.fn(async () => ({ title: "いつメン" }));
    const opened = async () => {
      const query = roomInviteQuery(() => ({ previewRoomInvite }) as never, "Ab12Cd34Ef56Gh78");
      const screen = new QueryObserver(queryClient, query);
      const leave = screen.subscribe(() => {});
      const first = screen.getCurrentResult().data;
      await vi.waitFor(() => expect(screen.getCurrentResult().isFetchedAfterMount).toBe(true));
      leave();
      return first;
    };
    expect(await opened()).toBeUndefined();
    await vi.waitFor(() => expect(queryClient.getQueryCache().getAll()).toEqual([]));
    expect(await opened()).toBeUndefined();
    expect(previewRoomInvite).toHaveBeenCalledTimes(2);
  });

  it("know each kind of room, and none of a newer server's", () => {
    expect(roomKindOf(RoomKind.SPACE)).toBe("space");
    expect(roomKindOf(RoomKind.STUDY_ROOM)).toBe("studyRoom");
    expect(roomKindOf(99 as roomInvites.RoomKind)).toBeUndefined();
  });
});
