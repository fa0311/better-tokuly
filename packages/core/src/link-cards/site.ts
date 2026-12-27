import { create, media } from "@tokuly/api";
import { shownAddress, shownName, siteName } from "../hosts";
import { findLinks } from "../links";
import type { ClientSource } from "../query";
import { embedOf, type SiteEmbed, type SitePlayer } from "./frame";

/**
 * The card of a link to another site (`docs/develop/ui.md`, "Links to things"):
 * what goes in which line of it, and which frame it has. The frame follows from
 * the address alone, so it is there with the text and has its size before the
 * site was asked, when it was read and when there is nothing to show of it; the
 * server's answer only fills it. Each app draws it in its `SiteCard`.
 */
export interface SiteCard {
  /** Where a tap leads. */
  url: string;
  state: "pending" | "none" | "card";
  /** The site: its name, or its host. */
  site: string;
  /** The page's title, or the link's path (the host of a link without one). */
  title: string;
  /** The page's description, or the address under a title; empty while there is nothing to add. */
  detail: string;
  /** The page's picture and the site's icon, on this instance (`linkPreviewImage` before loading one). */
  imageUrl: string;
  iconUrl: string;
  /** The player of a link that plays in place. */
  player?: SitePlayer;
}

/** The names of the players' sites, as the server gives them. */
const SITES: Record<SiteEmbed["provider"], string> = { youtube: "YouTube", spotify: "Spotify" };

const playerOf = (embed: SiteEmbed): SitePlayer =>
  embed.provider === "youtube"
    ? {
        provider: "youtube",
        frame: "video",
        src: `https://www.youtube-nocookie.com/embed/${embed.id}?autoplay=1&playsinline=1`,
      }
    : { provider: "spotify", frame: "audio", src: `https://open.spotify.com/embed/${embed.id}` };

export function siteCard(preview: media.LinkPreview): SiteCard {
  const { url } = preview;
  const embed = embedOf(url);
  const host = siteName(url);
  const address = shownAddress(url)
    .replace(/^https?:\/\//i, "")
    .replace(/\/$/, "");
  const path = address.replace(/^[^/?#]*/, "");
  const card = preview.state === media.LinkPreviewState.CARD;
  return {
    url,
    state: card ? "card" : preview.state === media.LinkPreviewState.PENDING ? "pending" : "none",
    // A page that gives no name has its host here, in ASCII.
    site: (card && shownName(preview.siteName)) || (embed && SITES[embed.provider]) || host,
    title: (card && preview.title) || path || host,
    detail: card ? preview.description || address : "",
    imageUrl: card ? preview.imageUrl : "",
    iconUrl: card ? preview.faviconUrl : "",
    player: embed && playerOf(embed),
  };
}

/** The longest address the server looks at (`normalize_url`). */
const LONGEST = 2048;

/** What is known of a link before anyone asked the server about it. */
export function addressPreview(
  url: string,
  state = media.LinkPreviewState.PENDING,
): media.LinkPreview | undefined {
  if (url.length > LONGEST || !URL.canParse(url)) return undefined;
  const link = new URL(url);
  link.hash = "";
  return create(media.LinkPreviewSchema, { url: link.href, siteName: siteName(url), state });
}

/** The preview of the first link in a text the server has not seen, as the server will begin it. */
export function firstPreview(text: string): media.LinkPreview | undefined {
  for (const { url } of findLinks(text)) {
    const preview = addressPreview(url);
    if (preview) return preview;
  }
  return undefined;
}

/**
 * Reads the rest of a preview that came PENDING with a text whose changes nobody pushes (a comment,
 * a bio, a plan, a community's texts). It is asked for once: what comes of it, also that there is
 * nothing to show, fills the room the card already has.
 */
export const pendingPreviewQuery = (
  client: ClientSource<typeof media.MediaService>,
  url: string,
) => ({
  queryKey: ["linkPreview", url] as const,
  queryFn: async (): Promise<media.LinkPreview | null> => {
    const plain = addressPreview(url, media.LinkPreviewState.NONE) ?? null;
    const answer = await client()
      .getLinkPreview({ url })
      .catch(() => undefined);
    return answer?.preview ?? plain;
  },
  retry: false,
  staleTime: Number.POSITIVE_INFINITY,
});
