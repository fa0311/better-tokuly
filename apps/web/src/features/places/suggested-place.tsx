import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common, geo } from "@tokuly/api";
import { labelMeta } from "@tokuly/core/places";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { DecisionPlace, useDecided } from "#/components/decided";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { placeClient, placeKeys } from "./api";

/** What a suggested place is called: by its own name, else by its kind. */
export function useSuggestedName(): (suggestion: geo.PlaceSuggestion) => string {
  const { t } = useTranslation("places");
  return (suggestion) =>
    suggestion.suggestedName || t(`labels.${labelMeta(suggestion.suggestedLabel).key}`);
}

/**
 * Places the server suggests, from frequent stays or from an import: added as a private place or put
 * away, one by one, each staying where it is once decided (`useDecided`).
 */
export function useSuggestedPlaces({
  suggestions,
  keyOf,
  addedWords,
  onAdded,
}: {
  suggestions: readonly geo.PlaceSuggestion[];
  keyOf(suggestion: geo.PlaceSuggestion): string;
  /** What stands where the buttons were once it is a place, of this name. */
  addedWords(name: string): string;
  onAdded(name: string): void;
}) {
  const queryClient = useQueryClient();
  const nameOf = useSuggestedName();
  const waiting = useDecided(suggestions, keyOf);
  const add = useMutation({
    mutationFn: (suggestion: geo.PlaceSuggestion) =>
      waiting.hold(
        placeClient().createPlace({
          name: nameOf(suggestion),
          label: suggestion.suggestedLabel || geo.PlaceLabel.CUSTOM,
          center: suggestion.center,
          visibility: common.Visibility.PRIVATE,
          suggestionId: suggestion.id,
        }),
        suggestion,
      ),
    onSuccess: ({ place }, suggestion) => {
      const name = place?.name ?? "";
      waiting.decide(suggestion, addedWords(name));
      onAdded(name);
      return queryClient.invalidateQueries({ queryKey: placeKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "places" })),
  });
  return { ...waiting, add };
}

/** One suggested place with its two answers; `said` is what was decided, in their place. */
export function SuggestedPlace({
  suggestion,
  title,
  detail,
  said,
  add,
  away,
  className,
}: {
  suggestion: geo.PlaceSuggestion;
  title: ReactNode;
  detail?: string;
  said: string | undefined;
  add: { label: string; pending: boolean; onPress(): void };
  away: { label: string; pending?: boolean; onPress(): void };
  className?: string;
}) {
  return (
    <div className={cn("p-4", className)}>
      <div className="flex items-center gap-3">
        <span className="w-9 shrink-0 text-center text-3xl leading-none" aria-hidden>
          {labelMeta(suggestion.suggestedLabel).emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="leading-snug font-black break-words">{title}</p>
          {detail && <p className="text-sm font-bold break-words opacity-75">{detail}</p>}
        </div>
      </div>
      <DecisionPlace said={said} className="mt-3 text-sm *:data-[testid=decided]:text-inherit">
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-inherit"
            disabled={away.pending}
            onClick={away.onPress}
          >
            {away.label}
          </Button>
          <Button variant="secondary" size="sm" loading={add.pending} onClick={add.onPress}>
            {add.label}
          </Button>
        </div>
      </DecisionPlace>
    </div>
  );
}
