/**
 * What a form was typed into never stays in an address: a password there is in the address bar, the
 * history and every log on the way. No form of the app sends itself by GET (`form-action` in
 * `lib/security-headers.ts`, `method="post"` by lint), so such an address comes from outside: an old
 * browser, a page kept from before, a hand-made link. The server reads none of it and sends the
 * browser to the same page without it, before anything else answers (`src/server.ts`).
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

/** The page to go to after signing in, itself an address of this site (`lib/redirect.ts`). */
const LEADS_ON = "redirect";

/** The page of a path as the router finds it: escapes, capitals and slashes too many do not matter. */
function pageOf(pathname: string): string {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // Not an escape: no page has such an address.
  }
  return path
    .toLowerCase()
    .replace(/^\/+/, "/")
    .replace(/(?<=.)\/+$/, "");
}

/** The path and search to go to instead of `url`, or undefined when nothing typed is in it. */
export function withoutFormFields(url: URL): string | undefined {
  const reads = FORM_PAGES[pageOf(url.pathname)];
  const search = new URLSearchParams();
  let typed = false;
  for (const [name, value] of url.searchParams) {
    if (reads ? !reads.includes(name) : SECRETS.includes(name.toLowerCase())) typed = true;
    else {
      const clean = name === LEADS_ON ? nestedWithoutFormFields(value, url.origin) : value;
      if (clean !== value) typed = true;
      search.append(name, clean);
    }
  }
  if (!typed) return undefined;
  // One slash at the start: `//host` would be another site's address.
  const path = url.pathname.replace(/^\/+/, "/");
  return search.size > 0 ? `${path}?${search}` : path;
}

/** The same for an address inside an address, which may hold a further one. */
function nestedWithoutFormFields(address: string, origin: string): string {
  if (!URL.canParse(address, origin)) return address;
  const url = new URL(address, origin);
  const clean = withoutFormFields(url);
  return clean === undefined ? address : clean + url.hash;
}
