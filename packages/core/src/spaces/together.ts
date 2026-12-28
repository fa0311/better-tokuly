import { type common, spaces, type Timestamp } from "@tokuly/api";

/** A friend, and the room or hangout they are in. */
export interface FriendInRoom {
  user: common.UserSummary | undefined;
  place: spaces.TogetherPlace;
  since: Timestamp | undefined;
}

/**
 * The friends in a room or hangout, out of every place somebody is in
 * (`ListTogether`): what a profile and the map say of one friend.
 */
export function friendsInRooms(places: readonly spaces.TogetherPlace[]): FriendInRoom[] {
  return places
    .filter(({ kind }) => kind === spaces.TogetherKind.ROOM || kind === spaces.TogetherKind.HANGOUT)
    .flatMap((place) =>
      place.people
        .filter(({ friend }) => friend)
        .map(({ user, since }) => ({ user, since, place })),
    );
}

/** The places without `userId`, and without those nobody else is known in. */
export function placesWithout(
  places: readonly spaces.TogetherPlace[],
  userId: string,
): spaces.TogetherPlace[] {
  return places.flatMap((place) => {
    const people = place.people.filter(({ user }) => user?.id !== userId);
    if (people.length === place.people.length) return [place];
    return people.length > 0 ? [{ ...place, people }] : [];
  });
}
