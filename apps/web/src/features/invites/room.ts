import type { common } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import type { InviteLink, RoomFriends, RoomLinks } from "@tokuly/core/invites";
import type { ReactNode } from "react";

/** A room somebody can be invited to, as the one invite sheet shows it. Its feature makes it. */
export interface InviteRoom {
  name: string;
  /** What whoever comes in by it gets, where the room has more to say than that. */
  lead?: string;
  /** The strings' namespace with this area's words for a refusal. */
  namespace: string;
  /** Its links, for whoever may make them. */
  links?: RoomLinks;
  /** Its one link, which works for as long as the room does (a watch party). */
  fixedLink?: string;
  /** A link as a thing of its own, whose shares are counted. */
  subjectOf?(link: InviteLink): Subject;
  /** `byLink`: the room asks nobody in itself, so friends are sent its link in their talk. */
  friends?: RoomFriends | "byLink";
  /** Who was asked and has not come yet, and taking that back. */
  invited?: {
    people: readonly common.UserSummary[];
    takeBack(userId: string): void;
    /** Loads the rest of them. */
    more?: ReactNode;
  };
  /** What of the room itself decides who comes in by a link: shown above the list of links. */
  settings?: ReactNode;
}
