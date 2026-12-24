import type { World } from "../../../tools/screens/world.ts";

/**
 * Every screen of the app, for the screenshot gallery (`pnpm --filter @tokuly/mobile screens`, see
 * docs/develop/testing.md). Keyed by the screen file under `app/`: each file is a screen (its
 * area, who looks at it, where its parameters come from in the seeded world, the web route it sits
 * beside in the gallery) or says why it is not one. Layouts (`_layout.tsx`) need no entry.
 * `screens.test.ts` fails on a file without an entry and an entry without a file.
 */

/** Who looks at the screen: signed out, the world's main person, the main person on a thing of their own. */
export type Viewer = "guest" | "member" | "owner";

export interface Screen {
  /** The web's name of the area, so both clients' shots are under one heading. */
  area: string;
  viewer: Viewer;
  /** Several shots of one screen (a tab, a kind of conversation): their names, each passed to the functions below. */
  variants?: readonly string[];
  /** The values of the path's `[parameters]`, from the world. */
  params?: (world: World, variant: string) => Record<string, string>;
  /** A query string (without `?`); a screen that reads its subject from the query names it here. */
  search?: (world: World, variant: string) => string | undefined;
  /**
   * The web screen this one is the app's form of: the web catalogue's route file, with `#variant`
   * for one of its shots. Without it the shot has a row of its own.
   */
  web?: string | ((variant: string) => string | undefined);
  /**
   * A screen that never stands still (a video plays, a story's bar runs, the camera shows): the
   * shot is taken a few seconds after it opened instead of once two frames are alike. A number is
   * after how many milliseconds: for one that closes by itself when it is over.
   */
  moving?: boolean | number;
  /** The screen forbids screenshots (a secret is on it): written down without a picture. */
  secure?: boolean;
  /** Why the screen may look thin or end elsewhere, for whoever reads the gallery. */
  note?: string;
}

export interface NotAScreen {
  notAScreen: string;
}

export type Entry = Screen | NotAScreen;

export const isScreen = (entry: Entry): entry is Screen => "area" in entry;

type Rest = Partial<Omit<Screen, "area" | "viewer">>;

/** The screens of one area, keyed by screen file. */
function area(
  name: string,
  screens: Record<string, Omit<Screen, "area"> | NotAScreen>,
): Record<string, Entry> {
  return Object.fromEntries(
    Object.entries(screens).map(([file, entry]) => [
      file,
      "notAScreen" in entry ? entry : { area: name, ...entry },
    ]),
  );
}

const member = (web?: Screen["web"], rest: Rest = {}) => ({
  viewer: "member" as const,
  web,
  ...rest,
});
const owner = (web?: Screen["web"], rest: Rest = {}) => ({
  viewer: "owner" as const,
  web,
  ...rest,
});
const guest = (web?: Screen["web"], rest: Rest = {}) => ({
  viewer: "guest" as const,
  web,
  ...rest,
});

/** One photo story runs for five seconds and closes its screen. */
const STORY_MS = 1500;

const PARTY =
  "a watch party ends a minute after its last member left: the world's is over unless the web's shots have just made it again";

export const APP_SCREENS: Record<string, Entry> = {
  "+native-intent.tsx": { notAScreen: "rewrites a link that opened the app; renders nothing" },
  "+not-found.tsx": { notAScreen: "redirects a path the router has no route for" },
  "index.tsx": { notAScreen: "redirects to the map or to the welcome screen" },
  "(app)/debug-ring.tsx": {
    notAScreen:
      "a test's way to make a call ring; shows the incoming call, not a screen of its own",
  },

  ...area("start", {
    "(auth)/welcome.tsx": guest("index.tsx"),
    "(auth)/sign-in.tsx": guest("login.tsx"),
    "(auth)/sign-up.tsx": guest("signup.tsx"),
    "(auth)/server.tsx": guest(),
    "(app)/invite/[code].tsx": member("invite.$code.tsx", {
      params: (w) => ({ code: w.friendInviteCode }),
      note: "the main person's own invite code",
    }),
    "(app)/g/join/[code].tsx": member("join.$code.tsx", {
      params: (w) => ({ code: w.community.inviteCode }),
    }),
  }),

  ...area("map", {
    "(app)/(tabs)/map.tsx": member("_app/map.tsx#first-visit"),
    "(app)/footprints.tsx": member("_app/footprints.tsx"),
    "(app)/history/index.tsx": member("_app/history.index.tsx"),
    "(app)/history/[date].tsx": member("_app/history.$date.tsx", {
      params: (w) => ({ date: w.historyDate }),
    }),
    "(app)/history/delete.tsx": owner(undefined, { search: (w) => `date=${w.historyDate}` }),
    "(app)/places/index.tsx": member("_app/places.index.tsx"),
    "(app)/places/new.tsx": member("_app/places.new.tsx"),
    "(app)/places/check-in.tsx": member(),
    "(app)/places/[id]/index.tsx": member("_app/places.$placeId.index.tsx", {
      params: (w) => ({ id: w.place }),
    }),
    "(app)/places/[id]/edit.tsx": owner("_app/places.$placeId.edit.tsx", {
      params: (w) => ({ id: w.place }),
    }),
    "(app)/places/[id]/check-in.tsx": member(undefined, { params: (w) => ({ id: w.place }) }),
    "(app)/recap/index.tsx": member("_app/recap.tsx"),
  }),

  ...area("chat", {
    "(app)/(tabs)/chats.tsx": member("_app/chat.index.tsx"),
    "(app)/chat/[id]/index.tsx": member((variant) => `_app/chat.$conversationId.tsx#${variant}`, {
      variants: ["direct", "group"],
      params: (w, variant) => ({ id: variant === "group" ? w.chat.group : w.chat.direct }),
    }),
    "(app)/chat/[id]/info.tsx": member(undefined, { params: (w) => ({ id: w.chat.group }) }),
    "(app)/chat/[id]/invites/index.tsx": member(undefined, {
      params: (w) => ({ id: w.chat.group }),
    }),
    "(app)/chat/[id]/invites/[invite].tsx": member(undefined, {
      params: (w) => ({ id: w.chat.group, invite: w.chat.groupInvite.id }),
    }),
    "(app)/chat/[id]/requests.tsx": member(undefined, { params: (w) => ({ id: w.chat.group }) }),
    "(app)/chat/[id]/removed.tsx": member(undefined, { params: (w) => ({ id: w.chat.group }) }),
    "(app)/chat/join/[code].tsx": member("join.group.$code.tsx", {
      params: (w) => ({ code: w.chat.groupInvite.code }),
    }),
    "(app)/chat/[id]/media.tsx": member(undefined, { params: (w) => ({ id: w.chat.group }) }),
    "(app)/chat/[id]/pins.tsx": member(undefined, { params: (w) => ({ id: w.chat.group }) }),
    "(app)/chat/[id]/search.tsx": member(undefined, { params: (w) => ({ id: w.chat.group }) }),
    "(app)/chat/calls.tsx": member("_app/chat.calls.tsx"),
    "(app)/new-chat.tsx": member(),
    "(app)/new-group.tsx": member(),
    "(app)/share-chat.tsx": member(undefined, {
      search: (w) => `url=${encodeURIComponent(`/notes/${w.notes.withPictures}`)}`,
    }),
    "(app)/circles/index.tsx": member("_app/circles.index.tsx"),
    "(app)/circles/[id].tsx": owner("_app/circles.$circleId.tsx", {
      params: (w) => ({ id: w.circle }),
    }),
  }),

  ...area("notes", {
    "(app)/(tabs)/notes.tsx": member("_app/notes.index.tsx"),
    "(app)/notes/[id].tsx": member("_app/notes.$noteId.tsx", {
      params: (w) => ({ id: w.notes.withPictures }),
    }),
    "(app)/notes/compose.tsx": member(),
    "(app)/notes/drafts.tsx": owner("_app/notes.drafts.tsx"),
    "(app)/notes/lists/index.tsx": owner("_app/notes.lists.index.tsx"),
    "(app)/notes/lists/[id].tsx": owner("_app/notes.lists.$listId.tsx", {
      params: (w) => ({ id: w.notes.list }),
    }),
    "(app)/notes/antennas/index.tsx": owner("_app/notes.antennas.index.tsx"),
    "(app)/notes/antenna/[id].tsx": owner("_app/notes.antennas.$antennaId.tsx", {
      params: (w) => ({ id: w.notes.antenna }),
    }),
    "(app)/notes/channels/index.tsx": member("_app/notes.channels.index.tsx"),
    "(app)/notes/channels/[id].tsx": member("_app/notes.channels.$channelId.tsx", {
      params: (w) => ({ id: w.notes.channel }),
    }),
    "(app)/notes/new-channel.tsx": member(),
    "(app)/notes/clips/index.tsx": owner("_app/notes.clips.index.tsx"),
    "(app)/notes/clips/[id].tsx": owner("_app/notes.clips.$clipId.tsx", {
      params: (w) => ({ id: w.notes.clip }),
    }),
    "(app)/notes/tag/[tag].tsx": member("_app/tag.$tag.tsx", {
      params: (w) => ({ tag: w.notes.tag }),
    }),
    "(app)/notes/user/[id].tsx": member(undefined, { params: (w) => ({ id: w.friend.userId }) }),
    "(app)/fediverse/[address].tsx": member("_app/fediverse.$address.tsx", {
      params: () => ({ address: "nobody@fediverse.invalid" }),
      note: "no remote server in the seeded world: shows what an unknown address shows",
    }),
  }),

  ...area("stories", {
    "(app)/stories/[userId].tsx": member("_app/stories.$storyId.tsx", {
      params: (w) => ({ userId: w.friend.userId }),
      moving: true,
    }),
    "(app)/stories/story/[storyId].tsx": member("_app/stories.$storyId.tsx", {
      params: (w) => ({ storyId: w.stories.friend }),
      moving: STORY_MS,
    }),
    "(app)/stories/new.tsx": member(undefined, { moving: true }),
    "(app)/stories/archive/index.tsx": owner("_app/stories.archive.tsx"),
    "(app)/stories/archive/[storyId].tsx": owner(undefined, {
      params: (w) => ({ storyId: w.stories.mine }),
      moving: STORY_MS,
    }),
    "(app)/stories/highlights/index.tsx": owner(),
    "(app)/stories/highlights/edit.tsx": owner(undefined, {
      search: (w) => `highlightId=${w.stories.highlight}`,
    }),
    "(app)/stories/highlight/[highlightId].tsx": owner(undefined, {
      params: (w) => ({ highlightId: w.stories.highlight }),
      moving: STORY_MS,
    }),
  }),

  ...area("moments", {
    "(app)/moments/index.tsx": owner("_app/moments.camera.tsx", { moving: true }),
    "(app)/moments/friends/index.tsx": member("_app/moments.index.tsx"),
    "(app)/moments/friends/[momentId].tsx": member("_app/moments.$momentId.tsx", {
      params: (w) => ({ momentId: w.moment }),
    }),
    "(app)/moments/calendar.tsx": owner("_app/moments.calendar.tsx"),
    "(app)/moments/recap.tsx": owner("_app/moments.year.tsx"),
    "(app)/moments/library.tsx": owner(),
    "(app)/moments/settings.tsx": owner(),
    "(app)/vlog/index.tsx": member(),
    "(app)/vlog/new.tsx": owner(undefined, { moving: true }),
    "(app)/vlog/[id].tsx": owner(undefined, { params: (w) => ({ id: w.vlog }), moving: true }),
  }),

  ...area("people", {
    "(app)/(tabs)/me.tsx": owner("_app/me.tsx"),
    "(app)/u/[handle]/index.tsx": member((variant) => `_app/u.$handle.tsx#${variant}`, {
      variants: ["self", "friend"],
      params: (w, variant) => ({ handle: variant === "self" ? w.me.handle : w.friend.handle }),
    }),
    "(app)/u/[handle]/follows.tsx": member((tab) => `_app/u_.$handle.${tab}.tsx`, {
      variants: ["followers", "following", "mutuals", "known-followers"],
      params: (w, tab) => ({
        handle: tab === "followers" || tab === "following" ? w.me.handle : w.friend.handle,
      }),
      search: (_w, tab) => `tab=${tab}`,
    }),
    "(app)/friends/index.tsx": member("_app/friends.tsx"),
    "(app)/friends/follow-requests.tsx": owner("_app/friends_.follow-requests.tsx"),
    "(app)/add-friend.tsx": member(),
    "(app)/scan-friend.tsx": member(undefined, { moving: true }),
    "(app)/activity.tsx": member("_app/activity.tsx"),
    "(app)/search.tsx": member("_app/search.tsx", {
      search: () => "q=%E3%81%95%E3%81%8F%E3%82%89",
    }),
    "(app)/bookmarks.tsx": owner("_app/bookmarks.index.tsx"),
  }),

  ...area("communities", {
    "(app)/communities.tsx": member("_app/communities.index.tsx"),
    "(app)/new-community.tsx": member("_app/communities.new.tsx"),
    "(app)/g/[handle]/index.tsx": member("_app/g.$handle.index.tsx", {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/g/[handle]/t/[id].tsx": member("_app/g.$handle.t.$threadId.tsx", {
      params: (w) => ({ handle: w.community.handle, id: w.community.thread }),
    }),
    "(app)/g/[handle]/e/[id].tsx": member("_app/g.$handle.events.$eventId.tsx", {
      params: (w) => ({ handle: w.community.handle, id: w.community.event }),
    }),
    "(app)/g/[handle]/events.tsx": member(undefined, {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/g/[handle]/members.tsx": member(undefined, {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/g/[handle]/new.tsx": member(undefined, {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/g/[handle]/new-event.tsx": owner(undefined, {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/g/[handle]/manage/index.tsx": owner("_app/g.$handle.manage.index.tsx", {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/g/[handle]/manage/[section].tsx": owner(
      (section) => `_app/g.$handle.manage.$section.tsx#${section}`,
      {
        variants: ["requests", "queue", "invites", "channels", "settings", "safety", "bans", "log"],
        params: (w, section) => ({ handle: w.community.handle, section }),
      },
    ),
    "(app)/share-thread.tsx": member(undefined, {
      search: (w) => `url=${encodeURIComponent(`/notes/${w.notes.withPictures}`)}`,
    }),
  }),

  ...area("plans", {
    "(app)/plans/index.tsx": member("_app/plans.index.tsx"),
    "(app)/plans/free.tsx": member("_app/plans.free.tsx"),
    "(app)/plans/calendar.tsx": member("_app/plans.calendar.tsx"),
    "(app)/plans/new.tsx": member("_app/plans.new.tsx"),
    "(app)/plans/[id]/index.tsx": owner("_app/plans.$planId.tsx", {
      params: (w) => ({ id: w.plans.plan }),
    }),
    "(app)/plans/[id]/edit.tsx": owner(undefined, { params: (w) => ({ id: w.plans.plan }) }),
    "(app)/plans/[id]/checklist.tsx": owner(undefined, { params: (w) => ({ id: w.plans.plan }) }),
    "(app)/plans/[id]/comments.tsx": owner(undefined, { params: (w) => ({ id: w.plans.plan }) }),
    "(app)/plans/[id]/split.tsx": owner(undefined, { params: (w) => ({ id: w.plans.plan }) }),
    "(app)/plans/polls/new.tsx": member("_app/plans.polls.new.tsx"),
    "(app)/plans/polls/[id].tsx": owner("_app/plans.polls.$pollId.tsx", {
      params: (w) => ({ id: w.plans.poll }),
    }),
    "(app)/plans/countdowns/[id].tsx": owner("_app/plans.countdowns.$countdownId.tsx", {
      params: (w) => ({ id: w.plans.countdown }),
    }),
    "(app)/plans/anniversaries/[id].tsx": owner("_app/plans.anniversaries.$anniversaryId.tsx", {
      params: (w) => ({ id: w.plans.anniversary }),
    }),
  }),

  ...area("watch", {
    "(app)/(tabs)/shorts.tsx": member(undefined, {
      note: "the みる tab: the sections of watching in one place",
    }),
    "(app)/watch/index.tsx": member("_app/watch.index.tsx"),
    "(app)/watch/[videoId].tsx": member("_app/watch.$videoId.tsx", {
      params: (w) => ({ videoId: w.video.video }),
      moving: true,
    }),
    "(app)/watch/channels.tsx": member("_app/watch.channels.tsx"),
    "(app)/watch/history.tsx": member("_app/watch.history.tsx"),
    "(app)/watch/library.tsx": member("_app/watch.playlists.tsx"),
    "(app)/c/[handle].tsx": member("_app/c.$handle.index.tsx", {
      params: (w) => ({ handle: w.video.channelHandle }),
    }),
    "(app)/playlist/[id].tsx": member("_app/playlist.$playlistId.tsx", {
      params: (w) => ({ id: w.video.playlist }),
    }),
    "(app)/party/[code].tsx": member("_app/party.$partyId.tsx", {
      params: (w) => ({ code: w.video.partyCode }),
      moving: true,
      note: PARTY,
    }),
  }),

  ...area("studio", {
    "(app)/studio/index.tsx": owner("_app/studio.index.tsx"),
    "(app)/studio/analytics.tsx": owner("_app/studio.analytics.tsx"),
    "(app)/studio/channels/new.tsx": owner("_app/studio.channels.new.tsx"),
    "(app)/studio/channels/[id].tsx": owner("_app/studio.channels.$channelId.tsx", {
      params: (w) => ({ id: w.video.channel }),
    }),
    "(app)/studio/upload.tsx": owner("_app/studio.upload.tsx"),
    "(app)/studio/videos/[videoId].tsx": owner("_app/studio.videos.$videoId.tsx", {
      params: (w) => ({ videoId: w.video.video }),
    }),
    "(app)/studio/live/index.tsx": owner("_app/studio.live.index.tsx"),
    // The web's control room, before its stream exists.
    "(app)/studio/live/new.tsx": owner("_app/studio.live.$streamId.index.tsx", { moving: true }),
    "(app)/studio/live/moderation.tsx": owner("_app/studio.live.moderation.tsx"),
    "(app)/studio/live/overlays.tsx": owner("_app/studio.live.overlays.tsx"),
    "(app)/studio/live/[id]/index.tsx": owner("_app/studio.live.$streamId.index.tsx", {
      params: (w) => ({ id: w.live.stream }),
      moving: true,
    }),
    "(app)/studio/live/[id]/analytics.tsx": owner("_app/studio.live.$streamId.analytics.tsx", {
      params: (w) => ({ id: w.live.stream }),
    }),
  }),

  ...area("live", {
    "(app)/live/index.tsx": member("_app/live.index.tsx"),
    "(app)/live/gifts.tsx": member("_app/live.gifts.tsx"),
    "(app)/live/clips/new.tsx": owner("_app/live.clips.new.tsx", {
      search: (w) => `video=${w.video.video}`,
    }),
    "(app)/live/[id].tsx": member("_app/live.$streamId.tsx", {
      params: (w) => ({ id: w.live.stream }),
    }),
    "(app)/clip/[id].tsx": member("_app/clip.$clipId.tsx", {
      params: (w) => ({ id: w.live.clip }),
      moving: true,
    }),
  }),

  ...area("shorts", {
    "(app)/shorts/watch.tsx": member("_app/shorts.index.tsx", { moving: true }),
    "(app)/shorts/shared/[id].tsx": member("_app/shorts.$shortId.tsx", {
      params: (w) => ({ id: w.shorts.short }),
      moving: true,
    }),
    "(app)/shorts/new.tsx": member("_app/shorts.new.tsx"),
    "(app)/shorts/saved.tsx": owner("_app/shorts.saved.tsx"),
    "(app)/shorts/mine.tsx": owner("_app/shorts.studio.index.tsx"),
    "(app)/shorts/studio/analytics.tsx": owner("_app/shorts.studio.analytics.tsx"),
    "(app)/shorts/studio/[id].tsx": owner("_app/shorts.studio.$shortId.tsx", {
      params: (w) => ({ id: w.shorts.short }),
    }),
    "(app)/shorts/tags.tsx": member("_app/shorts.tags.index.tsx"),
    "(app)/shorts/tag/[tag].tsx": member("_app/shorts.tags.$tag.tsx", {
      params: (w) => ({ tag: w.shorts.tag }),
    }),
    "(app)/shorts/sound/[id].tsx": member("_app/sound.$soundId.tsx", {
      params: (w) => ({ id: w.shorts.sound }),
    }),
  }),

  ...area("spaces", {
    "(app)/spaces/index.tsx": member("_app/spaces.index.tsx"),
    "(app)/spaces/[id].tsx": owner("_app/spaces.$spaceId.tsx", {
      params: (w) => ({ id: w.spaces.space }),
    }),
    "(app)/spaces/hangouts/[id].tsx": owner("_app/spaces.hangouts.$hangoutId.tsx", {
      params: (w) => ({ id: w.spaces.hangout }),
    }),
  }),

  ...area("school", {
    "(app)/school/index.tsx": owner("_app/school.index.tsx"),
    "(app)/school/timetable.tsx": owner("_app/school.timetable.index.tsx"),
    "(app)/school/term.tsx": owner(undefined, { search: (w) => `termId=${w.school.term}` }),
    "(app)/school/subject.tsx": owner(),
    "(app)/school/friends.tsx": member("_app/school.friends.tsx"),
    "(app)/school/friend.tsx": member("_app/school.timetable.$userId.tsx", {
      search: (w) => `userId=${w.friend.userId}`,
    }),
    "(app)/school/assignments.tsx": owner("_app/school.assignments.tsx"),
    "(app)/school/new-assignment.tsx": owner(),
    "(app)/school/edit-assignment.tsx": owner(undefined, {
      search: (w) => `assignmentId=${w.school.assignment}`,
    }),
    "(app)/school/exams.tsx": owner("_app/school.exams.index.tsx"),
    "(app)/school/exam.tsx": owner("_app/school.exams.$examId.tsx", {
      search: (w) => `examId=${w.school.exam}`,
    }),
    "(app)/school/exam-form.tsx": owner(undefined, {
      variants: ["new", "edit"],
      search: (w, variant) => (variant === "edit" ? `examId=${w.school.exam}` : undefined),
    }),
    "(app)/school/exam-subject.tsx": owner(undefined, {
      search: (w) => `examId=${w.school.exam}`,
    }),
    "(app)/school/exam-result.tsx": owner(undefined, {
      search: (w) => `examId=${w.school.exam}&examSubjectId=${w.school.examSubject}`,
    }),
    "(app)/school/study.tsx": owner("_app/school.study.tsx"),
    "(app)/school/rooms.tsx": member("_app/school.rooms.index.tsx"),
    "(app)/school/new-room.tsx": owner(),
    "(app)/school/room.tsx": owner("_app/school.rooms.$roomId.tsx", {
      search: (w) => `roomId=${w.school.room}`,
    }),
  }),

  ...area("quest", {
    "(app)/quest/index.tsx": owner("_app/quest.index.tsx"),
    "(app)/quest/streaks.tsx": owner("_app/quest.streaks.tsx"),
    "(app)/quest/badges/index.tsx": owner("_app/quest.badges.index.tsx"),
    "(app)/quest/badges/[key].tsx": owner("_app/quest.badges.$key.tsx", {
      params: (w) => ({ key: w.questBadge }),
    }),
    "(app)/quest/ranking.tsx": member("_app/quest.ranking.tsx"),
    "(app)/quest/settings.tsx": owner("_app/quest.settings.tsx"),
    "(app)/quest/showcase.tsx": owner("_app/quest.showcase.tsx"),
    "(app)/quest/xp.tsx": owner("_app/quest.xp.tsx"),
    "(app)/quest/u/[handle].tsx": member("_app/quest.u.$handle.tsx", {
      params: (w) => ({ handle: w.friend.handle }),
    }),
  }),

  ...area("wallet", {
    "(app)/wallet/index.tsx": owner("_app/wallet.index.tsx"),
    "(app)/wallet/buy.tsx": owner("_app/wallet.buy.tsx"),
    "(app)/wallet/history.tsx": owner("_app/wallet.history.tsx"),
    "(app)/wallet/limit.tsx": owner("_app/wallet.limit.tsx"),
    "(app)/wallet/earnings.tsx": owner("_app/wallet.earnings.tsx"),
    "(app)/wallet/payouts/[payoutId].tsx": owner("_app/wallet.payouts.$payoutId.tsx", {
      params: (w) => ({ payoutId: w.wallet.payout }),
    }),
    "(app)/wallet/purchases/index.tsx": owner("_app/wallet.purchases.index.tsx"),
    "(app)/wallet/purchases/[purchaseId].tsx": owner("_app/wallet.purchases.$purchaseId.tsx", {
      params: (w) => ({ purchaseId: w.wallet.purchase }),
    }),
  }),

  ...area("stamps", {
    "(app)/stamps/index.tsx": member("_app/stamps.index.tsx"),
    "(app)/stamps/library.tsx": owner("_app/stamps.library.tsx"),
    "(app)/stamps/[packId].tsx": member("_app/stamps.$packId.tsx", {
      params: (w) => ({ packId: w.stamps.pack }),
    }),
    "(app)/stamps/creator/[id].tsx": member("_app/stamps.creator.$userId.tsx", {
      params: (w) => ({ id: w.stamps.creator }),
    }),
    "(app)/stamps/studio/index.tsx": owner("_app/stamps.studio.index.tsx"),
    "(app)/stamps/studio/[packId].tsx": owner("_app/stamps.studio.$packId.tsx", {
      params: (w) => ({ packId: w.stamps.draft }),
    }),
  }),

  ...area("emoji", {
    "(app)/emoji/index.tsx": member("_app/emoji.index.tsx"),
    "(app)/emoji/[name].tsx": member("_app/emoji.$name.tsx", {
      params: (w) => ({ name: w.emoji.name }),
    }),
    "(app)/emoji/new-emoji.tsx": owner("_app/emoji.new-emoji.tsx"),
    "(app)/emoji/submissions/index.tsx": owner("_app/emoji.submissions.index.tsx"),
    "(app)/emoji/submissions/[emojiId].tsx": owner("_app/emoji.submissions.$emojiId.tsx", {
      params: (w) => ({ emojiId: w.emoji.submission }),
    }),
  }),

  ...area("news", {
    "(app)/news/index.tsx": member("_app/news.index.tsx"),
    "(app)/news/[id].tsx": member("_app/news.$articleId.tsx", {
      params: (w) => ({ id: w.news.article }),
    }),
    "(app)/news/interests.tsx": owner("_app/news.interests.tsx"),
    "(app)/news/sources.tsx": owner("_app/news.sources.tsx"),
  }),

  ...area("ask", {
    "(app)/ask/index.tsx": owner("_app/ask.index.tsx"),
    "(app)/ask/inbox.tsx": owner("_app/ask.inbox.tsx"),
    "(app)/ask/sent.tsx": owner("_app/ask.sent.tsx"),
    "(app)/ask/flames.tsx": owner("_app/ask.flames.tsx"),
    "(app)/ask/polls.tsx": owner("_app/ask.polls.tsx"),
    "(app)/ask/settings.tsx": owner("_app/ask.settings.tsx"),
    "(app)/ask/prompts.tsx": member("_app/ask.prompts.index.tsx"),
    "(app)/ask/new-prompt.tsx": owner(),
    "(app)/ask/p/[id].tsx": member("_app/ask.prompts.$promptId.tsx", {
      params: (w) => ({ id: w.ask.prompt }),
    }),
    "(app)/ask/q/[id].tsx": owner("_app/ask.q.$questionId.tsx", {
      params: (w) => ({ id: w.ask.question }),
    }),
    "(app)/ask/answer/[id].tsx": owner(undefined, { params: (w) => ({ id: w.ask.unanswered }) }),
    "(app)/ask/u/[handle].tsx": member("_app/ask.u.$handle.tsx", {
      params: (w) => ({ handle: w.friend.handle }),
    }),
  }),

  ...area("notifications", {
    "(app)/notifications.tsx": owner("_app/notifications.index.tsx"),
    "(app)/settings/notifications.tsx": owner("_app/notifications.settings.tsx"),
    "(app)/settings/muted-users.tsx": owner(),
    "(app)/announcements/index.tsx": member("_app/announcements.index.tsx"),
    "(app)/announcements/[announcementId].tsx": member("_app/announcements.$announcementId.tsx", {
      params: (w) => ({ announcementId: w.announcement }),
    }),
  }),

  ...area("settings", {
    "(app)/settings/index.tsx": owner("_app/settings.index.tsx"),
    "(app)/settings/account.tsx": owner("_app/settings.account.tsx"),
    "(app)/accounts.tsx": owner("_app/settings.accounts.tsx"),
    "(app)/add-account.tsx": owner(),
    "(app)/create-account.tsx": owner(),
    "(app)/settings/profile.tsx": owner("_app/settings.profile.tsx"),
    "(app)/settings/security.tsx": owner("_app/settings.security.index.tsx"),
    "(app)/settings/profile-book.tsx": owner("_app/settings.profile.tsx"),
    "(app)/settings/security-log.tsx": owner("_app/settings.security.log.tsx"),
    "(app)/settings/device-login.tsx": owner("_app/settings.security.device.tsx"),
    "(app)/settings/connections.tsx": owner("_app/settings.connections.index.tsx"),
    "(app)/settings/connection-callback.tsx": owner(
      "_app/settings.connections.callback.$provider.tsx",
    ),
    "(app)/settings/totp.tsx": owner(undefined, { secure: true }),
    "(app)/settings/privacy.tsx": owner("_app/settings.privacy.index.tsx"),
    "(app)/settings/blocked.tsx": owner("_app/settings.privacy.blocked.tsx"),
    "(app)/settings/follows.tsx": owner("_app/settings.follows.tsx"),
    "(app)/settings/chat-ai.tsx": owner("_app/settings.chat-ai.tsx"),
    "(app)/settings/comments.tsx": owner("_app/settings.comments.tsx"),
    "(app)/settings/appearance.tsx": owner("_app/settings.appearance.index.tsx"),
    "(app)/settings/data.tsx": owner("_app/settings.data.tsx"),
    "(app)/settings/notes.tsx": owner("_app/settings.notes.tsx"),
    "(app)/settings/reactions.tsx": owner("_app/settings.reactions.tsx"),
    "(app)/settings/federation.tsx": owner("_app/settings.federation.tsx"),
    "(app)/settings/import.tsx": owner("_app/settings.import.tsx"),
    "(app)/settings/server.tsx": owner(),
    "(app)/licenses.tsx": member("_app/settings.licenses.tsx"),
    "(app)/share.tsx": member("_app/share-in.tsx", {
      note: "opened without anything shared: the chooser the system's share sheet lands on",
    }),
    "(app)/web.tsx": member("_app/settings.appearance.theme.tsx", {
      search: () => `path=${encodeURIComponent("/settings/appearance/theme")}`,
      note: "a page only the web has, in the app's web screen",
    }),
  }),

  ...area("developers", {
    "(app)/miniapps/[id].tsx": member("miniapps.$appId.tsx", {
      params: (w) => ({ id: w.dev.miniApp }),
    }),
  }),
};
