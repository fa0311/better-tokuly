import { lookbackHref } from "@tokuly/core/lookback/address";
import { recapHref } from "@tokuly/core/lookback/recap";
import type { LinkTarget } from "#/seams/links";

/** What the query of a link says under `name`. */
const asked = (link: string, name: string) =>
  link.match(new RegExp(`\\?(?:[^#]*&)?${name}=([^&#]*)`))?.[1];

/**
 * ふりかえり and the addresses its kinds had before they were one: each opens it with its kind
 * chosen. The query of a link follows it there (`?month=2026-10`).
 */
export default [
  {
    path: /^\/(?:lookback|history)\/(\d{4}-\d{2}-\d{2})\/?$/,
    screen: (match) => `/lookback/${match[1]}`,
  },
  { path: /^\/lookback\/?$/, screen: () => "/lookback" },
  { path: /^\/stories\/archive\/?$/, screen: () => lookbackHref({ kind: "story" }) },
  { path: /^\/moments\/calendar\/?$/, screen: () => lookbackHref({ kind: "moment" }) },
  {
    path: /^\/vlog\/?$/,
    screen: (_match, link) => {
      if (asked(link, "tab") !== "mine") return "/vlog";
      const day = asked(link, "day");
      return day ? `/lookback/${day}` : lookbackHref({ kind: "vlog" });
    },
  },
  {
    path: /^\/history\/?$/,
    screen: (_match, link) => {
      const tab = asked(link, "tab");
      if (tab === "stats") return recapHref({ chapter: "numbers" });
      return tab === "visits" || tab === "nights"
        ? lookbackHref({ kind: "visit", ...(tab === "nights" && { nights: true }) })
        : lookbackHref({ kind: "route" });
    },
  },
  {
    path: /^\/activity\/?$/,
    screen: (_match, link) => (asked(link, "tab") ? "/activity" : lookbackHref({ kind: "log" })),
  },
  // The recap of this month, or of the period and the chapter in its query (`?p=2026-10`)…
  { path: /^\/recap\/?$/, screen: () => "/recap" },
  // …and the address the "your recap is ready" notice carries (`/recap/2026-10`, `/recap/2026`).
  { path: /^\/recap\/([^/]+)\/?$/, screen: (match) => `/recap?p=${match[1]}` },
  // 瞬間の一年 was a page of its own; `/moments/recap` in older links of the app.
  {
    path: /^\/moments\/(recap|year)\/?$/,
    screen: () => recapHref({ p: new Date().getFullYear(), chapter: "moments" }),
  },
] satisfies LinkTarget[];
