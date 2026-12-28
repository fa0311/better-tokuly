// From its own file: a card on the map would bring the link finder along through the index.
import { ownLinkPath } from "../links/own";

/** The kinds of things whose card in a conversation carries what can be done with them. */
export type ActedKind = "plan";

/**
 * Which of them a link names by its address alone, so that a card has the room of its actions from
 * the start, before the server says what the link is.
 */
export function actedLink(url: string): ActedKind | undefined {
  const path = ownLinkPath(url).split(/[?#]/)[0] ?? "";
  // The second is where a community's plan was when it was an event.
  return /^\/plans\/[0-9a-f]{8}-[0-9a-f-]{27}$/.test(path) ||
    /^\/g\/[^/]+\/events\/[^/]+$/.test(path)
    ? "plan"
    : undefined;
}
