import type { QueryClient } from "@tanstack/react-query";

/**
 * Whom the viewer sees changed by their own doing: they blocked, unblocked, followed or unfollowed someone, a
 * friendship began or ended, or a follow they had asked for was approved. A number beside a list is as many as the
 * list has for the viewer, so numbers of content by anybody can be others now, also where nothing of that person is
 * shown.
 *
 * A feature that shows such numbers default-exports a function from
 * `src/features/<area>/relation-changed.ts` that reads them again where they stand: nothing on screen moves
 * (`docs/develop/ui.md`), so it changes numbers and adds or drops no rows of a list someone is reading.
 *
 * `forgetUser` runs it too; the friends feature and the block list call `relationChanged` for the rest.
 */
export type RelationChanged = (queryClient: QueryClient) => void;

const modules = import.meta.glob<{ default: RelationChanged }>(
  "../features/*/relation-changed.ts",
  { eager: true },
);

const CHANGES = Object.values(modules).map((module) => module.default);

/** Has every feature read again what depends on whom the viewer sees. Call it once the server has answered. */
export function relationChanged(queryClient: QueryClient): void {
  for (const changed of CHANGES) changed(queryClient);
}
