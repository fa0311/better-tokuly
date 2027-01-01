import { geo } from "@tokuly/api";
import { staySuggestions } from "@tokuly/core/footprints";
import { compactDuration } from "@tokuly/core/format";
import { LABELS, shownSuggestions, suggestedName, suggestionMark } from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import { router } from "expo-router";
import { FileUp, Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Block } from "#/components/block";
import { FillsDown, Held, usePlace } from "#/components/held";
import { LoadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { NotRead, notRead, Page } from "#/components/page";
import { Row } from "#/components/row";
import { TabSwipe, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useMe } from "#/features/session/store";
import { say } from "#/lib/say";
import { useTabParam } from "#/lib/tab-param";
import { useTheme } from "#/lib/theme";
import { NS, useDismissed, useFavoritePlaces, useMyPlaces, useSuggestions } from "./data";
import { PlaceRow } from "./parts";
import { PlaceFinder } from "./place-finder";
import { SuggestedPlace, useSuggestedPlaces } from "./suggested-place";

const TABS = ["mine", "saved", "search"] as const;
type Tab = (typeof TABS)[number];

/** The editor of a new place, with what is known of it already. */
const newPlace = (query = "") => router.push(`/places/new${query}` as never);

/** `/places`: the own places, the saved ones, and finding more. */
export function PlacesScreen() {
  const { t } = useTranslation(NS);
  const [tab, setTab] = useTabParam(TABS, "mine");
  return (
    <Page testID="places">
      <NewButton testID="places-add" onPress={() => newPlace()}>
        {t("actions.add")}
      </NewButton>
      <Tabs<Tab>
        testID="places-tab"
        items={TABS.map((value) => ({ value, label: t(`tabs.${value}`) }))}
        value={tab}
        onChange={setTab}
      />
      <TabSwipe values={TABS} value={tab} onChange={setTab}>
        {tab === "mine" && <MyPlaces />}
        {tab === "saved" && <SavedPlaces />}
        {tab === "search" && <PlaceFinder />}
      </TabSwipe>
    </Page>
  );
}

function MyPlaces() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const query = useMyPlaces();
  if (notRead(query)) return <NotRead query={query} namespace={NS} />;
  const places = query.data.places;
  const custom = places.filter(
    (place) => place.label === geo.PlaceLabel.CUSTOM || place.label === geo.PlaceLabel.UNSPECIFIED,
  );
  return (
    <View className="gap-5">
      <FillsDown>
        <Suggestions />
        <Block title={t("mine.usual")} lead={t("mine.usualBody")}>
          {([geo.PlaceLabel.HOME, geo.PlaceLabel.SCHOOL, geo.PlaceLabel.WORK] as const).map(
            (label) => {
              const place = places.find((candidate) => candidate.label === label);
              const meta = LABELS[label];
              return place ? (
                <PlaceRow key={label} place={place} />
              ) : (
                <Pressable
                  key={label}
                  testID={`places-add-${meta.key}`}
                  accessibilityRole="button"
                  onPress={() => newPlace(`?label=${meta.key}`)}
                  className="flex-row items-center gap-3 rounded-card border-[2.5px] border-dashed border-line bg-surface p-3"
                >
                  <View className="size-12 items-center justify-center rounded-2xl bg-surface-2 opacity-60">
                    <Text className="text-2xl">{meta.emoji}</Text>
                  </View>
                  <Text className="flex-1 font-bold text-ink-soft">
                    {t(`mine.add.${meta.key}`)}
                  </Text>
                  <Plus size={20} color={colors["ink-soft"]} />
                </Pressable>
              );
            },
          )}
        </Block>
        <Block title={t("mine.custom")}>
          {custom.length === 0 ? (
            <Nothing of="myPlaces" />
          ) : (
            custom.map((place) => <PlaceRow key={place.id} place={place} />)
          )}
        </Block>
      </FillsDown>
    </View>
  );
}

/** "よく行く場所を登録する？": spots the server noticed the person keeps staying at. */
function Suggestions() {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const userId = useMe()?.user?.id ?? "";
  // Unread is quiet: an offer nobody looked for, made again the next time.
  const query = useSuggestions();
  const room = usePlace(query);
  const { dismissed, dismiss } = useDismissed(userId);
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
  if (room === "waiting") return <Held />;
  if (room === "missed" || (rows.length === 0 && imported === 0)) return null;
  return (
    <Block title={t("suggestions.title")}>
      {imported > 0 && (
        <Row
          card
          testID="places-import-suggestions"
          link="/settings/import"
          leads={false}
          leading={<FileUp size={22} color={colors["word-brand"]} />}
          title={t("import.placesHint", { ns: "footprints", count: imported })}
          twoLines
          trailing={
            <Text className="text-sm font-black text-brand">
              {t("import.placesOpen", { ns: "footprints" })}
            </Text>
          }
        />
      )}
      {rows.map((suggestion) => (
        <SuggestedPlace
          key={suggestionMark(userId, suggestion)}
          testID="places-suggestion"
          offer
          suggestion={suggestion}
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
          away={{
            label: t("suggestions.dismiss"),
            onPress: () => {
              decide(suggestion, t("suggestions.dismissed"));
              dismiss(suggestion, stays);
            },
          }}
        />
      ))}
    </Block>
  );
}

function SavedPlaces() {
  const query = useFavoritePlaces();
  if (notRead(query)) return <NotRead query={query} namespace={NS} />;
  const places = query.data.pages.flatMap((page) => page.places);
  if (places.length === 0) return <Nothing of="savedPlaces" />;
  return (
    <View className="gap-3">
      {places.map((place) => (
        <PlaceRow key={place.id} place={place} subtitle={place.address} />
      ))}
      <LoadMore button query={query} />
    </View>
  );
}
