/**
 * Inviting to a room, whatever the room: `<InviteSheet>` is the one sheet (a link, its QR code and
 * friends), `<LinksPanel>` the links by themselves, and `<InviteLanding>` the one page a link opens.
 * A friend's own invite is shown by the same `<LinkCard>` and opens the same landing page.
 * What differs from room to room is its `InviteRoom` and its landing's `Invitation`.
 */

export {
  type Invitation,
  InviteLanding,
  type InviteStanding,
  WayIn,
} from "./landing";
export { LinkCard, LinkPlace, LinksPanel } from "./link";
export type { InviteRoom } from "./room";
export { InviteSheet, LinksDialog } from "./sheet";
