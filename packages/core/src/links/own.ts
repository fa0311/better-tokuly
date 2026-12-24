/** `host[:port]` of an address, without the root's trailing dot; "" for what is no address. */
export function hostOf(url: string): string {
  try {
    const { hostname, port } = new URL(url);
    return hostname.replace(/\.$/, "") + (port && `:${port}`);
  } catch {
    return "";
  }
}

/** The origin of a web address, its host as `hostOf` has it (`https://xn--w8j2f.com`); "" for no address. */
export function originOf(url: string): string {
  const host = /^https?:/i.test(url) && hostOf(url);
  return host ? `${new URL(url).protocol}//${host}` : "";
}

/** Whether `url` is an address of this instance (`origin`: where the app is served from). */
export function isOwnLink(url: string, origin: string): boolean {
  // The scheme does not make another site: a link typed as http:// names the same page.
  const host = /^\s*https?:/i.test(url) && hostOf(url);
  return Boolean(host) && host === hostOf(origin);
}

/** The path of an address of this instance, for the app's router (`/watch/abc?t=10`). */
export function ownLinkPath(url: string): string {
  try {
    const link = new URL(url);
    return link.pathname + link.search + link.hash;
  } catch {
    return "";
  }
}
