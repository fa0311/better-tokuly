import type { media } from "@tokuly/api";

/** What a link shows of which no preview could be made: where it leads. */
export interface PlainLink {
  /** The site ("example.com"). */
  host: string;
  /** The address without its scheme. */
  address: string;
}

/**
 * The plain link of a preview that holds nothing but the link's host (the
 * server could not read the page); `undefined` for one with anything to show.
 */
export function plainLink(preview: media.LinkPreview): PlainLink | undefined {
  if (preview.title || preview.description || preview.imageUrl || preview.embedProvider)
    return undefined;
  const address = preview.url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
  return { host: preview.siteName || address.replace(/[/?#].*$/, ""), address };
}
