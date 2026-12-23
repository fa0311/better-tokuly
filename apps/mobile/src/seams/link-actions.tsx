import type { ActedKind } from "@tokuly/core/link-cards";
import type { ComponentType } from "react";
import linkActions from "#/generated/seams/link-actions";

/**
 * What can be done with a thing from its card in a conversation (`LinkCard` with `actions`), as the
 * web's seam of the same name: an area default-exports, from
 * `src/features/<area>/link-actions.tsx`, a component for each kind of its things. They stand in a
 * room the card keeps from the start (`actedLink`), one row high, and show nothing for a thing the
 * viewer may not see.
 */
export type LinkActions = Partial<Record<ActedKind, ComponentType<LinkActionsProps>>>;

export interface LinkActionsProps {
  id: string;
}

export const LINK_ACTIONS: LinkActions = Object.assign({}, ...linkActions);
