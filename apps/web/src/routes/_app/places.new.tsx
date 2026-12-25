import { createFileRoute } from "@tanstack/react-router";
import { placeDraft } from "@tokuly/core/places";
import { useMemo } from "react";
import { NewPlaceScreen } from "#/features/places/place-editor-screen";

/** What a new place can be started from (`placeDraft` of `@tokuly/core/places` reads it). */
const PARTS = ["lat", "lng", "name", "label"] as const;
type Search = Partial<Record<(typeof PARTS)[number], string | number>>;

/** `/places/new?lat=…&lng=…&name=…&label=home|school|work`: a new place, optionally started from a spot. */
export const Route = createFileRoute("/_app/places/new")({
  validateSearch: (search: Record<string, unknown>): Search =>
    Object.fromEntries(
      PARTS.flatMap((part) => {
        const value = search[part];
        return typeof value === "string" || typeof value === "number" ? [[part, value]] : [];
      }),
    ),
  component: NewPlacePage,
});

function NewPlacePage() {
  const search = Route.useSearch();
  return <NewPlaceScreen draft={useMemo(() => placeDraft(search), [search])} />;
}
