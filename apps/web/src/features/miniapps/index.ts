/**
 * What the mini-app feature shares with other features (`docs/develop/miniapps.md`).
 *
 * `<MiniAppLinkCard>` is how a link to a mini app shows: its icon and name and
 * a button that opens it, as far as the viewer may open it. `<TextMiniAppCard>` of `./text-card`
 * is that card for the first such link of a text, in a chat, in a community and on a profile, and
 * `<LinksMiniAppCard>` for a list of links. They have a file of their own, because a page of texts
 * loads the card only with the first text that needs it:
 *
 *   <TextMiniAppCard text={post.body} otherwise={<TextLinkCard text={post.body} />} />
 *
 * `<PostedMiniAppCard>` of `./posted-card` is the card a message or a post itself is (`miniAppCard`), with its buttons.
 *
 * `useMiniApp(id)` reads one mini app, for the line that names it in a chat list.
 *
 * `<MiniAppPicker>` is the store as a chat's picker: the mini app picked is
 * handed back for the chat to send (`miniAppMessage`).
 *
 * `useCommands` and `commandSuggestions` are the commands of the person's mini apps, `/name` typed in a chat.
 *
 * The page that runs a mini app is `/miniapps/<id>` (`./screen`), the staff
 * review `/admin/mini-apps`.
 */
export { useMiniApp } from "./api";
export { commandSuggestions, openCommand, useCommands } from "./commands";
export { MiniAppLinkCard } from "./link-card";
export { MiniAppPicker } from "./store-picker";
