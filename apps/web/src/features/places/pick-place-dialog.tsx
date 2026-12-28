import { useQuery } from "@tanstack/react-query";
import { type PickedPlace, placeChoices, placeQueries } from "@tokuly/core/places";
import { useDeferredValue, useEffect, useState } from "react";
import { Dialog } from "#/components/ui/dialog";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SearchField } from "#/components/ui/search-field";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { placeClient, placeKeys } from "./api";
import { GazetteerCredit } from "./credit";

/**
 * Chooses the place of something others will read (an event): the viewer's own places first, then
 * what the search finds, without the places that are only for somebody's friends.
 */
export function PickPlaceDialog({
  onPick,
  onClose,
}: {
  onPick(place: PickedPlace): void;
  onClose(): void;
}) {
  const { t } = useTranslation("places");
  const myId = useMe()?.user?.id;
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  // A search is not sent on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const mine = useQuery(placeQueries.mine(placeClient));
  const search = useQuery({
    queryKey: placeKeys.search(query, null),
    queryFn: () => placeClient().searchPlaces({ query, limit: 20 }),
    enabled: query.length > 0,
    staleTime: 60_000,
  });
  const pending = query ? search.isPending : mine.isPending;
  const choices = useDeferredValue(
    query
      ? placeChoices(search.data?.results ?? [], myId)
      : placeChoices(
          (mine.data?.places ?? []).map((place) => ({ place })),
          myId,
        ),
  );
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={t("pick.title")}>
      <SearchField
        label={t("search.label")}
        placeholder={t("search.placeholder")}
        value={text}
        maxLength={100}
        onChange={setText}
      />
      {/* One height whatever is found, so the search box stays under the finger. */}
      <div className="mt-3 h-80 overflow-y-auto">
        {pending ? (
          <Skeleton className="h-14" />
        ) : choices.length === 0 ? (
          query ? (
            <EmptyState emoji="🔍" title={t("search.emptyTitle")} body={t("search.emptyBody")} />
          ) : (
            <EmptyState emoji="🗺️" title={t("pick.none")} />
          )
        ) : (
          <ul>
            {choices.map((place, index) => (
              <li key={place.placeId || `${place.name}:${index}`}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(place);
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left hover:bg-surface-2"
                >
                  <span className="text-xl" aria-hidden>
                    {place.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{place.name}</span>
                    <span className="block min-h-[1lh] truncate text-xs text-ink-soft">
                      {place.address}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <GazetteerCredit className="mt-2 text-center" />
    </Dialog>
  );
}
