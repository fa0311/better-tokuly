/**
 * Links to this instance's own things, as cards (`docs/develop/ui.md`,
 * "Links to things"): the batched loader that asks the server what a link
 * names, the query keys and the card as both apps draw it. Which links of a
 * text to ask about is `firstOwnLink` of `@tokuly/core/links`; the
 * components are each app's `LinkCard` and `TextLinkCard`.
 */
export {
  type LinkCard,
  type LinkCardState,
  type LinkTargetLoader,
  linkTargetKeys,
  linkTargetLoader,
  toLinkCard,
} from "./targets";
