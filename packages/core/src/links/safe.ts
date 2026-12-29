/**
 * Where an address in a text somebody wrote as Markdown may lead: the web, mail or a page of this server. Any
 * other (`javascript:`, an app's own scheme, `//elsewhere`) is none, and what it labelled stays text.
 */
export function safeHref(url: string): string | undefined {
  const trimmed = url.trim();
  return /^(https?:\/\/|mailto:|\/(?!\/))/i.test(trimmed) ? trimmed : undefined;
}

/** Where a picture in such a text may load from: the web or this server. */
export function safeImageSrc(url: string): string | undefined {
  const trimmed = url.trim();
  return /^(https?:\/\/|\/(?!\/))/i.test(trimmed) ? trimmed : undefined;
}
