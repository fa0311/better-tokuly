import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { geo } from "@tokuly/api";
import { staySuggestions } from "@tokuly/core/footprints";
import {
  LABELS,
  placeQueries,
  shownSuggestions,
  suggestedName,
  suggestionMark,
} from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import { FileUp, Plus } from "lucide-react";
import { useState } from "react";
import { Block } from "#/components/ui/block";
import { Held, usePlace } from "#/components/ui/held";
import { IconTile } from "#/components/ui/icon-tile";
import { LoadMore } from "#/components/ui/load-more";
import { NewLink } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { compactDuration } from "#/lib/format";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { placeClient } from "./api";
import { dismissSuggestion, readDismissed } from "./dismissed";
import { PlaceFinder } from "./place-finder";
import { PlaceRow } from "./place-row";
import { SuggestedPlace, useSuggestedPlaces } from "./suggested-place";

export type PlacesTab = "mine" | "saved" | "search";

/** `/places`: my places, the ones I saved, and the search for more. */
export function PlacesScreen({ tab, query }: { tab: PlacesTab; query: string }) {
  const { t } = useTranslation("places");
  const navigate = useNavigate();
  const go = (next: PlacesTab) =>
    void navigate({ to: "/places", search: next === "mine" ? {} : { tab: next }, replace: true });

  return (
    <Page
      title={t("common:nav.map")}
      section="map"
      oneColumn
      actions={<NewLink to="/places/new">{t("actions.add")}</NewLink>}
    >
      <Tabs
        items={[
          { value: "mine", label: t("tabs.mine") },
          { value: "saved", label: t("tabs.saved") },
          { value: "search", label: t("tabs.search") },
        ]}
        value={tab}
        onChange={(next) => go(next)}
      />

      <div className="mt-4">
        {tab === "mine" && <MyPlaces />}
        {tab === "saved" && <SavedPlaces />}
        {tab === "search" && <PlaceFinder initialWords={query} />}
      </div>
    </Page>
  );
}

function MyPlaces() {
  const { t } = useTranslation("places");
  const query = useQuery(placeQueries.mine(placeClient));
  if (notRead(query))
    return (
      <NotRead
        query={query}
        namespace="places"
        loading={
          <div className="flex flex-col gap-3">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        }
      />
    );
  const places = query.data.places;
  const custom = places.filter(
    (place) => place.label === geo.PlaceLabel.CUSTOM || place.label === geo.PlaceLabel.UNSPECIFIED,
  );

  return (
    <div className="flex flex-col gap-6">
      <Suggestions />

      <Block title={t("mine.usual")} lead={t("mine.usualBody")}>
        <ul className="flex flex-col gap-3">
          {([geo.PlaceLabel.HOME, geo.PlaceLabel.SCHOOL, geo.PlaceLabel.WORK] as const).map(
            (label) => {
              const place = places.find((candidate) => candidate.label === label);
              const meta = LABELS[label];
              return (
                <li key={label}>
                  {place ? (
                    <PlaceRow place={place} />
                  ) : (
                    <Link
                      to="/places/new"
                      search={{ label: meta.key }}
                      className="pressable flex items-center gap-3 rounded-card border-[2.5px] border-dashed border-line bg-surface p-3 text-ink-soft hover:border-ink-faint"
                    >
                      <IconTile
                        look="plain"
                        tint="bg-surface-2"
                        size="xl"
                        className="grayscale"
                        aria-hidden
                      >
                        {meta.emoji}
                      </IconTile>
                      <span className="min-w-0 flex-1 font-bold">{t(`mine.add.${meta.key}`)}</span>
                      <Plus className="size-5 shrink-0" />
                    </Link>
                  )}
                </li>
              );
            },
          )}
        </ul>
      </Block>

      <Block title={t("mine.custom")}>
        {custom.length === 0 ? (
          <Nothing of="myPlaces" />
        ) : (
          <ul className="flex flex-col gap-3">
            {custom.map((place) => (
              <li key={place.id}>
                <PlaceRow place={place} />
              </li>
            ))}
          </ul>
        )}
      </Block>
    </div>
  );
}

/** "よく行く場所を登録する？": spots the server noticed the person keeps staying at. */
function Suggestions() {
  const { t, i18n } = useTranslation("places");
  const { t: footprints } = useTranslation("footprints");
  const userId = useMe()?.user?.id ?? "";
  const [dismissed, setDismissed] = useState(() => readDismissed(userId));
  // Unread is quiet: an offer nobody looked for, made again the next time.
  const query = useQuery(placeQueries.suggestions(placeClient));
  const room = usePlace(query);
  // Frequent stays here; an import's visits (up to thousands) are reviewed on its own screen.
  const all = query.data?.suggestions ?? [];
  const stays = staySuggestions(all);
  const imported = all.length - stays.length;
  const { rows, saidOf, decide, add } = useSuggestedPlaces({
    suggestions: shownSuggestions(userId, stays, dismissed),
    keyOf: (suggestion) => suggestionMark(userId, suggestion),
    addedWords: (name) => t("suggestions.accepted", { name }),
    onAdded: (name) => say(PLACES_ANSWERS, "suggestions.accepted", { name }),
  });
  // The server keeps suggesting a spot until it is a place, so "not now" is remembered on this device.
  const dismiss = (suggestion: geo.PlaceSuggestion) => {
    decide(suggestion, t("suggestions.dismissed"));
    setDismissed(dismissSuggestion(userId, suggestion, stays));
  };

  if (room === "waiting") return <Held />;
  if (room === "missed" || (rows.length === 0 && imported === 0)) return null;
  return (
    <Block title={t("suggestions.title")}>
      {imported > 0 && (
        <Row
          card
          link={{ to: "/settings/import" }}
          leads={false}
          leading={<FileUp className="size-6 shrink-0 text-brand" />}
          title={footprints("import.placesHint", { count: imported })}
          twoLines
          trailing={
            <span className="shrink-0 text-sm font-black text-brand">
              {footprints("import.placesOpen")}
            </span>
          }
        />
      )}
      <ul className="flex flex-col gap-3">
        {rows.map((suggestion) => (
          <li key={suggestionMark(userId, suggestion)}>
            <SuggestedPlace
              suggestion={suggestion}
              className="sticker rounded-card bg-sun text-[#17122b]"
              title={t("suggestions.question", { name: suggestedName(t, suggestion) })}
              detail={t("suggestions.stats", {
                count: suggestion.visitCount,
                duration: compactDuration(i18n.language, Number(suggestion.totalSeconds) * 1000),
              })}
              said={saidOf(suggestion)}
              add={{
                label: t("suggestions.accept"),
                pending: add.isPending && add.variables === suggestion,
                onPress: () => add.mutate(suggestion),
              }}
              away={{ label: t("suggestions.dismiss"), onPress: () => dismiss(suggestion) }}
            />
          </li>
        ))}
      </ul>
    </Block>
  );
}

function SavedPlaces() {
  const query = useInfiniteQuery(placeQueries.favorites(placeClient));
  if (notRead(query))
    return <NotRead query={query} namespace="places" loading={<Skeleton className="h-20" />} />;
  const places = query.data.pages.flatMap((page) => page.places);
  if (places.length === 0) return <Nothing of="savedPlaces" />;
  return (
    <>
      <ul className="flex flex-col gap-3">
        {places.map((place) => (
          <li key={place.id}>
            <PlaceRow place={place} subtitle={place.address || undefined} />
          </li>
        ))}
      </ul>
      <LoadMore query={query} />
    </>
  );
}
