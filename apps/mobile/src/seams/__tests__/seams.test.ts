import { MAX_PRIMARY_ITEMS, SETTINGS_GROUPS, SUB_PAGES, settingsOf } from "@tokuly/core/navigation";
import { navLabelOf } from "#/features/navigation/destinations";
import { targetOf } from "#/features/notifications/target";
import { SERVER_URL } from "#/lib/config";
import i18n from "#/lib/i18n";
import { HUB } from "../hub";
import { screenFor } from "../links";
import { coversTabBar, SCREENS, widthOf } from "../screens";
import { rowsOf, SETTINGS_ROWS } from "../settings";
import { TABS } from "../tabs";

// The rows only name the router; no navigation is mounted here.
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

/** What the features plug in today: moving them onto the seams changed nothing a person sees. */
describe("the features on the seams", () => {
  it("the tabs: the five primary items, in the bar's order, with their counters", () => {
    expect(TABS.map((tab) => [tab.name, tab.item.badge, tab.noHeader ?? false])).toEqual([
      ["map", undefined, true],
      ["chats", "chat", false],
      ["notes", undefined, false],
      ["shorts", undefined, true],
      ["me", "notifications", false],
    ]);
    // The same five as the web (`@tokuly/core/navigation`); a sixth area is a sub-page or a hub entry.
    expect(TABS.length).toBe(MAX_PRIMARY_ITEMS);
    // Named and drawn by the navigation, as on the web.
    expect(TABS.map((tab) => [i18n.t(tab.item.label), tab.item.icon])).toEqual([
      ["マップ", "MapPinned"],
      ["チャット", "MessageCircle"],
      ["ノート", "StickyNote"],
      ["みる", "Clapperboard"],
      ["じぶん", "UserRound"],
    ]);
  });

  it("the hub and the settings", () => {
    expect(HUB.map((section) => [section.id, section.entries.map((entry) => entry.id)])).toEqual([
      ["connect", ["friends", "plans", "community", "spaces"]],
      ["fun", ["quest", "ask", "lookback", "school"]],
      ["create", ["create", "stamps"]],
      ["account", ["wallet", "settings"]],
    ]);
    // In the order and under the names of the web (`SETTINGS_PAGES`).
    const listed = SETTINGS_GROUPS.flatMap((group) => rowsOf(group.id));
    expect(listed.map((row) => [row.group, row.id])).toEqual([
      ["account", "profile"],
      ["account", "account"],
      ["account", "accounts"],
      ["account", "security"],
      ["privacy", "privacy"],
      ["privacy", "follows"],
      ["privacy", "notes-mutes"],
      ["privacy", "comments"],
      ["notifications", "notifications"],
      ["appearance", "appearance"],
      ["appearance", "reactions"],
      ["features", "chat-ai"],
      ["features", "quest"],
      ["features", "ask"],
      ["features", "school"],
      ["connections", "dev-authorized"],
      ["connections", "connections"],
      ["connections", "federation"],
      ["connections", "move"],
      ["connections", "import"],
      ["data", "data"],
      ["about", "server"],
      ["about", "decisions"],
      ["about", "dev"],
      ["about", "terms"],
      ["about", "privacyPolicy"],
      ["about", "rules"],
      ["about", "licenses"],
    ]);
    // Every setting there is, but for those that only a browser can have: none is missing in the app.
    expect(SETTINGS_ROWS.map((row) => row.id)).toEqual(settingsOf("app"));
    // What still opens the web's page.
    expect(SETTINGS_ROWS.filter((row) => row.onWeb).map((row) => row.id)).toEqual(["dev"]);
    // Every group has a row, natively or on the web.
    expect(new Set(SETTINGS_ROWS.map((row) => row.group))).toEqual(
      new Set(SETTINGS_GROUPS.map((group) => group.id)),
    );
  });

  it("the screens pushed over the tabs, each named once", () => {
    const names = SCREENS.map((screen) => screen.name).sort();
    expect(names).toEqual([
      "accounts",
      "activity",
      "add-account",
      "add-account-reset",
      "add-friend",
      "announcements/[announcementId]",
      "announcements/index",
      "ask/answer/[id]",
      "ask/flames",
      "ask/inbox",
      "ask/index",
      "ask/new-prompt",
      "ask/p/[id]",
      "ask/polls",
      "ask/prompts",
      "ask/q/[id]",
      "ask/sent",
      "ask/settings",
      "ask/u/[handle]",
      "bookmarks",
      "c/[handle]",
      "chat/[id]/index",
      "chat/[id]/info",
      "chat/[id]/media",
      "chat/[id]/pins",
      "chat/[id]/removed",
      "chat/[id]/requests",
      "chat/[id]/safety",
      "chat/[id]/search",
      "chat/calls",
      "chat/join/[code]",
      "circles/[id]",
      "circles/index",
      "clip/[id]",
      "collections/[id]",
      "collections/index",
      "communities",
      "create-account",
      "debug-ring",
      "decisions/[decisionId]",
      "decisions/index",
      "emoji/[name]",
      "emoji/index",
      "emoji/new-emoji",
      "emoji/submissions/[emojiId]",
      "emoji/submissions/index",
      "fediverse/[address]",
      "friends/follow-requests",
      "friends/index",
      "g/[handle]/events",
      "g/[handle]/index",
      "g/[handle]/manage/[section]",
      "g/[handle]/manage/index",
      "g/[handle]/members",
      "g/[handle]/new",
      "g/[handle]/t/[id]",
      "g/join/[code]",
      "here",
      "history/delete",
      "invite/[code]",
      "licenses",
      "live/[id]",
      "live/clips/new",
      "live/gifts",
      "live/index",
      "lookback/[date]",
      "lookback/index",
      "miniapps/[id]",
      "miniapps/[id]/about",
      "miniapps/index",
      "moments/friends/[momentId]",
      "moments/friends/index",
      "moments/index",
      "moments/library",
      "moments/settings",
      "new-anonymous-group",
      "new-chat",
      "new-community",
      "new-group",
      "new-secret-group",
      "news/[id]",
      "news/index",
      "news/interests",
      "news/sources",
      "notes/[id]",
      "notes/antenna/[id]",
      "notes/antennas/index",
      "notes/channel-settings/[id]",
      "notes/channels/[id]",
      "notes/channels/index",
      "notes/compose",
      "notes/drafts",
      "notes/lists/[id]",
      "notes/lists/index",
      "notes/new-channel",
      "notes/tag/[tag]",
      "notes/user/[id]",
      "notifications",
      "party/[code]",
      "pay/[id]",
      "places/[id]/edit",
      "places/[id]/index",
      "places/index",
      "places/new",
      "plans/[id]/checklist",
      "plans/[id]/comments",
      "plans/[id]/edit",
      "plans/[id]/index",
      "plans/[id]/split",
      "plans/anniversaries/[id]",
      "plans/calendar",
      "plans/countdowns/[id]",
      "plans/free",
      "plans/index",
      "plans/new",
      "plans/polls/[id]",
      "plans/polls/new",
      "playlist/[id]",
      "quest/badges/[key]",
      "quest/badges/index",
      "quest/index",
      "quest/ranking",
      "quest/settings",
      "quest/showcase",
      "quest/streaks",
      "quest/u/[handle]",
      "quest/xp",
      "recap/index",
      "room-invite/[code]",
      "scan-friend",
      "school/assignments",
      "school/days-off",
      "school/edit-assignment",
      "school/exam",
      "school/exam-form",
      "school/exam-result",
      "school/exam-subject",
      "school/exams",
      "school/friend",
      "school/friends",
      "school/index",
      "school/new-assignment",
      "school/room",
      "school/rooms",
      "school/settings",
      "school/study",
      "school/subjects",
      "school/term",
      "school/timetable",
      "search",
      "settings/account",
      "settings/appearance",
      "settings/birthdate",
      "settings/blocked",
      "settings/chat-ai",
      "settings/chat-ai-memory",
      "settings/comments",
      "settings/connected-apps",
      "settings/connection-callback",
      "settings/connections",
      "settings/data",
      "settings/device-login",
      "settings/federation",
      "settings/follows",
      "settings/group/[id]",
      "settings/import",
      "settings/index",
      "settings/move",
      "settings/muted-users",
      "settings/notes",
      "settings/notifications",
      "settings/privacy",
      "settings/profile",
      "settings/profile-book",
      "settings/reactions",
      "settings/security",
      "settings/security-log",
      "settings/server",
      "settings/theme",
      "settings/totp",
      "share",
      "share-chat",
      "share-thread",
      "shorts/mine",
      "shorts/new",
      "shorts/saved",
      "shorts/shared/[id]",
      "shorts/sound/[id]",
      "shorts/studio/[id]",
      "shorts/tag/[tag]",
      "shorts/tags",
      "shorts/watch",
      "spaces/[id]",
      "spaces/index",
      "stamps/[packId]",
      "stamps/creator/[id]",
      "stamps/index",
      "stamps/library",
      "stamps/studio/[packId]",
      "stamps/studio/index",
      "stories/[storyId]",
      "stories/archive/[storyId]",
      "stories/highlight/[highlightId]",
      "stories/highlights/edit",
      "stories/highlights/index",
      "stories/new",
      "stories/of/[userId]",
      "studio/analytics",
      "studio/channels/[id]",
      "studio/channels/new",
      "studio/index",
      "studio/live/[id]/analytics",
      "studio/live/[id]/index",
      "studio/live/index",
      "studio/live/moderation",
      "studio/live/new",
      "studio/live/overlays",
      "studio/upload",
      "studio/videos/[videoId]",
      "u/[handle]/follows",
      "u/[handle]/index",
      "vlog/[id]",
      "vlog/index",
      "vlog/new",
      "vlog/play",
      "wallet/buy",
      "wallet/earnings",
      "wallet/history",
      "wallet/index",
      "wallet/limit",
      "wallet/payouts/[payoutId]",
      "wallet/purchases/[purchaseId]",
      "wallet/purchases/index",
      "watch/[videoId]",
      "watch/channels",
      "watch/history",
      "watch/index",
      "watch/library",
      "web",
    ]);
    expect(SCREENS.find((screen) => screen.name === "new-chat")?.options?.()).toEqual({
      title: "新しいチャット",
      presentation: "modal",
    });
  });

  it("a page of the navigation is titled by the navigation, never by its own string", () => {
    // The hub's entry, the section's switcher and the page's title are one word (#1452): あそぶ opens
    // あそぶ, not 予定.
    expect(navLabelOf("plans/index")).toBe("common:nav.plans");
    // A page with a switcher is titled with its section, as on the web.
    expect(navLabelOf("notes/lists/index")).toBe("common:nav.notes");
    expect(navLabelOf("notifications")).toBe("common:nav.notifications");
    // A parent's own page takes the hub entry's name, not its first pill's.
    expect(navLabelOf("school/index")).toBe("common:nav.school");
    expect(navLabelOf("plans/[id]/index")).toBeUndefined();
    // The library is the app's page of みる's header menu, no destination of its own.
    expect(navLabelOf("watch/library")).toBeUndefined();
    const own = SCREENS.filter(
      (screen) => navLabelOf(screen.name) && "title" in (screen.options?.() ?? {}),
    );
    expect(own.map((screen) => screen.name)).toEqual([]);
  });

  it("the pages of a section are one width: its switcher stands still from page to page", () => {
    for (const [section, pages] of Object.entries(SUB_PAGES)) {
      const paths = new Set((pages ?? []).map((page) => page.path.slice(1)));
      // A camera (いまの瞬間) takes the whole window.
      const own = SCREENS.filter(
        (screen) => paths.has(screen.name.replace(/\/index$/, "")) && !coversTabBar(screen),
      );
      expect({ section, widths: [...new Set(own.map(widthOf))] }).toEqual({
        section,
        widths: own.length ? [expect.any(String)] : [],
      });
    }
  });

  it("the server's paths that have a screen here", () => {
    expect(screenFor("/chat/c1")).toBe("/chat/c1");
    const app = "0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b";
    expect(screenFor(`/miniapps/${app}?p=%2F%3Ftotal%3D3600`)).toBe(
      `/miniapps/${app}?p=%2F%3Ftotal%3D3600`,
    );
    expect(screenFor("/u/alice")).toBe("/u/alice");
    expect(screenFor("/invite/abc")).toBe("/invite/abc");
    expect(screenFor("/friends/requests")).toBe("/friends");
    expect(screenFor("/friends?tab=find")).toBe("/add-friend?tab=find");
    expect(screenFor("/map")).toBe("/map");
    expect(screenFor("/notifications")).toBe("/notifications");
    expect(screenFor("/notes/n1")).toBe("/notes/n1");
    expect(screenFor("/notes/tags/ramen")).toBe("/notes/tag/ramen");
    expect(screenFor("/shorts/s567?via=notification")).toBe("/shorts/shared/s567?via=notification");
    expect(screenFor("/shorts/new?tag=ramen")).toBe("/shorts/new?tag=ramen");
    expect(screenFor("/shorts/studio")).toBe("/shorts/mine");
    expect(screenFor("/shorts/studio/s1")).toBe("/shorts/studio/s1");
    expect(screenFor("/shorts/studio/analytics?short=s1&days=7")).toBe(
      "/studio/analytics?kind=shorts&short=s1&span=7d",
    );
    expect(screenFor("/live")).toBe("/live");
    expect(screenFor("/live/abc123")).toBe("/live/abc123");
    expect(screenFor("/live/gifts")).toBe("/live/gifts");
    expect(screenFor("/live/clips/new?stream=s1&at=90")).toBe("/live/clips/new?stream=s1&at=90");
    expect(screenFor("/plans")).toBe("/plans");
    expect(screenFor("/plans/p1")).toBe("/plans/p1");
    expect(screenFor("/plans/free")).toBe("/plans/free");
    expect(screenFor("/plans/calendar")).toBe("/plans/calendar");
    expect(screenFor("/plans/polls/abc")).toBe("/plans/polls/abc");
    expect(screenFor("/plans/polls/new")).toBe("/plans/polls/new");
    expect(screenFor("/plans/countdowns/c1")).toBe("/plans/countdowns/c1");
    expect(screenFor("/plans/anniversaries/a1")).toBe("/plans/anniversaries/a1");
    expect(screenFor("/plans/countdowns")).toBe(
      `/web?path=${encodeURIComponent("/plans/countdowns")}`,
    );
    expect(screenFor("/quest")).toBe("/quest");
    expect(screenFor("/quest/badges/chatter_gold")).toBe("/quest/badges/chatter_gold");
    expect(screenFor("/quest/streaks")).toBe("/quest/streaks");
    expect(screenFor("/quest/guide")).toBe(`/web?path=${encodeURIComponent("/quest/guide")}`);
    expect(screenFor("/settings/group/privacy")).toBe("/settings/group/privacy");
    expect(screenFor("/settings/privacy")).toBe("/settings/privacy");
    expect(screenFor("/settings/privacy/blocked")).toBe("/settings/blocked");
    expect(screenFor("/settings/accounts")).toBe("/accounts");
    expect(screenFor("/settings/birthdate")).toBe("/settings/birthdate");
    expect(screenFor("/settings/federation")).toBe("/settings/federation");
    expect(screenFor("/settings/import")).toBe("/settings/import");
    expect(screenFor("/settings/licenses")).toBe("/licenses");
    expect(screenFor("/shorts/saved?tab=liked")).toBe("/shorts/saved?tab=liked");
    expect(screenFor("/sound/s1")).toBe("/shorts/sound/s1");
    expect(screenFor("/tag/ramen")).toBe("/notes/tag/ramen");
    expect(screenFor("/notifications/settings")).toBe("/settings/notifications");
    expect(screenFor("/settings/deck")).toBe(`/web?path=${encodeURIComponent("/settings/deck")}`);
    expect(screenFor("/wallet")).toBe("/wallet");
    expect(screenFor("/wallet/history")).toBe("/wallet/history");
    expect(screenFor("/wallet/buy")).toBe("/wallet/buy");
    expect(screenFor("/wallet/purchases/p1?proof=x")).toBe("/wallet/purchases/p1?proof=x");
    expect(screenFor("/wallet/limit")).toBe("/wallet/limit");
    expect(screenFor("/wallet/earnings")).toBe("/wallet/earnings");
    expect(screenFor("/wallet/payouts/p1")).toBe("/wallet/payouts/p1");
    // What only the web has opens in the app's web view, signed in.
    expect(screenFor("/developers")).toBe(`/web?path=${encodeURIComponent("/developers")}`);
    expect(screenFor("/notes/channels")).toBe("/notes/channels");
    expect(screenFor("/notes/channels/c1")).toBe("/notes/channels/c1");
    expect(screenFor("/notes/antennas")).toBe("/notes/antennas");
    // What no feature claims opens on the web.
    expect(screenFor("/login")).toBeNull();
    expect(targetOf("/chat/c1?m=5")).toEqual({ type: "screen", href: "/chat/c1?m=5" });
    expect(targetOf("/login")).toEqual({ type: "web", url: `${SERVER_URL}/login` });
  });

  it("keep the link's query and fragment", () => {
    expect(screenFor("/watch/abc123?t=90")).toBe("/watch/abc123?t=90");
    expect(screenFor("/notes/n1?comment=c9#c9")).toBe("/notes/n1?comment=c9#c9");
    expect(screenFor("/notifications?tab=mentions")).toBe("/notifications?tab=mentions");
    // The web view opens the whole link, its query and fragment included.
    expect(screenFor("/developers?tab=goal#top")).toBe(
      `/web?path=${encodeURIComponent("/developers?tab=goal#top")}`,
    );
    // A page a feature leaves to the web keeps them inside the page's own path, like any web-only one.
    expect(screenFor("/communities/c1/roles?tab=mine#top")).toBe(
      `/web?path=${encodeURIComponent("/communities/c1/roles?tab=mine#top")}`,
    );
    expect(screenFor("/developers?tab=chat")).toBe(
      `/web?path=${encodeURIComponent("/developers?tab=chat")}`,
    );
    // The page the web view opens is the link's, never one its query names.
    expect(screenFor("/developers?path=/settings")).toBe(
      `/web?path=${encodeURIComponent("/developers?path=/settings")}`,
    );
    expect(screenFor("/live/abc123?t=90")).toBe("/live/abc123?t=90");
    expect(screenFor("/login?next=/map")).toBeNull();
    expect(targetOf("/watch/abc123?t=90")).toEqual({ type: "screen", href: "/watch/abc123?t=90" });
  });
});
