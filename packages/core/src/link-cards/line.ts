import type { i18n as I18n } from "i18next";
import { SUBJECT_TYPE_EMOJI } from "../engagement/subjects";
import type { IdentityProps } from "../identity";
import { findLinks, isOwnLink } from "../links";
import type { LinkCard } from "./targets";

/**
 * A link to one of this instance's own things in a line of text (the chat
 * list, the line above a reply, a pinned message): what stands there in place
 * of the address, as the card stands under a whole message.
 */
export interface NamedLink {
  /** The address as the text has it. */
  url: string;
  /** What the line shows for it ("📝 ノート: …"). */
  label: string;
}

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

/**
 * The words for a link in a line, from the card the app read for it
 * (`undefined` while it is on its way): its kind and its title. Nothing for a
 * link that names no thing, which is shown as it is; one that could not be read is a link, and
 * no address, as while it is read. A thing the viewer may
 * not see, or that is gone, says only that, as its card does. `nameOf`: somebody's name as it is now.
 */
export function namedLink(
  i18n: I18n,
  url: string,
  card: LinkCard | undefined,
  nameOf: (who: IdentityProps) => string,
): NamedLink | undefined {
  const t = (key: string, options?: Record<string, unknown>) =>
    i18n.t(key, { ns: "engagement", ...options });
  if (!card || (card.status === "plain" && card.unread))
    return { url, label: `🔗 ${t("link.loading")}` };
  if (card.status === "plain") return undefined;
  if (card.status === "unavailable") return { url, label: `🫥 ${t("link.unavailable")}` };
  const kind = `${SUBJECT_TYPE_EMOJI[card.kind]} ${t(`subjects.${card.kind}`)}`;
  const person = card.kind === "user" ? card.owner : undefined;
  const title = oneLine((person && nameOf({ user: person })) || card.title);
  return { url, label: title ? t("link.line", { kind, title }) : kind };
}

/**
 * `text` on one line, with the address of `link` replaced by what it names. The lines the
 * server writes (a push, the inbox, search) say the same: `backend/crates/core/src/link_names.rs`.
 */
export function textInLine(text: string, link?: NamedLink): string {
  // By its place, not by a search: another address may begin with the same characters.
  const at = link && findLinks(text).find((found) => found.url === link.url);
  if (!link || !at) return oneLine(text);
  const before = text.slice(0, at.start);
  const after = text.slice(at.end);
  // A label glued to a word would read as part of it; brackets and marks part it already.
  return oneLine(
    [
      before,
      /[\p{L}\p{N}]$/u.test(before) && " ",
      link.label,
      /^[\p{L}\p{N}]/u.test(after) && " ",
      after,
    ]
      .filter(Boolean)
      .join(""),
  );
}

/** The own link a text is nothing but: its card then stands for the whole text, without the address. */
export function ownLinkAlone(text: string, origin: string): string | undefined {
  const trimmed = text.trim();
  const [link] = findLinks(trimmed);
  return link?.url === trimmed && isOwnLink(trimmed, origin) ? trimmed : undefined;
}
