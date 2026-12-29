/**
 * Links to this instance's own things, as cards (`docs/develop/ui.md`,
 * "Links to things"): the batched loader that asks the server what a link
 * names, the query keys and the card as both apps draw it. Which links of a
 * text to ask about is `firstOwnLink` of `@tokuly/core/links`; the
 * components are each app's `LinkCard` and `TextLinkCard`. In a line of text
 * (the chat list, a reply's quote) the link is its kind and title: `namedLink`
 * makes the words, `textInLine` puts them in place of the address. A card on
 * screen keeps up with its thing through `linkCardTopic` and `changedLinkTarget`.
 * A link to another site is the card of `./site`.
 */
export { type ActedKind, actedLink } from "./actions";
export { askedDays } from "./asked-days";
export { embedOf, SITE_CARD, type SiteEmbed, type SitePlayer } from "./frame";
export { type NamedLink, namedLink, ownLinkAlone, textInLine } from "./line";
export { changedLinkTarget, linkCardTopic, linkStateKey } from "./live";
export {
  addressPreview,
  firstPreview,
  pendingPreviewQuery,
  type SiteCard,
  siteCard,
} from "./site";
export {
  type LinkCard,
  type LinkCardState,
  type LinkTargetLoader,
  linkCardOf,
  linkTargetKeys,
  linkTargetLoader,
  toLinkCard,
} from "./targets";
