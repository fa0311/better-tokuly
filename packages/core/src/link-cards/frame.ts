// The size of the card of a link to another site, by its address alone. Apart from `site.ts`, which
// reads links and host names: a page keeps the card's room before it has the code that fills it.

/**
 * How large a card is, in pixels at the standard text size. `row` is every ordinary
 * link: a square picture and three lines of text (16 + 20 + 16), with room around them.
 */
export const SITE_CARD = {
  row: 80,
  /** The lines of text in it, which grow with the device's text size. */
  lines: 52,
  /** Spotify's own player in its middle size, for whatever the link is. */
  audio: 152,
  /** The width by the height of a video's frame. */
  video: 16 / 9,
} as const;

export interface SitePlayer {
  provider: "youtube" | "spotify";
  /** What its frame holds: `video` is 16:9 of the card's width, `audio` has a fixed height. */
  frame: "video" | "audio";
  /** The page of the player, loaded only once someone presses play. */
  src: string;
}

/** A known player as the server names it (`embed_provider`, `embed_id`). */
export interface SiteEmbed {
  provider: SitePlayer["provider"];
  id: string;
}

/**
 * The player an address is known to have. The server decides the same
 * (`backend/crates/media/src/link_preview/embed.rs`); both are tested with `embeds.json`.
 */
export function embedOf(url: string): SiteEmbed | undefined {
  let link: URL;
  try {
    link = new URL(url);
  } catch {
    return undefined;
  }
  const host = link.hostname
    .toLowerCase()
    .replace(/\.$/, "")
    .replace(/^www\./, "");
  const segments = link.pathname.split("/").slice(1);
  switch (host) {
    case "youtu.be":
      return youtube(segments[0]);
    case "youtube.com":
    case "m.youtube.com":
    case "music.youtube.com":
    case "youtube-nocookie.com":
      if (segments[0] === "watch") return youtube(link.searchParams.get("v"));
      return /^(shorts|embed|live|v)$/.test(segments[0] ?? "") ? youtube(segments[1]) : undefined;
    case "open.spotify.com": {
      const parts = segments.filter(Boolean);
      // Localised links carry a prefix: /intl-ja/track/…
      const [kind = "", id = ""] = parts[0]?.startsWith("intl-") ? parts.slice(1) : parts;
      return /^(track|album|playlist|episode|show|artist)$/.test(kind) &&
        /^[A-Za-z\d]{22}$/.test(id)
        ? { provider: "spotify", id: `${kind}/${id}` }
        : undefined;
    }
    default:
      return undefined;
  }
}

const youtube = (id: string | null | undefined): SiteEmbed | undefined =>
  id && /^[\w-]{11}$/.test(id) ? { provider: "youtube", id } : undefined;
