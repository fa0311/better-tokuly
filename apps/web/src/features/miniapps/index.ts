/**
 * What the mini-app feature shares with other features (`docs/develop/miniapps.md`).
 *
 * `<MiniAppLinkCard>` is how a link to a mini app shows in a chat message:
 * its icon and name and a button that opens it with the conversation it was
 * sent in, as far as the viewer may open it:
 *
 *   <MiniAppLinkCard link={readMiniAppLink(href, origin)} conversationId={id} fallback={<Preview />} />
 *
 * `useMiniApp(id)` reads one mini app, for the line that names it in a chat list.
 *
 * `<MiniAppPicker>` is the store as a chat's picker: the mini app picked is
 * handed back for the chat to send (`miniAppMessage`).
 *
 * The page that runs a mini app is `/miniapps/<id>` (`./screen`), the staff
 * review `/admin/mini-apps`.
 */
export { useMiniApp } from "./api";
export { MiniAppLinkCard } from "./link-card";
export { MiniAppPicker } from "./store-picker";
