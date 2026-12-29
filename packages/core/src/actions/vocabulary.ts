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
  directions: { label: "places:place.directions", icon: "Route" },
  react: { label: "engagement:reactions.add", icon: "SmilePlus" },
  bump: { label: "map:nudge.bump", icon: "Zap" },
  buzz: { label: "map:nudge.buzz", icon: "Vibrate" },
  knock: { label: "map:nudge.knock", icon: "Hand" },
  meet: { label: "map:meet.open", icon: "Target" },
  reel: { label: "map:actions.stories", icon: "CirclePlay" },
  alert: { label: "map:actions.alert", icon: "BellRing" },
  // Among one's 親友, whoever the server ranks.
  star: { label: "friends:star", icon: "Star" },
  profile: { label: "map:actions.profile", icon: "UserRound" },
  ghost: { label: "map:ghost.title", icon: "Ghost" },
  shareLocation: { label: "map:shares.title", icon: "Link2" },
  invite: { label: "plans:people.invite", icon: "UserPlus" },
  // At a place.
  happened: { label: "map:actions.happened", icon: "Sparkles" },
  checkIn: { label: "places:actions.checkIn", icon: "MapPinCheck" },
  drop: { label: "map:drops.leave", icon: "PackagePlus" },
  addPlace: { label: "places:actions.add", icon: "MapPinPlus" },
  showOnMap: { label: "map:actions.showOnMap", icon: "MapPinned" },
  // Making something.
  note: { label: "notes:compose.open", icon: "PenLine" },
  story: { label: "stories:tray.add", icon: "CirclePlus" },
  short: { label: "shorts:bar.post", icon: "Zap" },
  live: { label: "live:browse.goLive", icon: "Radio" },
  moment: { label: "moments:camera.title", icon: "Camera" },
  vlog: { label: "moments:vlog.capture", icon: "Film" },
  plan: { label: "plans:plan.new", icon: "CalendarPlus" },
  hangout: { label: "spaces:hangouts.create", icon: "DoorOpen" },
  video: { label: "video:studio.upload.action", icon: "Clapperboard" },
  thread: { label: "community:compose.new", icon: "MessagesSquare" },
  communityPlan: { label: "community:plan.new", icon: "PartyPopper" },
  // With something somebody made.
  open: { label: "map:stories.open", icon: "Eye" },
  answer: { label: "notes:actions.reply", icon: "Reply" },
  comments: { label: "comments:title", icon: "MessageSquare" },
  join: { label: "common:relation.join.none", icon: "CalendarCheck" },
  joinCommunity: { label: "community:plan.joinCommunity", icon: "UsersRound" },
  place: { label: "map:safety.thisSpot", icon: "MapPin" },
  author: { label: "comments:item.creator", icon: "UserRound" },
  save: { label: "common:actions.save", icon: "Bookmark" },
  // Into お気に入り: a place, which the bookmark saves like anything else.
  favorite: { label: "places:tabs.saved", icon: "Star" },
  share: { label: "common:actions.share", icon: "Share2" },
  takeOff: { label: "map:happenings.takeOff", icon: "MapPinOff" },
  delete: { label: "common:actions.delete", icon: "Trash2" },
  report: { label: "map:actions.report", icon: "Flag" },
  // Finding what fills an empty page.
  findFriends: { label: "friends:find.friends", icon: "Search" },
  findCommunities: { label: "community:discover.findOne", icon: "Search" },
  findPlaces: { label: "places:search.label", icon: "Search" },
  findChannels: { label: "channels:find", icon: "Search" },
  findVideos: { label: "video:feeds.find", icon: "Search" },
  readNotes: { label: "notes:empty.everyone", icon: "Eye" },
  watchShorts: { label: "shorts:feed.watch", icon: "CirclePlay" },
  watchLive: { label: "live:browse.watch", icon: "CirclePlay" },
  openMap: { label: "history:empty.action", icon: "MapPinned" },
  openChat: { label: "quest:streaks.startChat", icon: "MessageCircle" },
  openFriends: { label: "friends:list.open", icon: "UsersRound" },
  openQuestions: { label: "ask:inbox.open", icon: "Eye" },
  praise: { label: "ask:flames.play", icon: "Sparkles" },
  missions: { label: "quest:missions.open", icon: "Sparkles" },
  stampStore: { label: "stamps:library.toStore", icon: "Search" },
  bonus: { label: "wallet:history.emptyAction", icon: "Sparkles" },
  buyCoins: { label: "wallet:purchases.emptyAction", icon: "Eye" },
  announcements: { label: "news:header.announcements", icon: "BellRing" },
  // Setting something up with a page's own form.
  newChat: { label: "chat:new.start", icon: "MessageCircle" },
  community: { label: "community:create.first", icon: "CirclePlus" },
  datePoll: { label: "plans:poll.new", icon: "CalendarPlus" },
  makeEmoji: { label: "emoji:submit.title", icon: "CirclePlus" },
  countdown: { label: "plans:countdown.first", icon: "CirclePlus" },
  circle: { label: "circles:first", icon: "CirclePlus" },
  noteList: { label: "notelists:lists.create", icon: "CirclePlus" },
  antenna: { label: "notelists:antennas.create", icon: "CirclePlus" },
  noteChannel: { label: "channels:create", icon: "CirclePlus" },
  askBox: { label: "ask:inbox.share", icon: "Share2" },
  prompt: { label: "ask:prompts.create", icon: "CirclePlus" },
  space: { label: "spaces:create", icon: "Radio" },
  spaceLater: { label: "spaces:mine.schedule", icon: "CalendarPlus" },
  term: { label: "school:terms.first", icon: "CalendarPlus" },
  assignment: { label: "school:assignments.add", icon: "CirclePlus" },
  exam: { label: "school:exams.add", icon: "CirclePlus" },
  party: { label: "video:party.start", icon: "Clapperboard" },
  studyRoom: { label: "school:rooms.start", icon: "DoorOpen" },
  studyLog: { label: "school:log.add", icon: "PenLine" },
  makeStamp: { label: "stamps:picker.make", icon: "CirclePlus" },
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

/**
 * The one switch every composer has about who may see what is posted: it is for adults only, shown
 * to nobody under 18 and to nobody without a birthdate (`docs/product.md`). The server decides.
 */
export const ADULTS_ONLY = {
  label: "common:adultsOnly.label",
  hint: "common:adultsOnly.hint",
} as const;
