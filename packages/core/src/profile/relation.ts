import { identity } from "@tokuly/api";

/**
 * What ties the viewer to a person, a channel or a community, and how: becoming friends,
 * following, subscribing, joining. Both apps draw it with their `RelationButton`
 * (`docs/develop/ui.md`).
 */
export type RelationKind = "friend" | "follow" | "subscribe" | "join";

/**
 * Where that tie stands: `none` (not yet), `requested` (asked, waiting for the other side),
 * `active` (friends, following, subscribed, a member) and `mutual` (both ways: following someone
 * who follows back).
 */
export type RelationState = "none" | "requested" | "active" | "mutual";

/**
 * The words of a tie in a state (`common:relation.*`), for the button, a toast or a label.
 * `reverse`: the other side already reached out (承認する, フォローバック), or, for a community,
 * joining is asked for rather than done (参加を申請).
 */
export function relationLabel(
  t: (key: string) => string,
  kind: RelationKind,
  state: RelationState,
  reverse?: boolean,
): string {
  if (state === "none") {
    if (reverse) return t(`relation.${kind}.${kind === "join" ? "ask" : "reverse"}`);
    return t(`relation.${kind}.none`);
  }
  if (state === "mutual" && kind === "follow") return t("relation.follow.mutual");
  if (state === "requested" && (kind === "friend" || kind === "follow" || kind === "join"))
    return t(`relation.${kind}.requested`);
  return t(`relation.${kind}.active`);
}

/** A friendship as the button's state; nothing for the viewer themselves and across a block. */
export function friendState(relationship: identity.Relationship): RelationState | undefined {
  switch (relationship) {
    case identity.Relationship.FRIENDS:
      return "active";
    case identity.Relationship.REQUEST_SENT:
      return "requested";
    case identity.Relationship.NONE:
    case identity.Relationship.REQUEST_RECEIVED:
      return "none";
    default:
      return undefined;
  }
}
