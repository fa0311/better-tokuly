import type { ActedKind } from "@tokuly/core/link-cards";
import type { ComponentType } from "react";

/**
 * What can be done with a thing from its card in a conversation (`LinkCard` with `actions`): an
 * area default-exports, from `src/features/<area>/link-actions.ts`, a component for each kind of
 * its things. They stand in a room the card keeps from the start (`actedLink`), one row high, and
 * show nothing for a thing the viewer may not see. The card imports them all: load the code of one
 * with `onDemand`.
 */
export type LinkActions = Partial<Record<ActedKind, ComponentType<LinkActionsProps>>>;

export interface LinkActionsProps {
  id: string;
}

const modules = import.meta.glob<{ default: LinkActions }>("../features/*/link-actions.ts", {
  eager: true,
});

export const LINK_ACTIONS: LinkActions = Object.assign(
  {},
  ...Object.values(modules).map((module) => module.default),
);
