import { type geo, type social, toMillis } from "@tokuly/api";
import { byDistance, distanceTo, ghostRuleFor, seeEachOther } from "./model";

/** How far a friend is, where the two see each other: anybody else's distance is not known. */
export function distanceBetween(
  own: { lat: number; lng: number } | null,
  location: geo.FriendLocation | undefined,
  ghost: geo.GetGhostSettingsResponse | undefined,
  now: number,
): number | null {
  if (!location || !seeEachOther(location, ghostRuleFor(ghost, location.userId, now), now))
    return null;
  return distanceTo(own, location);
}

export interface Glance {
  friend: social.Friend;
  location: geo.FriendLocation;
}

/**
 * The few friends shown where there is no room for all (a widget): those the map draws a pin of,
 * the favourites first, then the closest, then the freshest. `before` is who was shown last, in
 * their order: it stands while the own position is not known, so that nobody changes places for that.
 */
export function friendsAtAGlance(
  {
    friends,
    locations,
    own,
    ghost,
    before = [],
  }: {
    friends: readonly social.Friend[];
    locations: Readonly<Record<string, geo.FriendLocation>>;
    own: { lat: number; lng: number } | null;
    ghost: geo.GetGhostSettingsResponse | undefined;
    before?: readonly string[];
  },
  count: number,
  now: number,
): Glance[] {
  const place = (userId: string) => {
    const at = own ? -1 : before.indexOf(userId);
    return at < 0 ? before.length : at;
  };
  return friends
    .flatMap((friend) => {
      const userId = friend.user?.id ?? "";
      const location = locations[userId];
      if (!location?.position) return [];
      const distance = distanceBetween(own, location, ghost, now);
      return [{ friend, location, distance, place: place(userId) }];
    })
    .sort(
      (a, b) =>
        Number(b.friend.favorite) - Number(a.friend.favorite) ||
        byDistance(a, b) ||
        a.place - b.place ||
        toMillis(b.location.recordedAt) - toMillis(a.location.recordedAt),
    )
    .slice(0, count)
    .map(({ friend, location }) => ({ friend, location }));
}
