import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { foundPath } from "@tokuly/core/map";
import {
  type FoundPlace,
  foundPlaces,
  placeFinderQuery,
  placeKeys,
  placeQueries,
  placesAtRest,
} from "@tokuly/core/places";
import { ArrowLeft, Check, ChevronRight, LocateFixed, MapPinned, Search } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { TextField } from "#/components/ui/field";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { linkTo } from "#/features/engagement";
import { useFormatDistance } from "#/features/settings/preferences";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { placeClient } from "./api";
import { GazetteerCredit } from "./credit";
import { useKnownPosition } from "./known-position";

// The map's code is large: it loads when the first result is looked at on it.
const StaticMapPreview = onDemand(
  () => import("#/features/map").then((module) => module.StaticMapPreview),
  "notice",
  "spinner",
);

/**
 * The words of the page's last search, so that coming back from a result finds it still there. In
 * the query cache, which is emptied when the account signs out.
 */
const LAST_SEARCH_KEY = [...placeKeys.all, "last-search"] as const;

/**
 * The one way to find a place (`@tokuly/core/places`): one field and one kind of row, as the
 * app's. Without words it lists one's own places, then those around. With `onPick` a row is a
 * choice, and its map button shows where it is without leaving what is being written; without it
 * (the 「さがす」 page) a row leads to the map.
 */
export function PlaceFinder({
  onPick,
  forOthers = false,
  initialWords,
}: {
  onPick?(place: FoundPlace): void;
  /** What is picked will be read by others (a note, an event): without places only for somebody's friends. */
  forOthers?: boolean;
  /** Words to start with (`/places?tab=search&q=…`). */
  initialWords?: string;
}) {
  const { t } = useTranslation("places");
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  const page = !onPick;
  const [text, setText] = useState(
    () => initialWords || (page && queryClient.getQueryData<string>(LAST_SEARCH_KEY)) || "",
  );
  const [words, setWords] = useState(text.trim());
  const [shown, setShown] = useState<FoundPlace | null>(null);
  // The search follows the typing with a short delay.
  useEffect(() => {
    const next = text.trim();
    if (page) queryClient.setQueryData(LAST_SEARCH_KEY, next);
    const timer = setTimeout(() => setWords(next), 300);
    return () => clearTimeout(timer);
  }, [text, page, queryClient]);

  const { position, reading, locate } = useKnownPosition(true);
  const found = placeFinderQuery(placeClient, words, position);
  const search = useQuery({ ...found, enabled: found.enabled && !reading });
  const mine = useQuery(placeQueries.mine(placeClient));
  const results = search.data?.results ?? [];
  const rest = placesAtRest(mine.data?.places ?? [], results, myId, { forOthers });
  const byName = foundPlaces(results, myId, { forOthers });

  const rows = (places: readonly FoundPlace[]) => (
    <ul className="flex flex-col gap-1">
      {places.map((place, index) => (
        <FoundRow
          key={place.placeId || `${place.name}:${index}`}
          place={place}
          onPick={onPick}
          onShow={() => setShown(place)}
        />
      ))}
    </ul>
  );
  const waiting = (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-14" />
      <Skeleton className="h-14" />
    </div>
  );
  const unread = { loading: waiting, compact: !page, namespace: "places" } as const;

  const list = (): ReactNode => {
    if (words) {
      if (notRead(search)) return <NotRead query={search} {...unread} />;
      if (byName.length === 0)
        return (
          <EmptyState emoji="🔍" title={t("search.emptyTitle")} body={t("search.emptyBody")} />
        );
      return rows(byName);
    }
    if (notRead(mine)) return <NotRead query={mine} {...unread} />;
    return (
      <div className="flex flex-col gap-4">
        {rest.mine.length > 0 && <Group title={t("tabs.mine")}>{rows(rest.mine)}</Group>}
        <Group title={t("search.nearby")}>
          {reading ? (
            waiting
          ) : !position ? (
            <Button
              variant="secondary"
              size="sm"
              className="self-start"
              icon={<LocateFixed className="size-4" />}
              onClick={locate}
            >
              {t("search.nearMe")}
            </Button>
          ) : notRead(search) ? (
            <NotRead query={search} {...unread} compact />
          ) : rest.around.length > 0 ? (
            rows(rest.around)
          ) : page && rest.mine.length === 0 ? (
            <Nothing of="placesNearby" />
          ) : (
            <p className="px-3 py-2 text-sm text-ink-soft">{t("pick.none")}</p>
          )}
        </Group>
      </div>
    );
  };

  return (
    <div data-testid="place-finder">
      <TextField
        type="search"
        aria-label={t("search.label")}
        placeholder={t("search.placeholder")}
        value={text}
        maxLength={100}
        onChange={(event) => {
          setShown(null);
          setText(event.target.value);
        }}
        trailing={<Search className="mr-2 size-5 text-ink-faint" />}
      />
      {/* Over what is being written, one height whatever is found: the field stays under the finger. */}
      <div className={page ? "mt-4" : "mt-3 h-80 overflow-y-auto"}>
        {shown && onPick ? (
          <OnMap place={shown} onBack={() => setShown(null)} onPick={() => onPick(shown)} />
        ) : (
          list()
        )}
      </div>
      <GazetteerCredit className="mt-2 text-center" />
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1" aria-label={title}>
      <h3 className="px-3 text-sm font-black text-ink-soft">{title}</h3>
      {children}
    </section>
  );
}

const ROW = "flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-2xl px-3 py-2 text-left";

function FoundRow({
  place,
  onPick,
  onShow,
}: {
  place: FoundPlace;
  onPick?(place: FoundPlace): void;
  onShow(): void;
}) {
  const { t } = useTranslation(["places", "map"]);
  const formatDistance = useFormatDistance();
  const { distanceMeters, friendsVisited } = place;
  const facts = [
    place.address,
    distanceMeters === undefined ? "" : formatDistance(distanceMeters),
  ].filter(Boolean);
  const face = (
    <>
      <span
        className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-xl"
        aria-hidden
      >
        {place.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{place.name}</span>
        <span className="block min-h-[1lh] truncate text-xs text-ink-soft">
          {facts.join(" · ")}
        </span>
      </span>
      {friendsVisited.length > 0 && (
        <span
          className="flex shrink-0 -space-x-2"
          title={t("search.friendsVisited", { count: friendsVisited.length })}
        >
          {friendsVisited.slice(0, 3).map((friend) => (
            <Avatar key={friend.id} user={friend} size="xs" />
          ))}
        </span>
      )}
    </>
  );
  if (!onPick)
    return (
      <li>
        <Link {...linkTo(foundPath(place))} className={`${ROW} hover:bg-surface-2`}>
          {face}
          <ChevronRight className="size-5 shrink-0 text-ink-faint" />
        </Link>
      </li>
    );
  return (
    <li className="flex items-center rounded-2xl hover:bg-surface-2">
      <button type="button" onClick={() => onPick(place)} className={ROW}>
        {face}
      </button>
      <button
        type="button"
        aria-label={`${place.name} · ${t("map:actions.showOnMap")}`}
        title={t("map:actions.showOnMap")}
        onClick={onShow}
        className="grid size-11 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-3"
      >
        <MapPinned className="size-5" />
      </button>
    </li>
  );
}

/** One result on the map, in the list's room: to see where it is before choosing it. */
function OnMap({ place, onBack, onPick }: { place: FoundPlace; onBack(): void; onPick(): void }) {
  const { t } = useTranslation("places");
  return (
    <div className="flex h-full flex-col gap-3" data-testid="found-on-map">
      <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border-2 border-line">
        <StaticMapPreview
          lat={place.location.lat}
          lng={place.location.lng}
          label={place.name}
          className="size-full"
        />
      </div>
      <p className="truncate px-1 font-bold">
        {place.emoji} {place.name}
        <span className="ml-2 text-xs font-normal text-ink-soft">{place.address}</span>
      </p>
      <div className="flex justify-between gap-2 pb-1">
        <Button variant="ghost" icon={<ArrowLeft className="size-4" />} onClick={onBack}>
          {t("common:actions.back")}
        </Button>
        <Button icon={<Check className="size-4" />} onClick={onPick}>
          {t("pick.choose")}
        </Button>
      </div>
    </div>
  );
}

/** The finder over a form, closing with the choice. */
export function PickPlaceDialog({
  onPick,
  onClose,
  forOthers = false,
}: {
  onPick(place: FoundPlace): void;
  onClose(): void;
  forOthers?: boolean;
}) {
  const { t } = useTranslation("places");
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={t("pick.title")}>
      <PlaceFinder
        forOthers={forOthers}
        onPick={(place) => {
          onPick(place);
          onClose();
        }}
      />
    </Dialog>
  );
}
