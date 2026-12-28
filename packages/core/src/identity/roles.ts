/**
 * What a person is in a room (a group, a community, a hangout, a live room, a watch party, a study
 * room). An owner has what lasts, a host what ends. The words are `common:people.role`, for every
 * kind of room the same.
 */
export type PersonRole =
  "owner" | "admin" | "moderator" | "host" | "cohost" | "speaker" | "listener" | "guest" | "member";

/** The colour of a role's chip: whose room it is, who runs it with them, who keeps order. */
export const ROLE_TONE: Record<PersonRole, "sun" | "sky" | "mint" | "plain"> = {
  owner: "sun",
  host: "sun",
  admin: "sky",
  cohost: "sky",
  moderator: "mint",
  speaker: "plain",
  listener: "plain",
  guest: "plain",
  member: "plain",
};
