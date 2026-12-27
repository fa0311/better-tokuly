/**
 * What the community feature shares with other features.
 *
 *   communityHref("neko")                       // "/g/neko": a community's front page
 *   threadHref("neko", thread.shortId)          // "/g/neko/t/<thread>"
 *   eventHref("neko", event.id)                 // "/g/neko/events/<event>"
 *   inviteHref(code)                            // "/join/<code>": what an invite link opens
 *
 *   <CommunityIcon community={community} size="sm" />   // its picture, or the emoji of its category
 */

export {
  communityHref,
  eventHref,
  inviteHref,
  threadHref,
} from "@tokuly/core/community";
export { CommunityIcon } from "./parts";
export { ShareToThread, type ShareToThreadProps } from "./share-to-thread";
