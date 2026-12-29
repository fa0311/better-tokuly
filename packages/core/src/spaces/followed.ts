import type { QueryClient } from "@tanstack/query-core";
import { reread, type TopicConnection } from "../query";
import { spacesKeys } from "./keys";

/**
 * The rooms an app follows, each subscribed once however many follow it (the room's screen, and the audio session in
 * the background), so a room is read again once per confirmation and not once per follower.
 */
export class FollowedRooms {
  private readonly rooms = new Map<string, { holders: number; release(): void }>();

  constructor(private readonly connection: () => TopicConnection) {}

  /** Follows the room's topic until the returned function is called. */
  follow(queryClient: QueryClient, spaceId: string): () => void {
    const room = this.rooms.get(spaceId) ?? this.subscribe(queryClient, spaceId);
    room.holders++;
    this.connection().start();
    let released = false;
    return () => {
      if (released) return;
      released = true;
      room.holders--;
      // Let go a moment later: one follower leaving as another arrives (the screen closing while the session goes on)
      // does not unsubscribe and subscribe again.
      queueMicrotask(() => {
        if (room.holders > 0 || this.rooms.get(spaceId) !== room) return;
        this.rooms.delete(spaceId);
        room.release();
      });
    };
  }

  private subscribe(queryClient: QueryClient, spaceId: string) {
    // A read already in flight may have been answered before: it is replaced, not joined.
    const readAgain = () =>
      void reread(queryClient, [spacesKeys.space(spaceId), spacesKeys.everyParticipants(spaceId)]);
    const { release } = this.connection().subscribe(`space:${spaceId}`, {
      // In effect (first, or again after a gap): the room as read before may lack what was pushed in between.
      onSubscribed: readAgain,
      // Banned, removed, blocked, the room deleted: reading it again shows what is left to see (for a ban, "not found").
      onRevoked: readAgain,
    });
    const room = { holders: 0, release };
    this.rooms.set(spaceId, room);
    return room;
  }
}
