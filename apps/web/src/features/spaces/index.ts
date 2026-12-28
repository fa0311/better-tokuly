/**
 * What the audio rooms area (rooms with a stage, and たまり場: always-on
 * voice rooms of friend groups) shares with other features.
 *
 *   <HangoutPresence userId={friend.user.id} />   // in a friend row or a map marker: "🛋️ いつメン" / "🎙 title" while that friend is in a hangout or room, a link to it; nothing otherwise
 *   const friends = useFriendsInRooms().data;      // the same, as data (`FriendInRoom[]`)
 *   const places = useTogether().data;             // every place somebody the person knows is in, of every kind
 *
 * All read one cached query that the area's background listener keeps
 * current; they need nothing mounted around them.
 */
export { useFriendsInRooms, useTogether } from "./api";
export { HangoutPresence, type HangoutPresenceProps } from "./presence";
export { useCurrentVenue } from "./session";
