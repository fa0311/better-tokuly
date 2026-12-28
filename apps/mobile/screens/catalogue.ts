import { conversationOf, type World } from "../../../tools/screens/world.ts";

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
const STORY_MS = 3000;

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
    "(auth)/invitation.tsx": {
      notAScreen:
        "the landing page of the invite that opened the app, signed out; it reads the waiting link, so it has no address of its own",
    },
    "elsewhere.tsx": guest(undefined, {
      search: () => `url=${encodeURIComponent("https://tokuly.example/join/aB3dE6gH9j")}`,
      note: "an invite of another Tokuly server",
    }),
    "(app)/(pages)/invite/[code].tsx": member("invite.$code.tsx", {
      params: (w) => ({ code: w.friendInviteCode }),
      note: "the main person's own invite code",
    }),
    "(app)/(pages)/g/join/[code].tsx": member("join.$code.tsx", {
      params: (w) => ({ code: w.community.inviteCode }),
    }),
  }),

  ...area("map", {
    "(app)/(pages)/(tabs)/map.tsx": member((variant) => `_app/map.tsx#${variant}`, {
      variants: ["first-visit", "replay", "meet", "footprints", "footprints-all"],
      search: (_, variant) =>
        ({
          replay: "panel=replay",
          meet: "panel=meet",
          footprints: "footprints=me",
          "footprints-all": "footprints=all",
        })[variant],
    }),
    "(app)/history/delete.tsx": owner(undefined, { search: (w) => `date=${w.historyDate}` }),
    "(app)/(pages)/places/index.tsx": member("_app/places.index.tsx"),
    "(app)/places/new.tsx": member("_app/places.new.tsx"),
    "(app)/here.tsx": member(),
    "(app)/(pages)/places/[id]/index.tsx": member("_app/places.$placeId.index.tsx", {
      params: (w) => ({ id: w.place }),
    }),
    "(app)/places/[id]/edit.tsx": owner("_app/places.$placeId.edit.tsx", {
      params: (w) => ({ id: w.place }),
    }),
  }),

  ...area("lookback", {
    "(app)/(pages)/lookback/index.tsx": member((variant) => `_app/lookback.index.tsx#${variant}`, {
      variants: ["all", "story", "moment", "vlog", "route", "visit", "nights", "plan", "log"],
      search: (_, variant) =>
        variant === "all"
          ? undefined
          : variant === "nights"
            ? "kind=visit&nights=1"
            : `kind=${variant}`,
    }),
    "(app)/(pages)/lookback/[date].tsx": member("_app/lookback.$date.tsx", {
      params: (w) => ({ date: w.historyDate }),
    }),
    "(app)/(pages)/recap/index.tsx": member((variant) => `_app/recap.tsx#${variant}`, {
      variants: ["highlights", "year", "numbers", "all-time", "moments", "moments-year"],
      search: (_, variant) =>
        ({
          year: `p=${new Date().getFullYear()}`,
          numbers: "chapter=numbers",
          "all-time": "chapter=numbers&p=all",
          moments: "chapter=moments",
          "moments-year": `chapter=moments&p=${new Date().getFullYear()}`,
        })[variant],
    }),
  }),

  ...area("chat", {
    "(app)/(pages)/(tabs)/chats.tsx": member("_app/chat.index.tsx"),
    "(app)/chat/[id]/index.tsx": member((variant) => `_app/chat.$conversationId.tsx#${variant}`, {
      variants: ["direct", "group", "links", "upcoming", "onAir", "over"],
      params: (w, variant) => ({ id: conversationOf(w, variant) }),
    }),
    "(app)/(pages)/chat/[id]/info.tsx": member(undefined, {
      params: (w) => ({ id: w.chat.group }),
    }),
    "(app)/(pages)/chat/[id]/requests.tsx": member(undefined, {
      params: (w) => ({ id: w.chat.group }),
    }),
    "(app)/(pages)/chat/[id]/removed.tsx": member(undefined, {
      params: (w) => ({ id: w.chat.group }),
    }),
    "(app)/(pages)/chat/join/[code].tsx": member("join.group.$code.tsx", {
      params: (w) => ({ code: w.chat.groupInvite.code }),
    }),
    "(app)/(pages)/chat/[id]/media.tsx": member(undefined, {
      params: (w) => ({ id: w.chat.group }),
    }),
    "(app)/(pages)/chat/[id]/pins.tsx": member(undefined, {
      params: (w) => ({ id: w.chat.group }),
    }),
    "(app)/chat/[id]/safety.tsx": member(undefined, {
      params: (w) => ({ id: w.chat.direct }),
      moving: true,
      note: "The scanner of a secret talk's safety number; the world has no secret talk.",
    }),
    "(app)/(pages)/chat/[id]/search.tsx": member(undefined, {
      params: (w) => ({ id: w.chat.group }),
    }),
    "(app)/(pages)/chat/calls.tsx": member("_app/chat.calls.tsx"),
    "(app)/new-chat.tsx": member(),
    "(app)/new-group.tsx": member(),
    "(app)/new-anonymous-group.tsx": member(),
    "(app)/new-secret-group.tsx": member(),
    "(app)/share-chat.tsx": member(undefined, {
      search: (w) => `url=${encodeURIComponent(`/notes/${w.notes.withPictures}`)}`,
    }),
    "(app)/(pages)/circles/index.tsx": member("_app/circles.index.tsx"),
    "(app)/(pages)/circles/[id].tsx": owner("_app/circles.$circleId.tsx", {
      params: (w) => ({ id: w.circle }),
    }),
  }),

  ...area("notes", {
    "(app)/(pages)/(tabs)/notes.tsx": member((variant) => `_app/notes.index.tsx#${variant}`, {
      variants: ["home", "following"],
      search: (_, variant) => (variant === "following" ? "tab=following" : undefined),
    }),
    "(app)/(pages)/notes/[id].tsx": member("_app/notes.$noteId.tsx", {
      params: (w) => ({ id: w.notes.withPictures }),
    }),
    "(app)/notes/compose.tsx": member(),
    "(app)/(pages)/notes/drafts.tsx": owner("_app/notes.drafts.tsx"),
    "(app)/(pages)/notes/lists/index.tsx": owner("_app/notes.lists.index.tsx"),
    "(app)/(pages)/notes/lists/[id].tsx": owner("_app/notes.lists.$listId.tsx", {
      params: (w) => ({ id: w.notes.list }),
    }),
    "(app)/(pages)/notes/antennas/index.tsx": owner("_app/notes.antennas.index.tsx"),
    "(app)/(pages)/notes/antenna/[id].tsx": owner("_app/notes.antennas.$antennaId.tsx", {
      params: (w) => ({ id: w.notes.antenna }),
    }),
    "(app)/(pages)/notes/channels/index.tsx": member("_app/notes.channels.index.tsx"),
    "(app)/(pages)/notes/channels/[id].tsx": member("_app/notes.channels.$channelId.tsx", {
      params: (w) => ({ id: w.notes.channel }),
    }),
    "(app)/(pages)/notes/channel-settings/[id].tsx": owner(undefined, {
      params: (w) => ({ id: w.notes.channel }),
    }),
    "(app)/notes/new-channel.tsx": member(),
    "(app)/(pages)/notes/tag/[tag].tsx": member((variant) => `_app/tag.$tag.tsx#${variant}`, {
      variants: ["texts", "links"],
      params: (w, variant) => ({ tag: variant === "links" ? w.notes.linksTag : w.notes.tag }),
    }),
    "(app)/(pages)/notes/user/[id].tsx": member(undefined, {
      params: (w) => ({ id: w.friend.userId }),
    }),
    "(app)/(pages)/fediverse/[address].tsx": member(
      (variant) => `_app/fediverse.$address.tsx#${variant}`,
      {
        variants: ["known", "suspended", "unknown"],
        params: (w, variant) => ({
          address:
            (variant === "known" && w.elsewhere.known) ||
            (variant === "suspended" && w.elsewhere.suspended) ||
            "nobody@fediverse.invalid",
        }),
        note: "accounts elsewhere are there when the API federates; the other server is gone by now",
      },
    ),
  }),

  ...area("stories", {
    "(app)/stories/of/[userId].tsx": member("_app/stories.$storyId.tsx", {
      params: (w) => ({ userId: w.friend.userId }),
      moving: true,
    }),
    "(app)/stories/[storyId].tsx": member(
      (variant) => `_app/stories.$storyId.tsx${variant && `#${variant}`}`,
      {
        variants: ["", "thing", "gone"],
        params: (w, variant) => ({
          storyId:
            variant === "gone" ? w.stories.gone : variant ? w.stories.thing : w.stories.friend,
        }),
        moving: STORY_MS,
      },
    ),
    "(app)/stories/new.tsx": member(undefined, {
      variants: ["", "thing"],
      search: (w, variant) =>
        variant ? `thing=${encodeURIComponent(w.stories.thingUrl)}` : undefined,
      moving: true,
    }),
    "(app)/stories/archive/[storyId].tsx": owner(undefined, {
      params: (w) => ({ storyId: w.stories.mine }),
      moving: STORY_MS,
    }),
    "(app)/(pages)/stories/highlights/index.tsx": owner(),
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
    "(app)/(pages)/moments/friends/index.tsx": member("_app/moments.index.tsx"),
    "(app)/(pages)/moments/friends/[momentId].tsx": member("_app/moments.$momentId.tsx", {
      params: (w) => ({ momentId: w.moment }),
    }),
    "(app)/(pages)/moments/library.tsx": owner(),
    "(app)/(pages)/moments/settings.tsx": owner(),
    "(app)/(pages)/vlog/index.tsx": member(),
    "(app)/vlog/new.tsx": owner(undefined, { moving: true }),
    "(app)/(pages)/vlog/[id].tsx": owner("_app/vlog.$vlogId.tsx", {
      params: (w) => ({ id: w.vlog }),
      moving: true,
    }),
  }),

  ...area("people", {
    "(app)/(pages)/(tabs)/me.tsx": owner("_app/me.tsx"),
    "(app)/(pages)/u/[handle]/index.tsx": member((variant) => `_app/u.$handle.tsx#${variant}`, {
      variants: ["self", "friend", "links"],
      params: (w, variant) => ({
        handle: (variant === "self" ? w.me : variant === "links" ? w.linker : w.friend).handle,
      }),
    }),
    "(app)/(pages)/u/[handle]/follows.tsx": member((tab) => `_app/u_.$handle.${tab}.tsx`, {
      variants: ["followers", "following", "mutuals", "known-followers"],
      params: (w, tab) => ({
        handle: tab === "followers" || tab === "following" ? w.me.handle : w.friend.handle,
      }),
      search: (_w, tab) => `tab=${tab}`,
    }),
    "(app)/(pages)/friends/index.tsx": member("_app/friends.tsx"),
    "(app)/(pages)/friends/follow-requests.tsx": owner("_app/friends_.follow-requests.tsx"),
    "(app)/add-friend.tsx": member(),
    "(app)/scan-friend.tsx": member(undefined, { moving: true }),
    "(app)/(pages)/activity.tsx": member("_app/activity.tsx"),
    "(app)/(pages)/search.tsx": member("_app/search.tsx", {
      search: () => "q=%E3%81%95%E3%81%8F%E3%82%89",
    }),
    "(app)/(pages)/bookmarks.tsx": owner("_app/bookmarks.index.tsx"),
    "(app)/(pages)/collections/index.tsx": member("_app/collections.index.tsx", {
      search: (w) => `user=${w.me.handle}`,
    }),
    "(app)/(pages)/collections/[id].tsx": member("_app/collections.$collectionId.tsx", {
      params: (w) => ({ id: w.notes.collection }),
    }),
  }),

  ...area("communities", {
    "(app)/(pages)/communities.tsx": member("_app/communities.index.tsx"),
    "(app)/new-community.tsx": member("_app/communities.new.tsx"),
    "(app)/(pages)/g/[handle]/index.tsx": member("_app/g.$handle.index.tsx", {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/(pages)/g/[handle]/t/[id].tsx": member(
      (variant) => `_app/g.$handle.t.$threadId.tsx${variant && `#${variant}`}`,
      {
        variants: ["", "links"],
        params: (w, variant) => ({
          handle: w.community.handle,
          id: variant ? w.community.linkThread : w.community.thread,
        }),
      },
    ),
    "(app)/(pages)/g/[handle]/e/[id].tsx": member(
      (variant) => `_app/g.$handle.events.$eventId.tsx${variant && `#${variant}`}`,
      {
        variants: ["", "links"],
        params: (w, variant) => ({
          handle: w.community.handle,
          id: variant ? w.community.linkEvent : w.community.event,
        }),
      },
    ),
    "(app)/(pages)/g/[handle]/events.tsx": member(undefined, {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/(pages)/g/[handle]/members.tsx": member(undefined, {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/g/[handle]/new.tsx": member(undefined, {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/g/[handle]/edit-event/[id].tsx": owner(undefined, {
      params: (w) => ({ handle: w.community.handle, id: w.community.event }),
    }),
    "(app)/g/[handle]/new-event.tsx": owner(undefined, {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/(pages)/g/[handle]/manage/index.tsx": owner("_app/g.$handle.manage.index.tsx", {
      params: (w) => ({ handle: w.community.handle }),
    }),
    "(app)/(pages)/g/[handle]/manage/[section].tsx": owner(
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
    "(app)/(pages)/plans/index.tsx": member("_app/plans.index.tsx"),
    "(app)/(pages)/plans/free.tsx": member("_app/plans.free.tsx"),
    "(app)/(pages)/plans/calendar.tsx": member("_app/plans.calendar.tsx"),
    "(app)/plans/new.tsx": member("_app/plans.new.tsx"),
    "(app)/(pages)/plans/[id]/index.tsx": owner(
      (variant) => `_app/plans.$planId.tsx${variant && `#${variant}`}`,
      {
        variants: ["", "links"],
        params: (w, variant) => ({ id: variant ? w.plans.linkPlan : w.plans.plan }),
      },
    ),
    "(app)/plans/[id]/edit.tsx": owner(undefined, { params: (w) => ({ id: w.plans.plan }) }),
    "(app)/(pages)/plans/[id]/checklist.tsx": owner(undefined, {
      params: (w) => ({ id: w.plans.plan }),
    }),
    "(app)/(pages)/plans/[id]/comments.tsx": owner(undefined, {
      variants: ["", "links"],
      params: (w, variant) => ({ id: variant ? w.plans.linkPlan : w.plans.plan }),
    }),
    "(app)/(pages)/plans/[id]/split.tsx": owner(undefined, {
      params: (w) => ({ id: w.plans.plan }),
    }),
    "(app)/plans/polls/new.tsx": member("_app/plans.polls.new.tsx"),
    "(app)/(pages)/plans/polls/[id].tsx": owner("_app/plans.polls.$pollId.tsx", {
      params: (w) => ({ id: w.plans.poll }),
    }),
    "(app)/(pages)/plans/countdowns/[id].tsx": owner("_app/plans.countdowns.$countdownId.tsx", {
      params: (w) => ({ id: w.plans.countdown }),
    }),
    "(app)/(pages)/plans/anniversaries/[id].tsx": owner(
      "_app/plans.anniversaries.$anniversaryId.tsx",
      {
        params: (w) => ({ id: w.plans.anniversary }),
      },
    ),
  }),

  ...area("watch", {
    "(app)/(pages)/(tabs)/shorts.tsx": member(undefined, {
      note: "the みる tab: the sections of watching in one place",
    }),
    "(app)/(pages)/watch/index.tsx": member("_app/watch.index.tsx"),
    "(app)/(pages)/watch/[videoId].tsx": member("_app/watch.$videoId.tsx", {
      params: (w) => ({ videoId: w.video.video }),
      moving: true,
    }),
    "(app)/(pages)/watch/channels.tsx": member("_app/watch.channels.tsx"),
    "(app)/(pages)/watch/history.tsx": member("_app/watch.history.tsx"),
    "(app)/(pages)/watch/library.tsx": member("_app/watch.playlists.tsx"),
    "(app)/(pages)/c/[handle].tsx": member("_app/c.$handle.index.tsx", {
      params: (w) => ({ handle: w.video.channelHandle }),
    }),
    "(app)/(pages)/playlist/[id].tsx": member("_app/playlist.$playlistId.tsx", {
      params: (w) => ({ id: w.video.playlist }),
    }),
    "(app)/party/[code].tsx": member("_app/party.$partyId.tsx", {
      params: (w) => ({ code: w.video.partyCode }),
      moving: true,
      note: PARTY,
    }),
  }),

  ...area("studio", {
    "(app)/(pages)/studio/index.tsx": owner("_app/studio.index.tsx"),
    "(app)/(pages)/studio/analytics.tsx": owner("_app/studio.analytics.tsx"),
    "(app)/(pages)/studio/channels/new.tsx": owner("_app/studio.channels.new.tsx"),
    "(app)/(pages)/studio/channels/[id].tsx": owner("_app/studio.channels.$channelId.tsx", {
      params: (w) => ({ id: w.video.channel }),
    }),
    "(app)/(pages)/studio/upload.tsx": owner("_app/studio.upload.tsx"),
    "(app)/(pages)/studio/videos/[videoId].tsx": owner("_app/studio.videos.$videoId.tsx", {
      params: (w) => ({ videoId: w.video.video }),
    }),
    "(app)/(pages)/studio/live/index.tsx": owner("_app/studio.live.index.tsx"),
    // The web's control room, before its stream exists.
    "(app)/studio/live/new.tsx": owner("_app/studio.live.$streamId.index.tsx", { moving: true }),
    "(app)/(pages)/studio/live/moderation.tsx": owner("_app/studio.live.moderation.tsx"),
    "(app)/(pages)/studio/live/overlays.tsx": owner("_app/studio.live.overlays.tsx"),
    "(app)/studio/live/[id]/index.tsx": owner("_app/studio.live.$streamId.index.tsx", {
      params: (w) => ({ id: w.live.stream }),
      moving: true,
    }),
    "(app)/(pages)/studio/live/[id]/analytics.tsx": owner(
      "_app/studio.live.$streamId.analytics.tsx",
      {
        params: (w) => ({ id: w.live.stream }),
      },
    ),
  }),

  ...area("live", {
    "(app)/(pages)/live/index.tsx": member("_app/live.index.tsx"),
    "(app)/(pages)/live/gifts.tsx": member("_app/live.gifts.tsx"),
    "(app)/(pages)/live/clips/new.tsx": owner("_app/live.clips.new.tsx", {
      search: (w) => `video=${w.video.video}`,
    }),
    "(app)/live/[id].tsx": member("_app/live.$streamId.tsx", {
      params: (w) => ({ id: w.live.stream }),
    }),
    "(app)/(pages)/clip/[id].tsx": member("_app/clip.$clipId.tsx", {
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
    "(app)/(pages)/shorts/saved.tsx": owner("_app/shorts.saved.tsx"),
    "(app)/(pages)/shorts/mine.tsx": owner("_app/shorts.studio.index.tsx"),
    "(app)/(pages)/shorts/studio/analytics.tsx": owner("_app/shorts.studio.analytics.tsx"),
    "(app)/(pages)/shorts/studio/[id].tsx": owner("_app/shorts.studio.$shortId.tsx", {
      params: (w) => ({ id: w.shorts.short }),
    }),
    "(app)/(pages)/shorts/tags.tsx": member("_app/shorts.tags.index.tsx"),
    "(app)/(pages)/shorts/tag/[tag].tsx": member("_app/shorts.tags.$tag.tsx", {
      params: (w) => ({ tag: w.shorts.tag }),
    }),
    "(app)/(pages)/shorts/sound/[id].tsx": member("_app/sound.$soundId.tsx", {
      params: (w) => ({ id: w.shorts.sound }),
    }),
  }),

  ...area("spaces", {
    "(app)/(pages)/room-invite/[code].tsx": member("join.room.$code.tsx", {
      params: (w) => ({ code: w.spaces.inviteCode }),
    }),
    "(app)/(pages)/spaces/index.tsx": member("_app/spaces.index.tsx"),
    "(app)/spaces/[id].tsx": owner("_app/spaces.$spaceId.tsx", {
      params: (w) => ({ id: w.spaces.space }),
    }),
    "(app)/spaces/hangouts/[id].tsx": owner("_app/spaces.hangouts.$hangoutId.tsx", {
      params: (w) => ({ id: w.spaces.hangout }),
    }),
  }),

  ...area("school", {
    "(app)/(pages)/school/index.tsx": owner("_app/school.index.tsx"),
    "(app)/(pages)/school/timetable.tsx": owner("_app/school.timetable.index.tsx"),
    "(app)/school/term.tsx": owner(undefined, { search: (w) => `termId=${w.school.term}` }),
    "(app)/(pages)/school/subjects.tsx": owner(),
    "(app)/(pages)/school/days-off.tsx": owner(undefined, {
      search: (w) => `termId=${w.school.term}`,
    }),
    "(app)/(pages)/school/friends.tsx": member("_app/school.friends.tsx"),
    "(app)/(pages)/school/friend.tsx": member("_app/school.timetable.$userId.tsx", {
      search: (w) => `userId=${w.friend.userId}`,
    }),
    "(app)/(pages)/school/assignments.tsx": owner("_app/school.assignments.tsx"),
    "(app)/school/new-assignment.tsx": owner(),
    "(app)/school/edit-assignment.tsx": owner(undefined, {
      search: (w) => `assignmentId=${w.school.assignment}`,
    }),
    "(app)/(pages)/school/exams.tsx": owner("_app/school.exams.index.tsx"),
    "(app)/(pages)/school/exam.tsx": owner("_app/school.exams.$examId.tsx", {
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
    "(app)/(pages)/school/study.tsx": owner("_app/school.study.tsx"),
    "(app)/(pages)/school/settings.tsx": owner("_app/school.settings.tsx"),
    "(app)/(pages)/school/rooms.tsx": member("_app/school.rooms.index.tsx"),
    "(app)/school/new-room.tsx": owner(),
    "(app)/(pages)/school/room.tsx": owner("_app/school.rooms.$roomId.tsx", {
      search: (w) => `roomId=${w.school.room}`,
    }),
  }),

  ...area("quest", {
    "(app)/(pages)/quest/index.tsx": owner("_app/quest.index.tsx"),
    "(app)/(pages)/quest/streaks.tsx": owner("_app/quest.streaks.tsx"),
    "(app)/(pages)/quest/badges/index.tsx": owner("_app/quest.badges.index.tsx"),
    "(app)/(pages)/quest/badges/[key].tsx": owner("_app/quest.badges.$key.tsx", {
      params: (w) => ({ key: w.questBadge }),
    }),
    "(app)/(pages)/quest/ranking.tsx": member("_app/quest.ranking.tsx"),
    "(app)/(pages)/quest/settings.tsx": owner("_app/quest.settings.tsx"),
    "(app)/(pages)/quest/showcase.tsx": owner("_app/quest.showcase.tsx"),
    "(app)/(pages)/quest/xp.tsx": owner("_app/quest.xp.tsx"),
    "(app)/(pages)/quest/u/[handle].tsx": member("_app/quest.u.$handle.tsx", {
      params: (w) => ({ handle: w.friend.handle }),
    }),
  }),

  ...area("wallet", {
    "(app)/(pages)/wallet/index.tsx": owner("_app/wallet.index.tsx"),
    "(app)/(pages)/wallet/buy.tsx": owner("_app/wallet.buy.tsx"),
    "(app)/(pages)/wallet/history.tsx": owner("_app/wallet.history.tsx"),
    "(app)/(pages)/wallet/limit.tsx": owner("_app/wallet.limit.tsx"),
    "(app)/(pages)/wallet/earnings.tsx": owner("_app/wallet.earnings.tsx"),
    "(app)/(pages)/wallet/payouts/[payoutId].tsx": owner("_app/wallet.payouts.$payoutId.tsx", {
      params: (w) => ({ payoutId: w.wallet.payout }),
    }),
    "(app)/(pages)/wallet/purchases/index.tsx": owner("_app/wallet.purchases.index.tsx"),
    "(app)/(pages)/wallet/purchases/[purchaseId].tsx": owner(
      "_app/wallet.purchases.$purchaseId.tsx",
      {
        params: (w) => ({ purchaseId: w.wallet.purchase }),
      },
    ),
  }),

  ...area("stamps", {
    "(app)/(pages)/stamps/index.tsx": member("_app/stamps.index.tsx"),
    "(app)/(pages)/stamps/library.tsx": owner("_app/stamps.library.tsx"),
    "(app)/(pages)/stamps/[packId].tsx": member("_app/stamps.$packId.tsx", {
      params: (w) => ({ packId: w.stamps.pack }),
    }),
    "(app)/(pages)/stamps/creator/[id].tsx": member("_app/stamps.creator.$userId.tsx", {
      params: (w) => ({ id: w.stamps.creator }),
    }),
    "(app)/(pages)/stamps/studio/index.tsx": owner("_app/stamps.studio.index.tsx"),
    "(app)/(pages)/stamps/studio/[packId].tsx": owner("_app/stamps.studio.$packId.tsx", {
      params: (w) => ({ packId: w.stamps.draft }),
    }),
  }),

  ...area("emoji", {
    "(app)/(pages)/emoji/index.tsx": member("_app/emoji.index.tsx"),
    "(app)/(pages)/emoji/[name].tsx": member("_app/emoji.$name.tsx", {
      params: (w) => ({ name: w.emoji.name }),
    }),
    "(app)/(pages)/emoji/new-emoji.tsx": owner("_app/emoji.new-emoji.tsx"),
    "(app)/(pages)/emoji/submissions/index.tsx": owner("_app/emoji.submissions.index.tsx"),
    "(app)/(pages)/emoji/submissions/[emojiId].tsx": owner("_app/emoji.submissions.$emojiId.tsx", {
      params: (w) => ({ emojiId: w.emoji.submission }),
    }),
  }),

  ...area("news", {
    "(app)/(pages)/news/index.tsx": member("_app/news.index.tsx"),
    "(app)/(pages)/news/[id].tsx": member("_app/news.$articleId.tsx", {
      params: (w) => ({ id: w.news.article }),
    }),
    "(app)/(pages)/news/interests.tsx": owner("_app/news.interests.tsx"),
    "(app)/(pages)/news/sources.tsx": owner("_app/news.sources.tsx"),
  }),

  ...area("ask", {
    "(app)/(pages)/ask/index.tsx": owner("_app/ask.index.tsx"),
    "(app)/(pages)/ask/inbox.tsx": owner("_app/ask.inbox.tsx"),
    "(app)/(pages)/ask/sent.tsx": owner("_app/ask.sent.tsx"),
    "(app)/(pages)/ask/flames.tsx": owner("_app/ask.flames.tsx"),
    "(app)/(pages)/ask/polls.tsx": owner("_app/ask.polls.tsx"),
    "(app)/(pages)/ask/settings.tsx": owner("_app/ask.settings.tsx"),
    "(app)/(pages)/ask/prompts.tsx": member("_app/ask.prompts.index.tsx"),
    "(app)/ask/new-prompt.tsx": owner(),
    "(app)/(pages)/ask/p/[id].tsx": member("_app/ask.prompts.$promptId.tsx", {
      params: (w) => ({ id: w.ask.prompt }),
    }),
    "(app)/(pages)/ask/q/[id].tsx": owner("_app/ask.q.$questionId.tsx", {
      params: (w) => ({ id: w.ask.question }),
    }),
    "(app)/ask/answer/[id].tsx": owner(undefined, { params: (w) => ({ id: w.ask.unanswered }) }),
    "(app)/(pages)/ask/u/[handle].tsx": member("_app/ask.u.$handle.tsx", {
      params: (w) => ({ handle: w.friend.handle }),
    }),
  }),

  ...area("notifications", {
    "(app)/(pages)/notifications.tsx": owner("_app/notifications.index.tsx"),
    "(app)/(pages)/settings/notifications.tsx": owner("_app/notifications.settings.tsx"),
    "(app)/(pages)/settings/muted-users.tsx": owner(),
    "(app)/(pages)/announcements/index.tsx": member("_app/announcements.index.tsx"),
    "(app)/(pages)/announcements/[announcementId].tsx": member(
      "_app/announcements.$announcementId.tsx",
      {
        params: (w) => ({ announcementId: w.announcement }),
      },
    ),
    "(app)/(pages)/decisions/index.tsx": owner("_app/decisions.index.tsx"),
    "(app)/(pages)/decisions/[decisionId].tsx": owner(
      (variant) => `_app/decisions.$decisionId.tsx#${variant}`,
      {
        variants: ["open", "sent", "answered"],
        params: (w, variant) => ({ decisionId: w.decisions[variant as keyof typeof w.decisions] }),
      },
    ),
  }),

  ...area("settings", {
    "(app)/(pages)/settings/index.tsx": owner("_app/settings.index.tsx"),
    "(app)/(pages)/settings/group/[id].tsx": owner(
      (id) => `_app/settings.group.$groupId.tsx#${id}`,
      {
        // The groups of one row open that row's page.
        variants: ["account", "privacy", "appearance", "features", "connections", "about"],
        params: (_w, id) => ({ id }),
      },
    ),
    "(app)/(pages)/settings/account.tsx": owner("_app/settings.account.tsx"),
    "(app)/(pages)/accounts.tsx": owner("_app/settings.accounts.tsx"),
    "(app)/add-account.tsx": owner(),
    "(app)/create-account.tsx": owner(),
    "(app)/(pages)/settings/profile.tsx": owner("_app/settings.profile.tsx"),
    "(app)/(pages)/settings/security.tsx": owner("_app/settings.security.index.tsx"),
    "(app)/(pages)/settings/profile-book.tsx": owner("_app/settings.profile.tsx"),
    "(app)/(pages)/settings/security-log.tsx": owner("_app/settings.security.log.tsx"),
    "(app)/(pages)/settings/device-login.tsx": owner("_app/settings.security.device.tsx"),
    "(app)/(pages)/settings/connected-apps.tsx": owner("_app/developers.authorized.tsx"),
    "(app)/(pages)/settings/connections.tsx": owner("_app/settings.connections.index.tsx"),
    "(app)/(pages)/settings/connection-callback.tsx": owner(
      "_app/settings.connections.callback.$provider.tsx",
    ),
    "(app)/settings/totp.tsx": owner(undefined, { secure: true }),
    "(app)/(pages)/settings/privacy.tsx": owner("_app/settings.privacy.index.tsx"),
    "(app)/(pages)/settings/birthdate.tsx": owner("_app/settings.birthdate.tsx"),
    "(app)/(pages)/settings/blocked.tsx": owner("_app/settings.privacy.blocked.tsx"),
    "(app)/(pages)/settings/follows.tsx": owner("_app/settings.follows.tsx"),
    "(app)/(pages)/settings/chat-ai.tsx": owner("_app/settings.chat-ai.index.tsx"),
    "(app)/(pages)/settings/chat-ai-memory.tsx": owner("_app/settings.chat-ai.memory.tsx"),
    "(app)/(pages)/settings/comments.tsx": owner("_app/settings.comments.tsx"),
    "(app)/(pages)/settings/appearance.tsx": owner("_app/settings.appearance.index.tsx"),
    "(app)/(pages)/settings/theme.tsx": owner("_app/settings.appearance.theme.tsx"),
    "(app)/(pages)/settings/data.tsx": owner("_app/settings.data.tsx"),
    "(app)/(pages)/settings/notes.tsx": owner("_app/settings.notes.tsx"),
    "(app)/(pages)/settings/reactions.tsx": owner("_app/settings.reactions.tsx"),
    "(app)/(pages)/settings/federation.tsx": owner("_app/settings.federation.tsx"),
    "(app)/(pages)/settings/move.tsx": owner("_app/settings.move.tsx"),
    "(app)/(pages)/settings/import.tsx": owner("_app/settings.import.tsx"),
    "(app)/(pages)/settings/server.tsx": owner(),
    "(app)/(pages)/licenses.tsx": member("_app/settings.licenses.tsx"),
    "(app)/share.tsx": member("_app/share-in.tsx", {
      note: "opened without anything shared: the chooser the system's share sheet lands on",
    }),
    "(app)/(pages)/web.tsx": member("_app/settings.deck.tsx", {
      search: () => `path=${encodeURIComponent("/settings/deck")}`,
      note: "a page only the web has, in the app's web screen",
    }),
  }),

  ...area("developers", {
    "(app)/(pages)/miniapps/index.tsx": member("_app/miniapps.index.tsx"),
    "(app)/(pages)/miniapps/[id]/about.tsx": member("_app/miniapps.$appId.about.tsx", {
      params: (w) => ({ id: w.dev.miniApp }),
    }),
    "(app)/miniapps/[id].tsx": member("miniapps.$appId.tsx", {
      params: (w) => ({ id: w.dev.miniApp }),
    }),
    "(app)/(pages)/pay/[id].tsx": member("pay.$id.tsx", {
      params: (w) => ({ id: w.dev.payment }),
      note: "a payment waits 15 minutes for its answer: in an older world the screen says that its time ran out",
    }),
  }),
};
