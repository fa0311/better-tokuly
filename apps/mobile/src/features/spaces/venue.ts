import { spaces } from "@tokuly/api";
import type { FriendInRoom } from "@tokuly/core/spaces";
import type { Href } from "expo-router";

export const inHangout = ({ place }: FriendInRoom) => place.kind === spaces.TogetherKind.HANGOUT;

/** Where the room or hangout a friend is in opens. */
export const venueHref = (friend: FriendInRoom): Href =>
  inHangout(friend) ? `/spaces/hangouts/${friend.place.id}` : `/spaces/${friend.place.id}`;
