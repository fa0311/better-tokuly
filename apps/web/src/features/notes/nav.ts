import type { NavClaim } from "#/seams/nav";

/** Notes, tag pages, friends' activity, the monthly recap and collections sit under notes. */
export default {
  primary: "notes",
  paths: ["/notes", "/tag", "/activity", "/recap", "/collections"],
} satisfies NavClaim;
