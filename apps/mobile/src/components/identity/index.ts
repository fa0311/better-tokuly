/**
 * How the app shows a person or a channel (`docs/develop/ui.md`, "People and other named things"):
 * the same components, under the same names, as the web's `apps/web/src/components/identity`.
 * Features never print `displayName` (`lint/no-display-name.grit`).
 */
export {
  FACE_PIXELS,
  type FaceSize,
  FaceTiles,
  UserFace,
  type UserFaceProps,
} from "./face";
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
export {
  type ChannelLike,
  type Identity,
  type IdentityProps,
  type PersonLike,
  profileHref,
} from "./identity";
export { BotMark, VerifiedMark } from "./marks";
export { type NameSize, UserHandle, UserName, type UserNameProps } from "./name";
export { RoleChip } from "./role";
export { UserByline, UserRow, type UserRowProps } from "./row";
