import { appUrl } from "@tokuly/core/links/app";
import PUBLISHED from "@tokuly/core/pages/published.json";
import { targetOf } from "#/features/notifications/target";
import { incomingRoute } from "#/features/web/incoming";
import { webScreenHref } from "#/features/web/web-href";
import { SERVER_URL } from "#/lib/config";

// The targets only name the routes; no navigation is mounted here.
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

/**
 * Pages whose ID is a UUID, which their screens hold it to. The list fills in letters that show
 * what a path may carry (`aB3-x_9`), so these get an ID as theirs are.
 */
const UUID_PAGES = ["/miniapps/{id}", "/moments/{id}", "/vlog/{id}"];
const UUID = "0190a1b2-0000-7000-8000-000000000001";

const exampleOf = ({ template, example }: (typeof PUBLISHED)[number]) =>
  UUID_PAGES.includes(template) ? template.replace("{id}", UUID) : example;

/**
 * Where the app opens an address: a screen, or the web page in the app (its web view; for a path no
 * feature claims, the in-app browser).
 */
function opens(address: string): "screen" | "web view" | "browser" | "nothing" {
  const target = targetOf(address);
  if (!target) return "nothing";
  if (target.type === "web") return "browser";
  return /^\/web\?/.test(target.href) ? "web view" : "screen";
}

const PAGES = PUBLISHED.filter((page) => !page.webOnly);

describe("every address the server publishes", () => {
  it.each(PAGES.map((page) => [page.template, exampleOf(page)]))("%s opens", (_, address) => {
    expect(opens(address)).not.toBe("nothing");
    const target = targetOf(address);
    // On the web it is the same page, not a rewritten one.
    if (target?.type === "web") expect(target.url).toBe(`${SERVER_URL}${address}`);
  });

  it.each(PAGES.flatMap((page) => (page.atComment ? [[page.template, page] as const] : [])))(
    "%s opens at a comment, on the same screen",
    (_, page) => {
      const comment = page.atComment?.slice(page.example.length) ?? "";
      expect(comment).toMatch(/^\?comment=/);
      const plain = targetOf(exampleOf(page));
      expect(plain?.type).toBe("screen");
      expect(targetOf(`${exampleOf(page)}${comment}`)).toEqual({
        type: "screen",
        href: `${plain?.type === "screen" ? plain.href : ""}${comment}`,
      });
    },
  );

  it.each(PAGES.map((page) => [page.template, exampleOf(page)]))(
    "%s is one page, whether the phone or the web's 「アプリで開く」 hands it over",
    (_, address) => {
      const server = incomingRoute(`https://tokuly.example${address}`, "https://tokuly.example");
      const app = incomingRoute(appUrl(address));
      // What no screen is for: the router, and `+not-found`, read it by the same path.
      if (app === appUrl(address)) expect([address, webScreenHref(address)]).toContain(server);
      else expect(app).toBe(server);
    },
  );

  it("opens where this table says: a change here is one a person sees", () => {
    expect(
      Object.fromEntries(PAGES.map((page) => [page.template, opens(exampleOf(page))])),
    ).toMatchInlineSnapshot(`
     {
       "/": "browser",
       "/admin": "web view",
       "/admin/chat-ai": "web view",
       "/announcements/{id}": "screen",
       "/ask": "screen",
       "/ask/flames": "screen",
       "/ask/inbox": "screen",
       "/ask/polls": "screen",
       "/ask/prompts/{id}": "screen",
       "/ask/q/{id}": "screen",
       "/ask/u/{handle}": "screen",
       "/c/{id}": "screen",
       "/chat": "screen",
       "/chat/{id}": "screen",
       "/chat/{id}{?message}": "screen",
       "/clip/{id}": "screen",
       "/collections/{id}": "screen",
       "/communities{?member}": "screen",
       "/decisions/{id}": "screen",
       "/developers": "web view",
       "/developers/apps/{id}": "web view",
       "/developers/authorized": "screen",
       "/developers/bots": "web view",
       "/developers/bots/{id}": "web view",
       "/developers/tokens": "web view",
       "/developers/webhooks/{id}": "web view",
       "/emoji/submissions": "screen",
       "/emoji/{id}": "screen",
       "/emoji{?author}": "screen",
       "/fediverse/{+address}": "screen",
       "/footprints": "screen",
       "/friends/follow-requests": "screen",
       "/friends?tab=find": "screen",
       "/g/{handle}": "screen",
       "/g/{handle}/events/{event}": "screen",
       "/g/{handle}/manage/log": "screen",
       "/g/{handle}/manage/queue": "screen",
       "/g/{handle}/manage/requests": "screen",
       "/g/{handle}/t/{thread}": "screen",
       "/g/{handle}/t/{thread}{?reply}": "screen",
       "/join/group/{id}": "screen",
       "/join/room/{id}": "screen",
       "/join/{code}": "screen",
       "/live/{id}": "screen",
       "/map": "screen",
       "/map?panel=safety": "screen",
       "/map{?drop}": "screen",
       "/map{?friend}": "screen",
       "/map{?gathering}": "screen",
       "/map{?place}": "screen",
       "/map{?sos}": "screen",
       "/miniapps/{id}": "screen",
       "/moments/camera": "screen",
       "/moments/{id}": "screen",
       "/news/{id}": "screen",
       "/notes": "screen",
       "/notes/antennas/{id}": "screen",
       "/notes/channels/{id}": "screen",
       "/notes/drafts": "screen",
       "/notes/lists/{id}": "screen",
       "/notes/tags/{tag}": "screen",
       "/notes/{id}": "screen",
       "/notifications": "screen",
       "/notifications/settings": "screen",
       "/party/{id}": "screen",
       "/places/{id}": "screen",
       "/plans": "screen",
       "/plans/anniversaries/{id}": "screen",
       "/plans/countdowns/{id}": "screen",
       "/plans/free": "screen",
       "/plans/polls/{id}": "screen",
       "/plans/{id}": "screen",
       "/playlist/{id}": "screen",
       "/quest": "screen",
       "/quest/badges/{key}": "screen",
       "/quest/ranking": "screen",
       "/quest/streaks": "screen",
       "/quest/u/{handle}": "screen",
       "/recap/{period}": "screen",
       "/school/assignments": "screen",
       "/school/assignments{?assignment}": "screen",
       "/school/exams/{id}": "screen",
       "/school/rooms/{id}": "screen",
       "/school/study": "screen",
       "/school/timetable": "screen",
       "/school/timetable/{owner}": "screen",
       "/settings": "screen",
       "/settings/move": "screen",
       "/settings/security": "screen",
       "/shorts/studio/{id}": "screen",
       "/shorts/tags/{tag}": "screen",
       "/shorts/{id}": "screen",
       "/spaces/hangouts/{id}": "screen",
       "/spaces/{id}": "screen",
       "/stamps": "screen",
       "/stamps/studio": "screen",
       "/stamps/studio/{id}": "screen",
       "/stamps/{id}": "screen",
       "/stories/{id}": "screen",
       "/studio": "screen",
       "/studio/live/{id}": "screen",
       "/studio/videos/{id}": "screen",
       "/u/{handle}/followers": "screen",
       "/u/{id}": "screen",
       "/vlog/{id}": "screen",
       "/wallet": "screen",
       "/wallet/earnings": "screen",
       "/wallet/payouts/{id}": "screen",
       "/wallet/purchases/{id}": "screen",
       "/watch/{id}": "screen",
     }
    `);
  });
});
