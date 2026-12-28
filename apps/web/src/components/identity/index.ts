/**
 * How the app shows a person or a channel (`docs/develop/ui.md`, "People and other named
 * things"), under the same names as the phone app's. Each part takes `user`, `channel` or
 * `author` (its channel when it acted as one) and links to that page unless `link={false}`.
 *
 *   <UserFace author={note.author} />            // the picture
 *   <UserName user={user} />                     // the name, custom emoji, verified and bot marks
 *   <UserHandle user={user} />                   // @handle
 *   <UserRow user={user}>{button}</UserRow>      // face, name, handle, a detail; controls at the end
 *   <UserByline author={a} meta={time}>…</UserByline>  // who wrote it, at the head of a post
 *   <UserLink user={user}>…</UserLink>           // anything else that opens their page
 *   useNameOf()({ user })                        // plain text, for aria-label, toasts and t()
 */
export { UserFace, type UserFaceProps } from "./face";
export {
  type NameOf,
  nameAsGiven,
  useHandleOf,
  useHeldAccount,
  useHeldChannel,
  useIdentity,
  useNameOf,
  useNewest,
} from "./held";
export { UserLink, type UserLinkProps } from "./link";
export { BotMark, VerifiedMark } from "./marks";
export { UserHandle, UserName, type UserNameProps } from "./name";
export { RoleChip } from "./role";
export { UserByline, UserRow, type UserRowProps } from "./row";
