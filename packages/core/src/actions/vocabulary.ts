/**
 * The words and pictures of everything a person can do with a thing. One id is one name and one
 * icon wherever it stands: 「予定をつくる」 on a friend is 「予定をつくる」 at a place.
 *
 * Labels are i18next keys with their namespace, as in `@tokuly/core/navigation`; where the product
 * already had the word, it is that key.
 */
export const ACTIONS = {
  // With people.
  message: { label: "map:actions.chat", icon: "MessageCircle" },
  call: { label: "chat:call.startVoice", icon: "Phone" },
  wayThere: { label: "map:actions.trip", icon: "Navigation" },
  react: { label: "engagement:reactions.add", icon: "SmilePlus" },
  bump: { label: "map:nudge.bump", icon: "Zap" },
  buzz: { label: "map:nudge.buzz", icon: "Vibrate" },
  knock: { label: "map:nudge.knock", icon: "Hand" },
  reel: { label: "map:actions.stories", icon: "CirclePlay" },
  alert: { label: "map:actions.alert", icon: "BellRing" },
  profile: { label: "map:actions.profile", icon: "UserRound" },
  ghost: { label: "map:ghost.title", icon: "Ghost" },
  shareLocation: { label: "map:shares.title", icon: "Link2" },
  invite: { label: "plans:people.invite", icon: "UserPlus" },
  // At a place.
  happened: { label: "map:actions.happened", icon: "Sparkles" },
  checkIn: { label: "places:actions.checkIn", icon: "MapPinCheck" },
  addPlace: { label: "places:actions.add", icon: "MapPinPlus" },
  showOnMap: { label: "map:actions.showOnMap", icon: "MapPinned" },
  // Making something.
  note: { label: "notes:compose.open", icon: "PenLine" },
  story: { label: "stories:tray.add", icon: "CirclePlus" },
  short: { label: "shorts:bar.post", icon: "Zap" },
  live: { label: "live:browse.goLive", icon: "Radio" },
  moment: { label: "moments:camera.title", icon: "Camera" },
  plan: { label: "plans:plan.new", icon: "CalendarPlus" },
  hangout: { label: "spaces:hangouts.create", icon: "DoorOpen" },
  video: { label: "video:studio.upload.action", icon: "Clapperboard" },
  thread: { label: "community:compose.new", icon: "MessagesSquare" },
  event: { label: "community:event.new", icon: "PartyPopper" },
  // With something somebody made.
  open: { label: "map:stories.open", icon: "Eye" },
  answer: { label: "notes:actions.reply", icon: "Reply" },
  comments: { label: "comments:title", icon: "MessageSquare" },
  join: { label: "common:relation.join.none", icon: "CalendarCheck" },
  joinCommunity: { label: "community:event.joinCommunity", icon: "UsersRound" },
  place: { label: "map:safety.thisSpot", icon: "MapPin" },
  author: { label: "comments:item.creator", icon: "UserRound" },
  save: { label: "common:actions.save", icon: "Bookmark" },
  share: { label: "common:actions.share", icon: "Share2" },
  takeOff: { label: "map:happenings.takeOff", icon: "MapPinOff" },
  delete: { label: "common:actions.delete", icon: "Trash2" },
  report: { label: "map:actions.report", icon: "Flag" },
  // With a photo or video itself: into the device's gallery, and to another app.
  keep: { label: "media:keep.save", icon: "Download" },
  sendOut: { label: "media:keep.sendOut", icon: "Share" },
} as const satisfies Record<string, { label: string; icon: string }>;

/** The stable name of an action: what an app's own function for it is looked up by. */
export type ActionId = keyof typeof ACTIONS;

/**
 * A Lucide icon, by its component name. Apart from the navigation's, so that a card with actions
 * does not bring the pictures of the whole hub along.
 */
export type ActionIconName = (typeof ACTIONS)[ActionId]["icon"];
