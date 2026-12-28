import type { Step } from "./next";

/**
 * The pages and lists a new person finds empty: what each says will be here, and the one action
 * that fills it (`docs/develop/ui.md`, "Navigation"). Both apps draw them with one component each
 * (`features/create/nothing.tsx`). A list that is empty for another reason (a search, a filter,
 * somebody else's page, nothing left to do) is that page's own `EmptyState`.
 */
export interface Empty {
  emoji: string;
  /** i18next keys, with their namespace; without a `body` the title is the whole sentence. */
  title: string;
  body?: string;
  fill: Step;
}

/** What the viewer makes. */
const make = (action: Step["action"]): Step => ({ subject: "me", action });
/** What the viewer finds or sets up. */
const start = (action: Step["action"]): Step => ({ subject: "start", action });

export const EMPTY = {
  // Friends and chats.
  friends: {
    emoji: "🫡",
    title: "friends:list.empty",
    body: "friends:list.emptyBody",
    fill: start("findFriends"),
  },
  invitePeople: {
    emoji: "🫥",
    title: "friends:picker.empty",
    body: "friends:picker.emptyBody",
    fill: start("findFriends"),
  },
  mapFriends: {
    emoji: "🫡",
    title: "map:noFriendsTitle",
    body: "map:noFriendsBody",
    fill: start("findFriends"),
  },
  circles: {
    emoji: "🫶",
    title: "circles:empty.title",
    body: "circles:empty.body",
    fill: start("circle"),
  },
  bestFriends: {
    emoji: "💜",
    title: "circles:best.empty",
    body: "circles:best.emptyBody",
    fill: start("findFriends"),
  },
  followers: {
    emoji: "🌱",
    title: "follows:list.empty.followers",
    body: "follows:list.emptyBody.followers",
    fill: make("note"),
  },
  following: {
    emoji: "👀",
    title: "follows:list.empty.following",
    body: "follows:list.emptyBody.following",
    fill: start("readNotes"),
  },
  chats: {
    emoji: "💬",
    title: "chat:list.empty.inbox.title",
    body: "chat:list.empty.inbox.body",
    fill: start("newChat"),
  },
  chatPeople: {
    emoji: "🫶",
    title: "chat:new.noFriends",
    body: "chat:new.noFriendsBody",
    fill: start("findFriends"),
  },
  groupPeople: {
    emoji: "🫶",
    title: "chat:picker.noFriends",
    body: "chat:picker.noFriendsBody",
    fill: start("findFriends"),
  },
  calls: {
    emoji: "📞",
    title: "chat:calls.empty",
    body: "chat:calls.emptyBody",
    fill: start("openChat"),
  },
  notifications: {
    emoji: "🔔",
    title: "notifications:empty.title",
    body: "notifications:empty.body",
    fill: start("findFriends"),
  },
  // Notes.
  notesHome: {
    emoji: "📝",
    title: "notes:empty.home",
    body: "notes:empty.homeBody",
    fill: make("note"),
  },
  notesFollowing: {
    emoji: "👀",
    title: "notes:empty.following",
    body: "notes:empty.followingBody",
    fill: start("readNotes"),
  },
  notesEveryone: {
    emoji: "🌏",
    title: "notes:empty.global",
    body: "notes:empty.globalBody",
    fill: make("note"),
  },
  mentions: {
    emoji: "💬",
    title: "notes:empty.mentions",
    body: "notes:empty.mentionsBody",
    fill: make("note"),
  },
  noteLists: {
    emoji: "📋",
    title: "notelists:lists.empty.mine",
    body: "notelists:lists.empty.mineBody",
    fill: start("noteList"),
  },
  noteListsFollowed: {
    emoji: "🔭",
    title: "notelists:lists.empty.followed",
    body: "notelists:lists.empty.followedBody",
    fill: start("readNotes"),
  },
  noteListsWithMe: {
    emoji: "🫶",
    title: "notelists:lists.empty.containing",
    body: "notelists:lists.empty.containingBody",
    fill: make("note"),
  },
  antennas: {
    emoji: "📡",
    title: "notelists:antennas.empty",
    body: "notelists:antennas.emptyBody",
    fill: start("antenna"),
  },
  antennaNotes: {
    emoji: "📡",
    title: "notelists:antennas.emptyTimeline",
    body: "notelists:antennas.emptyTimelineBody",
    fill: start("readNotes"),
  },
  noteChannels: {
    emoji: "📺",
    title: "channels:empty.featured",
    body: "channels:empty.featuredBody",
    fill: start("noteChannel"),
  },
  noteChannelsFollowed: {
    emoji: "📺",
    title: "channels:empty.followed",
    body: "channels:empty.followedBody",
    fill: start("findChannels"),
  },
  noteChannelsManaged: {
    emoji: "📺",
    title: "channels:empty.managed",
    body: "channels:empty.managedBody",
    fill: start("noteChannel"),
  },
  drafts: {
    emoji: "📝",
    title: "notes:drafts.empty",
    body: "notes:drafts.emptyBody",
    fill: make("note"),
  },
  activity: {
    emoji: "🐾",
    title: "notes:activity.empty.mine",
    body: "notes:activity.empty.mineBody",
    fill: make("note"),
  },
  friendsActivity: {
    emoji: "👀",
    title: "notes:activity.empty.friends",
    body: "notes:activity.empty.friendsBody",
    fill: start("findFriends"),
  },
  bookmarks: {
    emoji: "🔖",
    title: "engagement:bookmarks.empty",
    body: "engagement:bookmarks.emptyBody",
    fill: start("readNotes"),
  },
  reactions: {
    emoji: "💜",
    title: "engagement:bookmarks.noReactions",
    body: "engagement:bookmarks.noReactionsBody",
    fill: start("readNotes"),
  },
  ownNotes: { emoji: "📝", title: "notes:profile.empty.notes.self", fill: make("note") },
  ownReplies: {
    emoji: "💬",
    title: "notes:profile.empty.replies.self",
    fill: start("readNotes"),
  },
  ownMedia: { emoji: "🖼️", title: "notes:profile.empty.media.self", fill: make("note") },
  ownLikes: { emoji: "💗", title: "notes:profile.empty.likes.self", fill: start("readNotes") },
  // Stories and moments.
  stories: {
    emoji: "📷",
    title: "stories:archive.empty",
    body: "stories:archive.emptyBody",
    fill: make("story"),
  },
  highlightStories: {
    emoji: "📷",
    title: "stories:highlights.noStories",
    body: "stories:highlights.noStoriesBody",
    fill: make("story"),
  },
  friendsMoments: {
    emoji: "🫧",
    title: "moments:today.friendsEmpty",
    body: "moments:today.friendsEmptyBody",
    fill: start("findFriends"),
  },
  momentsMonth: {
    emoji: "📷",
    title: "moments:calendar.emptyState.title",
    body: "moments:calendar.emptyState.body",
    fill: make("moment"),
  },
  momentsYear: {
    emoji: "📷",
    title: "moments:recap.empty.title",
    body: "moments:recap.empty.body",
    fill: make("moment"),
  },
  friendsVlogs: {
    emoji: "🎞️",
    title: "moments:vlog.friendsEmpty",
    body: "moments:vlog.friendsEmptyBody",
    fill: start("findFriends"),
  },
  vlogGroups: {
    emoji: "🎞️",
    title: "moments:vlog.groupsEmpty",
    body: "moments:vlog.groupsEmptyBody",
    fill: start("newChat"),
  },
  // Places and one's own history.
  myPlaces: {
    emoji: "📍",
    title: "places:mine.emptyTitle",
    body: "places:mine.emptyBody",
    fill: start("addPlace"),
  },
  savedPlaces: {
    emoji: "🔖",
    title: "places:saved.emptyTitle",
    body: "places:saved.emptyBody",
    fill: start("findPlaces"),
  },
  placesNearby: {
    emoji: "🗺️",
    title: "places:search.hintTitle",
    body: "places:search.hintBody",
    fill: start("openMap"),
  },
  history: {
    emoji: "📔",
    title: "history:empty.title",
    body: "history:empty.body",
    fill: start("openMap"),
  },
  historyToday: {
    emoji: "🛋️",
    title: "history:day.emptyTitle",
    body: "history:day.emptyToday",
    fill: start("openMap"),
  },
  visits: {
    emoji: "👣",
    title: "history:visits.emptyTitle",
    body: "history:visits.emptyBody",
    fill: start("openMap"),
  },
  nights: {
    emoji: "🌙",
    title: "history:nights.emptyTitle",
    body: "history:nights.emptyBody",
    fill: start("openMap"),
  },
  historyStats: {
    emoji: "📊",
    title: "history:stats.emptyTitle",
    body: "history:stats.emptyBody",
    fill: start("openMap"),
  },
  footprints: {
    emoji: "🌫️",
    title: "footprints:empty.title",
    body: "footprints:empty.body",
    fill: start("openMap"),
  },
  footprintsRecap: {
    emoji: "🌫️",
    title: "footprints:recap.emptyTitle",
    body: "footprints:recap.emptyBody",
    fill: start("openMap"),
  },
  // Meeting.
  plans: {
    emoji: "🎈",
    title: "plans:plan.empty.upcoming",
    body: "plans:plan.emptyBody.upcoming",
    fill: make("plan"),
  },
  plansPast: {
    emoji: "📼",
    title: "plans:plan.empty.past",
    body: "plans:plan.emptyBody.past",
    fill: make("plan"),
  },
  datePolls: {
    emoji: "🗳️",
    title: "plans:poll.empty",
    body: "plans:poll.emptyBody",
    fill: start("datePoll"),
  },
  countdowns: {
    emoji: "⏳",
    title: "plans:countdown.empty",
    body: "plans:countdown.emptyBody",
    fill: start("countdown"),
  },
  freeFriends: {
    emoji: "🦗",
    title: "plans:free.strip.empty",
    body: "plans:free.emptyBody",
    fill: start("findFriends"),
  },
  hangouts: {
    emoji: "🛋️",
    title: "spaces:hangouts.empty",
    body: "spaces:hangouts.emptyBody",
    fill: make("hangout"),
  },
  spaces: {
    emoji: "🎙️",
    title: "spaces:discover.empty",
    body: "spaces:discover.emptyBody",
    fill: start("space"),
  },
  mySpaces: {
    emoji: "🪑",
    title: "spaces:mine.empty",
    body: "spaces:mine.emptyBody",
    fill: start("spaceLater"),
  },
  // Communities.
  communities: {
    emoji: "🏕️",
    title: "community:discover.myEmpty",
    body: "community:discover.myEmptyBody",
    fill: start("findCommunities"),
  },
  communitiesFound: {
    emoji: "🔭",
    title: "community:discover.none",
    body: "community:discover.noneBody",
    fill: start("community"),
  },
  /** To somebody who may write there. */
  threads: {
    emoji: "🦗",
    title: "community:thread.empty",
    body: "community:thread.emptyBody",
    fill: { subject: "community", action: "thread" },
  },
  communityNews: {
    emoji: "📣",
    title: "community:news.empty",
    body: "community:news.emptyBody",
    fill: { subject: "community", action: "thread" },
  },
  communityPlans: {
    emoji: "🗓️",
    title: "community:plan.empty",
    body: "community:plan.emptyBody",
    fill: { subject: "community", action: "communityPlan" },
  },
  // Questions and praise.
  questions: {
    emoji: "📭",
    title: "ask:inbox.empty.inbox",
    body: "ask:inbox.empty.inboxBody",
    fill: start("askBox"),
  },
  answers: {
    emoji: "🫧",
    title: "ask:box.answersEmpty",
    body: "ask:inbox.empty.answeredBody",
    fill: start("openQuestions"),
  },
  questionsSent: {
    emoji: "✉️",
    title: "ask:sent.empty",
    body: "ask:sent.emptyBody",
    fill: start("openFriends"),
  },
  praisePolls: {
    emoji: "🫂",
    title: "ask:polls.notEnough",
    body: "ask:polls.notEnoughBody",
    fill: start("findFriends"),
  },
  flames: {
    emoji: "🕯️",
    title: "ask:flames.empty",
    body: "ask:flames.emptyBody",
    fill: start("praise"),
  },
  prompts: {
    emoji: "💭",
    title: "ask:prompts.mineEmpty",
    body: "ask:prompts.mineEmptyBody",
    fill: start("prompt"),
  },
  // Quests.
  streaks: {
    emoji: "🔥",
    title: "quest:streaks.empty",
    body: "quest:streaks.emptyBody",
    fill: start("openChat"),
  },
  xp: {
    emoji: "🌱",
    title: "quest:history.empty",
    body: "quest:history.emptyBody",
    fill: start("missions"),
  },
  badges: {
    emoji: "🥚",
    title: "quest:showcase.noBadges",
    body: "quest:showcase.noBadgesBody",
    fill: start("missions"),
  },
  questRanking: {
    emoji: "🏝️",
    title: "quest:ranking.empty",
    body: "quest:ranking.emptyBody",
    fill: start("missions"),
  },
  // School.
  timetable: {
    emoji: "🗓️",
    title: "school:timetable.empty",
    body: "school:timetable.emptyBody",
    fill: start("term"),
  },
  assignments: {
    emoji: "🎒",
    title: "school:assignments.empty",
    body: "school:assignments.emptyBody",
    fill: start("assignment"),
  },
  exams: {
    emoji: "📝",
    title: "school:exams.empty",
    body: "school:exams.emptyBody",
    fill: start("exam"),
  },
  friendsTimetables: {
    emoji: "🤝",
    title: "school:friends.empty",
    body: "school:friends.emptyBody",
    fill: start("findFriends"),
  },
  studyRooms: {
    emoji: "🪑",
    title: "school:rooms.emptyFriends",
    body: "school:rooms.emptyBody",
    fill: start("studyRoom"),
  },
  studyRoomsPublic: {
    emoji: "🪑",
    title: "school:rooms.emptyPublic",
    body: "school:rooms.emptyBody",
    fill: start("studyRoom"),
  },
  studyLog: {
    emoji: "📖",
    title: "school:log.empty",
    body: "school:log.emptyBody",
    fill: start("studyLog"),
  },
  // Stamps and emoji.
  stampPacks: {
    emoji: "🧺",
    title: "stamps:library.packsEmpty",
    body: "stamps:library.packsEmptyBody",
    fill: start("stampStore"),
  },
  stampFavorites: {
    emoji: "💗",
    title: "stamps:library.favoritesEmpty",
    body: "stamps:library.favoritesEmptyBody",
    fill: start("stampStore"),
  },
  stampRecents: {
    emoji: "🕊️",
    title: "stamps:library.recentsEmpty",
    body: "stamps:library.recentsEmptyBody",
    fill: start("openChat"),
  },
  stampPurchases: {
    emoji: "🪙",
    title: "stamps:library.purchasedEmpty",
    body: "stamps:library.purchasedEmptyBody",
    fill: start("stampStore"),
  },
  stampLog: {
    emoji: "📮",
    title: "stamps:library.logEmpty",
    body: "stamps:library.logEmptyBody",
    fill: start("openChat"),
  },
  ownStamps: {
    emoji: "✂️",
    title: "stamps:library.personalEmpty",
    body: "stamps:library.personalEmptyBody",
    fill: start("makeStamp"),
  },
  emojiSubmissions: {
    emoji: "🎨",
    title: "emoji:submissions.empty",
    body: "emoji:submissions.emptyBody",
    fill: start("makeEmoji"),
  },
  // Coins.
  coins: {
    emoji: "🪙",
    title: "wallet:home.recentEmpty",
    body: "wallet:home.recentEmptyBody",
    fill: start("missions"),
  },
  coinHistory: {
    emoji: "🪙",
    title: "wallet:history.empty",
    body: "wallet:history.emptyBody",
    fill: start("bonus"),
  },
  earnings: {
    emoji: "🌱",
    title: "wallet:history.emptyEarnings",
    body: "wallet:history.emptyEarningsBody",
    fill: make("live"),
  },
  purchases: {
    emoji: "🧾",
    title: "wallet:purchases.empty",
    body: "wallet:purchases.emptyBody",
    fill: start("buyCoins"),
  },
  giftsSent: {
    emoji: "🎁",
    title: "live:giftHistory.emptySentTitle",
    body: "live:giftHistory.emptySentBody",
    fill: start("watchLive"),
  },
  giftsReceived: {
    emoji: "🎁",
    title: "live:giftHistory.emptyReceivedTitle",
    body: "live:giftHistory.emptyReceivedBody",
    fill: make("live"),
  },
  // Videos, shorts and live.
  videos: {
    emoji: "🎬",
    title: "video:feeds.emptyHome",
    body: "video:feeds.emptyHomeBody",
    fill: make("video"),
  },
  subscribedVideos: {
    emoji: "📺",
    title: "video:feeds.emptySubscriptions",
    body: "video:feeds.emptySubscriptionsBody",
    fill: start("findVideos"),
  },
  subscriptions: {
    emoji: "📺",
    title: "video:subscriptions.empty",
    body: "video:subscriptions.emptyBody",
    fill: start("findVideos"),
  },
  watchHistory: {
    emoji: "🍿",
    title: "video:history.empty",
    body: "video:history.emptyBody",
    fill: start("findVideos"),
  },
  ownChannel: {
    emoji: "🎬",
    title: "video:channel.emptyOwner",
    body: "video:channel.emptyOwnerBody",
    fill: make("video"),
  },
  ownVideos: {
    emoji: "📹",
    title: "video:studio.videos.empty",
    body: "video:studio.videos.emptyBody",
    fill: make("video"),
  },
  works: {
    emoji: "🎬",
    title: "video:studio.overview.empty",
    body: "video:studio.overview.emptyBody",
    fill: make("video"),
  },
  shorts: {
    emoji: "⚡",
    title: "shorts:feed.empty",
    body: "shorts:feed.emptyBody",
    fill: make("short"),
  },
  friendsShorts: {
    emoji: "⚡",
    title: "shorts:feed.emptyFriends",
    body: "shorts:feed.emptyFriendsBody",
    fill: make("short"),
  },
  shortTags: {
    emoji: "🏷️",
    title: "shorts:tags.empty",
    body: "shorts:tags.emptyBody",
    fill: make("short"),
  },
  savedShorts: {
    emoji: "🔖",
    title: "shorts:saved.empty",
    body: "shorts:saved.emptyBody",
    fill: start("watchShorts"),
  },
  likedShorts: {
    emoji: "💜",
    title: "shorts:saved.emptyLiked",
    body: "shorts:saved.emptyLikedBody",
    fill: start("watchShorts"),
  },
  ownShorts: {
    emoji: "⚡",
    title: "shorts:studio.empty",
    body: "shorts:studio.emptyBody",
    fill: make("short"),
  },
  liveNow: {
    emoji: "📡",
    title: "live:browse.emptyNowTitle",
    body: "live:browse.emptyNowBody",
    fill: make("live"),
  },
  liveUpcoming: {
    emoji: "🗓️",
    title: "live:browse.emptyUpcomingTitle",
    body: "live:browse.emptyUpcomingBody",
    fill: make("live"),
  },
  ownStreams: {
    emoji: "🎙️",
    title: "live:studio.emptyTitle",
    body: "live:studio.emptyBody",
    fill: make("live"),
  },
  ownClips: {
    emoji: "✂️",
    title: "live:clip.emptyMineTitle",
    body: "live:clip.emptyMineBody",
    fill: start("watchLive"),
  },
  clipsForShorts: {
    emoji: "✂️",
    title: "shorts:create.clips.empty",
    body: "shorts:create.clips.emptyBody",
    fill: start("watchLive"),
  },
  news: {
    emoji: "📰",
    title: "news:empty.title",
    body: "news:empty.body",
    fill: start("announcements"),
  },
} as const satisfies Record<string, Empty>;

/** A page or list that can be empty for a new person. */
export type EmptyId = keyof typeof EMPTY;

/** What a page or list says while it is empty. */
export const emptyOf = (id: EmptyId): Empty => EMPTY[id];
