import type { Page } from "@playwright/test";
import { conversationOf, type World } from "../../../tools/screens/world.ts";
import { meetIs, replayIs } from "./open.ts";
import type { Renewal } from "./world.ts";

/**
 * Every screen of the web, for the screenshot gallery (`pnpm --filter @tokuly/web screens`, see
 * docs/develop/testing.md). Keyed by the route file under `src/routes`: each file is a screen (its
 * area, who looks at it, where its parameters come from in the seeded world) or says why it is
 * not one. Layouts (a route other routes render inside) are found from the route tree and need no
 * entry. `screens.test.ts` fails on a file without an entry and an entry without a file.
 */

/** Who looks at the screen: signed out, the world's main person, the main person on a thing of their own, the admin. */
export type Viewer = "guest" | "member" | "owner" | "admin";

export interface Screen {
  area: string;
  viewer: Viewer;
  /** Several shots of one route (a tab, a section): their names, each passed to `params` and `search`. */
  variants?: readonly string[];
  /** The values of the path's parameters, from the world. */
  params?: (world: World, variant: string) => Record<string, string>;
  /** A query string (without `?`). */
  search?: (world: World, variant: string) => string | undefined;
  /**
   * For a screen that moves on by itself (a story plays and closes): what shows it is there. The
   * shot is taken once that and its pictures are in view, without waiting for the network to go quiet.
   */
  ready?: string;
  /**
   * For a thing of the world that ends by itself (a watch party ends a minute after its last member
   * leaves, a payment waits 15 minutes): makes it again just before the shot, into this shot's copy of the world.
   */
  renew?: Renewal | ((variant: string) => Renewal | undefined);
  /**
   * What a person does once the screen has settled, for a state no address reaches (a press that
   * turns something on). It ends when the new state shows; the screen settles again before the shot.
   */
  act?: (page: Page, variant: string, world: World) => Promise<void>;
  /**
   * Failed requests that are the screen's own answer (a lookup that finds nothing): still written
   * down with the shot, not counted as a problem.
   */
  expectedFailures?: RegExp;
  /** Why the screen may look thin or end elsewhere, for whoever reads the gallery. */
  note?: string;
}

export interface NotAScreen {
  notAScreen: string;
}

export type Entry = Screen | NotAScreen;

/** What is made again just before this shot. */
export const renewalOf = ({ renew }: Screen, variant: string): Renewal | undefined =>
  typeof renew === "function" ? renew(variant) : renew;

export const isScreen = (entry: Entry): entry is Screen => "area" in entry;

/**
 * The seeded news feed is served from this machine, and the server fetches a site's icon only
 * from public addresses: the feed's icon is refused in every seeded world.
 */
const LOCAL_FEED_ICON = /\/media\/link-image\/icon\//;

/** The screens of one area, keyed by route file. */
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

const member = (rest: Partial<Omit<Screen, "area" | "viewer">> = {}) => ({
  viewer: "member" as const,
  ...rest,
});
const owner = (rest: Partial<Omit<Screen, "area" | "viewer">> = {}) => ({
  viewer: "owner" as const,
  ...rest,
});
const guest = (rest: Partial<Omit<Screen, "area" | "viewer">> = {}) => ({
  viewer: "guest" as const,
  ...rest,
});
const admin = (rest: Partial<Omit<Screen, "area" | "viewer">> = {}) => ({
  viewer: "admin" as const,
  ...rest,
});
const redirect = (to: string): NotAScreen => ({ notAScreen: `redirects to ${to}` });

export const WEB_SCREENS: Record<string, Entry> = {
  "__root.tsx": { notAScreen: "the document every route renders in" },
  "app-stores[.]json.ts": { notAScreen: "JSON for the store badges" },
  "legal[.]json.ts": { notAScreen: "JSON of the legal documents' versions" },
  "oembed.ts": { notAScreen: "oEmbed JSON" },
  "robots[.]txt.ts": { notAScreen: "robots.txt" },
  "[.]well-known/apple-app-site-association.ts": { notAScreen: "JSON for iOS universal links" },
  "[.]well-known/assetlinks[.]json.ts": { notAScreen: "JSON for Android app links" },
  "device.tsx": redirect("/settings/security/device"),

  ...area("start", {
    "index.tsx": guest(),
    "login.tsx": guest({
      variants: ["form", "suspended"],
      act: async (page, variant, w) => {
        if (variant !== "suspended") return;
        await page.locator('input[autocomplete~="username"]').fill(w.suspended.handle);
        await page.locator('input[type="password"]').fill(w.password);
        await page.locator('form button[type="submit"]').click();
        await page.getByTestId("decision").waitFor({ timeout: 15_000 });
      },
    }),
    "signup.tsx": guest(),
    "reset-password.tsx": guest({
      variants: ["request", "link"],
      search: (w, variant) =>
        variant === "link" ? `token=${encodeURIComponent(w.mailLinks.reset)}` : undefined,
    }),
    "verify-email.tsx": guest({
      variants: ["link", "broken"],
      search: (w, variant) =>
        variant === "link" ? `token=${encodeURIComponent(w.mailLinks.verify)}` : undefined,
    }),
    "undo-email-change.tsx": guest({
      variants: ["link", "broken"],
      search: (w, variant) =>
        variant === "link" ? `token=${encodeURIComponent(w.mailLinks.undo)}` : undefined,
    }),
    "invite.$code.tsx": guest({ params: (w) => ({ code: w.friendInviteCode }) }),
    "join.$code.tsx": guest({ params: (w) => ({ code: w.community.inviteCode }) }),
    "terms.tsx": guest(),
    "privacy.tsx": guest(),
    "rules.tsx": guest(),
    "oauth.authorize.tsx": member({
      search: (w) =>
        `response_type=code&client_id=${w.dev.clientId}&redirect_uri=${encodeURIComponent(w.dev.redirectUri)}&scope=${encodeURIComponent("identity:read notes:read")}&state=screens&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256`,
    }),
    "oauth.device.tsx": member(),
  }),

  ...area("map", {
    "_app/map.tsx": member({
      variants: [
        "first-visit",
        "sharing",
        "friend",
        "place",
        "point",
        "replay",
        "replay-loading",
        "replay-empty",
        "replay-failed",
        "meet",
        "meet-one",
        "meet-picking",
        "meet-ready",
        "meet-loading",
        "meet-places",
        "meet-empty",
        "meet-failed",
        "footprints",
        "footprints-all",
      ],
      search: (w, variant) =>
        variant === "friend"
          ? `friend=${w.friend.userId}`
          : variant === "place"
            ? `place=${w.place}`
            : variant === "point"
              ? "at=35.66123,139.70093"
              : variant.startsWith("replay")
                ? "panel=replay"
                : variant.startsWith("meet")
                  ? "panel=meet"
                  : variant === "footprints"
                    ? "footprints=me"
                    : variant === "footprints-all"
                      ? "footprints=all"
                      : undefined,
      act: async (page, variant) => {
        if (variant.startsWith("replay")) return replayIs(page, variant);
        if (variant.startsWith("meet")) return meetIs(page, variant);
        if (variant !== "sharing") return;
        await page
          .getByTestId("sharing-notice")
          .getByRole("button", { name: /オンにする|Turn on/ })
          .click();
        await page.getByTestId("own-pin").waitFor({ timeout: 15_000 });
        await page.getByTestId("happening").first().waitFor({ state: "attached", timeout: 15_000 });
      },
    }),
    "share.$token.tsx": guest({ params: (w) => ({ token: w.liveShareToken }) }),
    "_app/footprints.tsx": redirect("/map?footprints=me"),
    "_app/history.index.tsx": redirect("/lookback?kind=route"),
    "_app/history.$date.tsx": redirect("/lookback/<date>"),
    "_app/places.index.tsx": member(),
    "_app/places.new.tsx": member(),
    "_app/places.$placeId.index.tsx": member({ params: (w) => ({ placeId: w.place }) }),
    "_app/places.$placeId.edit.tsx": owner({ params: (w) => ({ placeId: w.place }) }),
  }),

  ...area("lookback", {
    "_app/lookback.index.tsx": member({
      variants: ["all", "story", "moment", "vlog", "route", "visit", "nights", "plan", "log"],
      search: (_, variant) =>
        variant === "all"
          ? undefined
          : variant === "nights"
            ? "kind=visit&nights=1"
            : `kind=${variant}`,
    }),
    "_app/lookback.$date.tsx": member({ params: (w) => ({ date: w.historyDate }) }),
    "_app/recap.tsx": member({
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
    "_app/recap_.$period.tsx": redirect("/recap?p=<period>"),
  }),

  ...area("chat", {
    "_app/chat.index.tsx": member(),
    "_app/chat.$conversationId.tsx": member({
      variants: ["direct", "group", "groupPage", "links", "upcoming", "onAir", "over"],
      params: (w, variant) => ({ conversationId: conversationOf(w, variant) }),
      search: (_w, variant) => (variant === "groupPage" ? "panel=info" : undefined),
      renew: (variant) => (variant === "onAir" || variant === "groupPage" ? "onAir" : undefined),
    }),
    "_app/chat.$conversationId_.info.tsx": redirect("/chat/<id>?panel=info"),
    "_app/chat.calls.tsx": member(),
    "join.group.$code.tsx": guest({ params: (w) => ({ code: w.chat.groupInvite.code }) }),
    "_app/circles.index.tsx": member(),
    "_app/circles.$circleId.tsx": owner({ params: (w) => ({ circleId: w.circle }) }),
  }),

  ...area("notes", {
    "_app/notes.index.tsx": member({
      variants: ["home", "following"],
      search: (_, variant) => (variant === "following" ? "tab=following" : undefined),
    }),
    "_app/notes.$noteId.tsx": member({ params: (w) => ({ noteId: w.notes.withPictures }) }),
    "_app/notes.drafts.tsx": owner(),
    "_app/notes.lists.index.tsx": owner(),
    "_app/notes.lists.$listId.tsx": owner({ params: (w) => ({ listId: w.notes.list }) }),
    "_app/notes.antennas.index.tsx": owner(),
    "_app/notes.antennas.$antennaId.tsx": owner({
      params: (w) => ({ antennaId: w.notes.antenna }),
    }),
    "_app/notes.channels.index.tsx": member(),
    "_app/notes.channels.$channelId.tsx": member({
      params: (w) => ({ channelId: w.notes.channel }),
    }),
    "_app/notes.clips.index.tsx": redirect("/bookmarks"),
    "_app/notes.clips.$clipId.tsx": redirect("/collections/<id>"),
    "_app/notes.tags.$tag.tsx": redirect("/tag/<tag>"),
    "_app/tag.$tag.tsx": member({
      variants: ["texts", "links"],
      params: (w, variant) => ({ tag: variant === "links" ? w.notes.linksTag : w.notes.tag }),
    }),
    "_app/fediverse.$address.tsx": member({
      variants: ["known", "suspended", "unknown"],
      params: (w, variant) => ({
        address:
          (variant === "known" && w.elsewhere.known) ||
          (variant === "suspended" && w.elsewhere.suspended) ||
          "nobody@fediverse.invalid",
      }),
      note: "accounts elsewhere are there when the API federates; the other server is gone by now",
      expectedFailures: /FederationService\/LookUpRemoteAccount/,
    }),
  }),

  ...area("stories", {
    "_app/stories.$storyId.tsx": member({
      variants: ["", "thing", "gone", "loading"],
      params: (w, variant) => ({
        storyId: variant === "gone" ? w.stories.gone : variant ? w.stories.thing : w.stories.friend,
      }),
      ready: '[data-testid="story-stage"] img, [data-testid="story-thing"]',
      act: async (page, variant) => {
        if (variant === "loading") {
          await page.route("**/*EngagementService/ResolveLinks", () => {});
          await page.reload();
        } else if (variant) await page.getByTestId("link-card").waitFor({ timeout: 15_000 });
      },
    }),
    "_app/stories.archive.tsx": redirect("/lookback?kind=story"),
  }),

  ...area("moments", {
    "_app/moments.index.tsx": member(),
    "_app/moments.$momentId.tsx": member({ params: (w) => ({ momentId: w.moment }) }),
    "_app/vlog.index.tsx": owner({
      variants: ["friends", "groups"],
      search: (_, variant) => (variant === "friends" ? undefined : `tab=${variant}`),
    }),
    "_app/vlog.new.tsx": owner(),
    "_app/vlog.$vlogId.tsx": owner({ params: (w) => ({ vlogId: w.vlog }) }),
    "_app/moments.calendar.tsx": redirect("/lookback?kind=moment"),
    "_app/moments.year.tsx": redirect("/recap?p=<year>&chapter=moments"),
    "_app/moments.camera.tsx": owner(),
  }),

  ...area("people", {
    "_app/me.tsx": owner(),
    "_app/u.$handle.tsx": member({
      variants: ["self", "friend", "links"],
      params: (w, variant) => ({
        handle: (variant === "self" ? w.me : variant === "links" ? w.linker : w.friend).handle,
      }),
    }),
    "_app/u_.$handle.followers.tsx": member({ params: (w) => ({ handle: w.me.handle }) }),
    "_app/u_.$handle.following.tsx": member({ params: (w) => ({ handle: w.me.handle }) }),
    "_app/u_.$handle.known-followers.tsx": member({
      params: (w) => ({ handle: w.friend.handle }),
    }),
    "_app/u_.$handle.mutuals.tsx": member({ params: (w) => ({ handle: w.friend.handle }) }),
    "_app/friends.tsx": member(),
    "_app/friends_.follow-requests.tsx": owner(),
    "_app/activity.tsx": member({ search: () => "tab=friends" }),
    "_app/search.tsx": member({
      variants: ["", "explore"],
      search: (_w, v) => (v ? "" : "q=%E3%81%95%E3%81%8F%E3%82%89"),
    }),
    "_app/bookmarks.index.tsx": owner(),
    "_app/collections.index.tsx": member({ search: (w) => `user=${w.me.handle}` }),
    "_app/collections.$collectionId.tsx": member({
      params: (w) => ({ collectionId: w.notes.collection }),
    }),
    "_app/deck.tsx": owner(),
  }),

  ...area("communities", {
    "_app/communities.index.tsx": member(),
    "_app/communities.new.tsx": member(),
    "_app/g.$handle.index.tsx": member({ params: (w) => ({ handle: w.community.handle }) }),
    "_app/g.$handle.t.$threadId.tsx": member({
      variants: ["", "links"],
      params: (w, variant) => ({
        handle: w.community.handle,
        threadId: variant ? w.community.linkThread : w.community.thread,
      }),
    }),
    "_app/g.$handle.events.$eventId.tsx": redirect("/plans/<id>"),
    "_app/g.$handle.manage.index.tsx": owner({ params: (w) => ({ handle: w.community.handle }) }),
    "_app/g.$handle.manage.$section.tsx": owner({
      variants: ["requests", "queue", "invites", "channels", "settings", "safety", "bans", "log"],
      params: (w, section) => ({ handle: w.community.handle, section }),
    }),
  }),

  ...area("plans", {
    "_app/plans.index.tsx": member(),
    "_app/plans.calendar.tsx": member(),
    "_app/plans.free.tsx": member(),
    "_app/plans.new.tsx": member(),
    "_app/plans.$planId.tsx": owner({
      variants: ["", "links", "community", "community-links"],
      params: (w, variant) => ({
        planId: {
          "": w.plans.plan,
          links: w.plans.linkPlan,
          community: w.community.plan,
          "community-links": w.community.linkPlan,
        }[variant as "" | "links" | "community" | "community-links"],
      }),
    }),
    "_app/plans.polls.new.tsx": member(),
    "_app/plans.polls.$pollId.tsx": owner({ params: (w) => ({ pollId: w.plans.poll }) }),
    "_app/plans.countdowns.$countdownId.tsx": owner({
      params: (w) => ({ countdownId: w.plans.countdown }),
    }),
    "_app/plans.anniversaries.$anniversaryId.tsx": owner({
      params: (w) => ({ anniversaryId: w.plans.anniversary }),
    }),
  }),

  ...area("watch", {
    "_app/watch.index.tsx": member(),
    "_app/watch.$videoId.tsx": member({ params: (w) => ({ videoId: w.video.video }) }),
    "_app/watch.channels.tsx": member(),
    "_app/watch.history.tsx": member(),
    "_app/watch.playlists.tsx": member(),
    "_app/c.$handle.index.tsx": member({ params: (w) => ({ handle: w.video.channelHandle }) }),
    "_app/c.$handle.$tab.tsx": member({
      variants: ["videos", "shorts", "live", "playlists", "about", "subscribers"],
      params: (w, tab) => ({ handle: w.video.channelHandle, tab }),
      note: "the main person owns the channel, so its owner-only tab shows too",
    }),
    "_app/playlist.$playlistId.tsx": member({ params: (w) => ({ playlistId: w.video.playlist }) }),
    "_app/party.$partyId.tsx": member({
      params: (w) => ({ partyId: w.video.partyCode }),
      renew: "party",
    }),
    "join.party.$code.tsx": guest({
      params: (w) => ({ code: w.video.partyCode }),
      renew: "party",
    }),
  }),

  ...area("studio", {
    "_app/studio.index.tsx": owner(),
    "_app/studio.upload.tsx": owner(),
    "_app/studio.analytics.tsx": owner(),
    "_app/studio.videos.index.tsx": owner(),
    "_app/studio.videos.$videoId.tsx": owner({ params: (w) => ({ videoId: w.video.video }) }),
    "_app/studio.channels.new.tsx": owner(),
    "_app/studio.channels.$channelId.tsx": owner({
      params: (w) => ({ channelId: w.video.channel }),
    }),
    "_app/studio.live.index.tsx": owner(),
    "_app/studio.live.moderation.tsx": owner(),
    "_app/studio.live.overlays.tsx": owner(),
    "_app/studio.live.$streamId.index.tsx": owner({
      params: (w) => ({ streamId: w.live.stream }),
    }),
    "_app/studio.live.$streamId.analytics.tsx": owner({
      params: (w) => ({ streamId: w.live.stream }),
    }),
  }),

  ...area("live", {
    "_app/live.index.tsx": member(),
    "_app/live.$streamId.tsx": member({
      variants: ["", "info"],
      params: (w) => ({ streamId: w.live.stream }),
      act: async (page, variant) => {
        // Wide screens have it beside the chat.
        const info = page.getByRole("button", {
          name: /配信の詳細をひらく|Open the stream's details/,
        });
        if (variant && (await info.isVisible())) await info.click();
      },
    }),
    "_app/live.gifts.tsx": member(),
    "_app/live.clips.new.tsx": owner({ search: (w) => `video=${w.video.video}` }),
    "_app/clip.$clipId.tsx": member({ params: (w) => ({ clipId: w.live.clip }) }),
    // Draws only what the app hands it: blank by itself.
    "overlay.preview.tsx": guest(),
    "overlay.$token.tsx": guest({ params: (w) => ({ token: w.live.overlayToken }) }),
    "embed.watch.$videoId.ts": guest({
      params: (w) => ({ videoId: w.video.videoShortId }),
      note: "the player alone, as another site frames it",
    }),
    "embed.live.$streamId.ts": guest({
      params: (w) => ({ streamId: w.live.stream }),
      note: "the player alone, as another site frames it",
    }),
    "embed.shorts.$shortId.ts": guest({
      params: (w) => ({ shortId: w.shorts.shortId }),
      note: "the player alone, as another site frames it",
    }),
  }),

  ...area("shorts", {
    "_app/shorts.index.tsx": member(),
    "_app/shorts.$shortId.tsx": member({ params: (w) => ({ shortId: w.shorts.short }) }),
    "_app/shorts.new.tsx": member(),
    "_app/shorts.saved.tsx": owner(),
    "_app/shorts.tags.index.tsx": member(),
    "_app/shorts.tags.$tag.tsx": member({ params: (w) => ({ tag: w.shorts.tag }) }),
    "_app/shorts.studio.index.tsx": owner(),
    "_app/shorts.studio.analytics.tsx": redirect("/studio/analytics?kind=shorts"),
    "_app/shorts.studio.$shortId.tsx": owner({ params: (w) => ({ shortId: w.shorts.short }) }),
    "_app/sound.$soundId.tsx": member({ params: (w) => ({ soundId: w.shorts.sound }) }),
  }),

  ...area("spaces", {
    "join.room.$code.tsx": guest({ params: (w) => ({ code: w.spaces.inviteCode }) }),
    "_app/spaces.index.tsx": member(),
    "_app/spaces.$spaceId.tsx": owner({ params: (w) => ({ spaceId: w.spaces.space }) }),
    "_app/spaces.hangouts.$hangoutId.tsx": redirect("/chat/<id>?panel=info"),
    "_app/hangouts.$hangoutId.tsx": redirect("/chat/<id>?panel=info"),
  }),

  ...area("school", {
    "_app/school.index.tsx": owner(),
    "_app/school.timetable.index.tsx": owner(),
    "_app/school.timetable.$userId.tsx": member({ params: (w) => ({ userId: w.friend.userId }) }),
    "_app/school.assignments.tsx": owner(),
    "_app/school.exams.index.tsx": owner(),
    "_app/school.exams.$examId.tsx": owner({ params: (w) => ({ examId: w.school.exam }) }),
    "_app/school.study.tsx": owner(),
    "_app/school.rooms.index.tsx": member(),
    "_app/school.rooms.$roomId.tsx": owner({ params: (w) => ({ roomId: w.school.room }) }),
    "_app/school.friends.tsx": member(),
    "_app/school.settings.tsx": owner(),
  }),

  ...area("quest", {
    "_app/quest.index.tsx": owner(),
    "_app/quest.xp.tsx": owner(),
    "_app/quest.streaks.tsx": owner(),
    "_app/quest.badges.index.tsx": owner(),
    "_app/quest.badges.$key.tsx": owner({ params: (w) => ({ key: w.questBadge }) }),
    "_app/quest.ranking.tsx": member(),
    "_app/quest.showcase.tsx": owner(),
    "_app/quest.settings.tsx": owner(),
    "_app/quest.u.$handle.tsx": member({ params: (w) => ({ handle: w.friend.handle }) }),
  }),

  ...area("wallet", {
    "_app/wallet.index.tsx": owner(),
    "_app/wallet.buy.tsx": owner(),
    "_app/wallet.history.tsx": owner(),
    "_app/wallet.limit.tsx": owner(),
    "_app/wallet.earnings.tsx": owner(),
    "_app/wallet.purchases.index.tsx": owner(),
    "_app/wallet.purchases.$purchaseId.tsx": owner({
      params: (w) => ({ purchaseId: w.wallet.purchase }),
    }),
    "_app/wallet.payouts.$payoutId.tsx": owner({ params: (w) => ({ payoutId: w.wallet.payout }) }),
  }),

  ...area("stamps", {
    "_app/stamps.index.tsx": member(),
    "_app/stamps.browse.tsx": member(),
    "_app/stamps.library.tsx": owner(),
    "_app/stamps.$packId.tsx": member({ params: (w) => ({ packId: w.stamps.pack }) }),
    "_app/stamps.creator.$userId.tsx": member({ params: (w) => ({ userId: w.stamps.creator }) }),
    "_app/stamps.studio.index.tsx": owner(),
    "_app/stamps.studio.$packId.tsx": owner({ params: (w) => ({ packId: w.stamps.draft }) }),
  }),

  ...area("emoji", {
    "_app/emoji.index.tsx": member(),
    "_app/emoji.$name.tsx": member({ params: (w) => ({ name: w.emoji.name }) }),
    "_app/emoji.my-deck.tsx": owner(),
    "_app/emoji.new-emoji.tsx": owner(),
    "_app/emoji.submissions.index.tsx": owner(),
    "_app/emoji.submissions.$emojiId.tsx": owner({
      params: (w) => ({ emojiId: w.emoji.submission }),
    }),
  }),

  ...area("news", {
    "_app/news.index.tsx": member({ expectedFailures: LOCAL_FEED_ICON }),
    "_app/news.$articleId.tsx": member({
      params: (w) => ({ articleId: w.news.article }),
      expectedFailures: LOCAL_FEED_ICON,
    }),
    "_app/news.articles.$articleId.tsx": redirect("/news/<id>"),
    "_app/news.interests.tsx": owner(),
    "_app/news.sources.tsx": owner({ expectedFailures: LOCAL_FEED_ICON }),
  }),

  ...area("ask", {
    "_app/ask.index.tsx": owner(),
    "_app/ask.inbox.tsx": owner(),
    "_app/ask.sent.tsx": owner(),
    "_app/ask.flames.tsx": owner(),
    "_app/ask.polls.tsx": owner(),
    "_app/ask.settings.tsx": owner(),
    "_app/ask.prompts.index.tsx": member(),
    "_app/ask.prompts.$promptId.tsx": member({ params: (w) => ({ promptId: w.ask.prompt }) }),
    "_app/ask.q.$questionId.tsx": owner({ params: (w) => ({ questionId: w.ask.question }) }),
    "_app/ask.u.$handle.tsx": member({ params: (w) => ({ handle: w.friend.handle }) }),
    "q.$handle.tsx": guest({ params: (w) => ({ handle: w.me.handle }) }),
  }),

  ...area("notifications", {
    "_app/notifications.index.tsx": owner(),
    "_app/notifications.settings.tsx": owner(),
    "_app/notifications.open.tsx": {
      notAScreen:
        "where a tapped system notification lands; it moves on to the notification's page",
    },
    "_app/announcements.index.tsx": member(),
    "_app/announcements.$announcementId.tsx": member({
      params: (w) => ({ announcementId: w.announcement }),
    }),
    "_app/decisions.index.tsx": owner(),
    "_app/decisions.$decisionId.tsx": owner({
      variants: ["open", "sent", "answered"],
      params: (w, variant) => ({ decisionId: w.decisions[variant as keyof typeof w.decisions] }),
    }),
  }),

  ...area("settings", {
    "_app/settings.index.tsx": owner(),
    "_app/settings.group.$groupId.tsx": owner({
      variants: [
        "account",
        "privacy",
        "notifications",
        "appearance",
        "features",
        "connections",
        "data",
        "about",
      ],
      params: (_w, groupId) => ({ groupId }),
    }),
    "_app/settings.account.tsx": owner(),
    "_app/settings.accounts.tsx": owner(),
    "_app/settings.profile.tsx": owner(),
    "_app/settings.birthdate.tsx": owner(),
    "_app/settings.profile-book.tsx": redirect("/settings/profile"),
    "_app/settings.security.index.tsx": owner(),
    "_app/settings.security.log.tsx": owner(),
    "_app/settings.security.device.tsx": owner(),
    "_app/settings.privacy.index.tsx": owner(),
    "_app/settings.privacy.blocked.tsx": owner(),
    "_app/settings.appearance.index.tsx": owner(),
    "_app/settings.appearance.theme.tsx": owner(),
    "_app/settings.notes.tsx": owner(),
    "_app/settings.comments.tsx": owner(),
    "_app/settings.reactions.tsx": owner(),
    "_app/settings.follows.tsx": owner(),
    "_app/settings.chat-ai.index.tsx": owner(),
    "_app/settings.chat-ai.memory.tsx": owner(),
    "_app/settings.deck.tsx": owner(),
    "_app/settings.federation.tsx": owner(),
    "_app/settings.move.tsx": owner(),
    "_app/settings.connections.index.tsx": owner(),
    "_app/settings.connections.callback.$provider.tsx": {
      notAScreen: "OAuth callback: finishes a connection and moves on",
    },
    "_app/settings.import.tsx": owner(),
    "_app/settings.data.tsx": owner(),
    "_app/settings.licenses.tsx": member(),
    "_app/pwa.tsx": member(),
    "_app/share-in.tsx": member({
      search: () => "text=%E3%81%93%E3%82%93%E3%81%AB%E3%81%A1%E3%81%AF",
    }),
  }),

  ...area("developers", {
    "_app/developers.index.tsx": owner(),
    "_app/developers.apps.index.tsx": owner(),
    "_app/developers.apps.$appId.tsx": owner({
      params: (w) => ({ appId: w.dev.app }),
      // An application without a mini app: the review lookup answers MINI_APP_NOT_FOUND.
      expectedFailures: /MiniAppService\/GetMiniAppReview/,
    }),
    "_app/developers.bots.index.tsx": owner(),
    "_app/developers.bots.$botId.tsx": owner({ params: (w) => ({ botId: w.dev.bot }) }),
    "_app/developers.tokens.tsx": owner(),
    "_app/developers.webhooks.index.tsx": owner(),
    "_app/developers.webhooks.$webhookId.tsx": owner({
      params: (w) => ({ webhookId: w.dev.webhook }),
    }),
    "_app/developers.authorized.tsx": owner(),
    "_app/miniapps.index.tsx": member(),
    "_app/miniapps.$appId.about.tsx": member({ params: (w) => ({ appId: w.dev.miniApp }) }),
    "miniapps.$appId.tsx": member({ params: (w) => ({ appId: w.dev.miniApp }) }),
    "pay.$id.tsx": member({ params: (w) => ({ id: w.dev.payment }), renew: "payment" }),
    "docs.api.index.tsx": guest(),
    "docs.api.$service.index.tsx": guest({
      params: () => ({ service: "tokuly.notes.v1.NoteService" }),
    }),
    "docs.api.$service.$method.tsx": guest({
      params: () => ({ service: "tokuly.notes.v1.NoteService", method: "CreateNote" }),
    }),
  }),

  ...area("admin", {
    "_app/admin.index.tsx": admin(),
    "_app/admin.users.index.tsx": admin(),
    "_app/admin.users.$userId.tsx": admin({ params: (w) => ({ userId: w.me.userId }) }),
    "_app/admin.moderation.index.tsx": admin(),
    "_app/admin.moderation.$caseId.tsx": admin({ params: (w) => ({ caseId: w.moderationCase }) }),
    "_app/admin.moderation.log.tsx": admin(),
    "_app/admin.appeals.index.tsx": admin(),
    "_app/admin.appeals.$appealId.tsx": admin({ params: (w) => ({ appealId: w.appeal }) }),
    "_app/admin.announcements.index.tsx": admin(),
    "_app/admin.announcements.new.tsx": admin(),
    "_app/admin.announcements.$announcementId.tsx": admin({
      params: (w) => ({ announcementId: w.announcement }),
    }),
    "_app/admin.audit.tsx": admin(),
    "_app/admin.badges.tsx": admin(),
    "_app/admin.blocks.tsx": admin(),
    "_app/admin.chat-ai.tsx": admin(),
    "_app/admin.dead-letters.tsx": admin(),
    "_app/admin.emoji.tsx": admin(),
    "_app/admin.federation.tsx": admin(),
    "_app/admin.flags.tsx": admin(),
    "_app/admin.mini-apps.tsx": admin(),
    "_app/admin.moments.tsx": admin(),
    "_app/admin.news.tsx": admin({ expectedFailures: LOCAL_FEED_ICON }),
    "_app/admin.search.tsx": admin(),
    "_app/admin.settings.tsx": admin(),
    "_app/admin.stamps.tsx": admin(),
    "_app/admin.wallet.tsx": admin(),
  }),
};
