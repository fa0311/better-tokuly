import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, geo } from "@tokuly/api";
import { staySuggestions } from "@tokuly/core/footprints";
import {
  LABELS,
  labelMeta,
  placeQueries,
  shownSuggestions,
  suggestionMark,
} from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import { FileUp, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DecisionPlace, useDecided } from "#/components/decided";
import { Block } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { LoadMore } from "#/components/ui/load-more";
import { NewLink } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { errorMessage } from "#/lib/errors";
import { compactDuration } from "#/lib/format";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { placeClient, placeKeys } from "./api";
import { dismissSuggestion, readDismissed } from "./dismissed";
import { PlaceFinder } from "./place-finder";
import { PlaceRow } from "./place-row";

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
                      <span
                        className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-2 text-2xl grayscale"
                        aria-hidden
                      >
                        {meta.emoji}
                      </span>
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
  const queryClient = useQueryClient();
  const userId = useMe()?.user?.id ?? "";
  const nameOf = (suggestion: geo.PlaceSuggestion) =>
    suggestion.suggestedName || t(`labels.${labelMeta(suggestion.suggestedLabel).key}`);
  const [dismissed, setDismissed] = useState(() => readDismissed(userId));
  // Unread is quiet: an offer nobody looked for, made again the next time.
  const { data } = useQuery(placeQueries.suggestions(placeClient));

  // Frequent stays here; an import's visits (up to thousands) are reviewed on its own screen.
  const all = data?.suggestions ?? [];
  const stays = staySuggestions(all);
  const imported = all.length - stays.length;
  const offered = useDecided(shownSuggestions(userId, stays, dismissed), (suggestion) =>
    suggestionMark(userId, suggestion),
  );

  const accept = useMutation({
    mutationFn: (suggestion: geo.PlaceSuggestion) =>
      offered.hold(
        placeClient().createPlace({
          name: nameOf(suggestion),
          label: suggestion.suggestedLabel || geo.PlaceLabel.CUSTOM,
          center: suggestion.center,
          visibility: common.Visibility.PRIVATE,
        }),
        suggestion,
      ),
    onSuccess: (response, suggestion) => {
      offered.decide(suggestion, t("suggestions.accepted", { name: response.place?.name ?? "" }));
      say(PLACES_ANSWERS, "suggestions.accepted", { name: response.place?.name ?? "" });
      return queryClient.invalidateQueries({ queryKey: placeKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "places" })),
  });
  // The server keeps suggesting a spot until it is a place, so "not now" is remembered on this device.
  const dismiss = (suggestion: geo.PlaceSuggestion) => {
    offered.decide(suggestion, t("suggestions.dismissed"));
    setDismissed(dismissSuggestion(userId, suggestion, stays));
  };

  if (offered.rows.length === 0 && imported === 0) return null;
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
        {offered.rows.map((suggestion) => {
          const meta = labelMeta(suggestion.suggestedLabel);
          const name = nameOf(suggestion);
          return (
            <li
              key={suggestionMark(userId, suggestion)}
              className="sticker animate-pop-in rounded-card bg-sun p-4 text-[#17122b]"
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl" aria-hidden>
                  {meta.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-black leading-snug">{t("suggestions.question", { name })}</p>
                  <p className="text-sm font-bold opacity-75">
                    {t("suggestions.stats", {
                      count: suggestion.visitCount,
                      duration: compactDuration(
                        i18n.language,
                        Number(suggestion.totalSeconds) * 1000,
                      ),
                    })}
                  </p>
                </div>
              </div>
              <DecisionPlace
                said={offered.saidOf(suggestion)}
                className="mt-3 text-sm *:data-[testid=decided]:text-[#17122b]"
              >
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[#17122b]"
                    onClick={() => dismiss(suggestion)}
                  >
                    {t("suggestions.dismiss")}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={accept.isPending && accept.variables === suggestion}
                    onClick={() => accept.mutate(suggestion)}
                  >
                    {t("suggestions.accept")}
                  </Button>
                </div>
              </DecisionPlace>
            </li>
          );
        })}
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
