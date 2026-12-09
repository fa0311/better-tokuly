import { type Identity, type IdentityProps, identityOf } from "@tokuly/core/identity";
import i18n from "#/lib/i18n";

/** Who a name, a face or a row shows: decided once for every app, in `@tokuly/core/identity`. */
export {
  type ChannelLike,
  type Identity,
  type IdentityProps,
  identityOf,
  type PersonLike,
} from "@tokuly/core/identity";

/** Where a tap on the face or the name goes; none for a deleted account. */
export function profileHref(identity: Identity | undefined) {
  if (!identity || identity.deleted || !identity.handle) return undefined;
  return identity.kind === "channel"
    ? ({ pathname: "/c/[handle]", params: { handle: identity.handle } } as const)
    : ({ pathname: "/u/[handle]", params: { handle: identity.handle } } as const);
}

/**
 * The name as plain text, for where a component cannot go: a sentence (「〇〇さんがリノート」), an
 * accessibility label, an alert. A deleted account is named as one.
 */
export function nameOf(who: IdentityProps | undefined): string {
  const identity = who && identityOf(who);
  if (!identity) return "";
  if (identity.deleted) return i18n.t("common:identity.deleted");
  return identity.name;
}
