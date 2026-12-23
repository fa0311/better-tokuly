/**
 * What a form was typed into never stays in an address: a password there is in the address bar, the
 * history and every log on the way. No form of the app sends itself by GET (`form-action` in
 * `lib/security-headers.ts`, `method="post"` by lint), so such an address comes from outside: an old
 * browser, a page kept from before, a hand-made link. The server reads none of it and sends the
 * browser to the same page without it, before anything is rendered (`src/start.ts`).
 */

/**
 * The pages with a form that the server draws or that asks for a password, and all that each reads
 * from its address (`validateSearch` of the route). Anything else there is a field of the form, the
 * mail address and the birthday as much as the password, and a field added later is dropped without
 * being named here. The names of the settings' fields (`current`, `code`) say something else elsewhere.
 */
const FORM_PAGES: Record<string, readonly string[]> = {
  "/login": ["redirect", "add"],
  "/signup": ["redirect", "add", "invite"],
  "/reset-password": ["token"],
  "/settings/account": [],
  "/settings/security": [],
  "/settings/data": [],
};

/** The secrets people type, in small letters: dropped from the address of any page, however written. */
const SECRETS: readonly string[] = ["password", "currentpassword", "newpassword", "totpcode"];

/** The page of a path as the router finds it: escapes, capitals and a slash at the end do not matter. */
function pageOf(pathname: string): string {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // Not an escape: no page has such an address.
  }
  return path.toLowerCase().replace(/(?<=.)\/+$/, "");
}

/** The path and search to go to instead of `url`, or undefined when nothing typed is in it. */
export function withoutFormFields(url: URL): string | undefined {
  const reads = FORM_PAGES[pageOf(url.pathname)];
  const typed = [...new Set(url.searchParams.keys())].filter((name) =>
    reads ? !reads.includes(name) : SECRETS.includes(name.toLowerCase()),
  );
  if (typed.length === 0) return undefined;
  const search = new URLSearchParams(url.searchParams);
  for (const name of typed) search.delete(name);
  // One slash at the start: `//host` would be another site's address.
  const path = url.pathname.replace(/^\/+/, "/");
  return search.size > 0 ? `${path}?${search}` : path;
}
