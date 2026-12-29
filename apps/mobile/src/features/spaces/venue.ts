import { spaces } from "@tokuly/api";
import { type FriendInRoom, venuePath } from "@tokuly/core/spaces";
import type { Href } from "expo-router";

export const inHangout = ({ place }: FriendInRoom) => place.kind === spaces.TogetherKind.HANGOUT;

/** Where the room or hangout a friend is in opens. */
export const venueHref = (friend: FriendInRoom): Href =>
  venuePath({ kind: inHangout(friend) ? "hangout" : "space", id: friend.place.id }) as Href;
