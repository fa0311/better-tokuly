import type { Identity } from "@tokuly/core/identity";

/** Who a name, a face or a row shows: decided once for every app, in `@tokuly/core/identity`. */
export type {
  ChannelLike,
  Identity,
  IdentityProps,
  PersonLike,
} from "@tokuly/core/identity";

/** Where a tap on the face or the name goes; none for a deleted account. */
export function profileHref(identity: Identity | undefined) {
  if (!identity || identity.deleted || !identity.handle) return undefined;
  return identity.kind === "channel"
    ? ({ pathname: "/c/[handle]", params: { handle: identity.handle } } as const)
    : ({ pathname: "/u/[handle]", params: { handle: identity.handle } } as const);
}
