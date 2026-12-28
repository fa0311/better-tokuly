import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common, geo } from "@tokuly/api";
import { staySuggestions } from "@tokuly/core/footprints";
import { compactDuration } from "@tokuly/core/format";
import {
  LABELS,
  labelMeta,
  placeKeys,
  shownSuggestions,
  suggestionMark,
} from "@tokuly/core/places";
import { router } from "expo-router";
import { FileUp, Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { LoadMore } from "#/components/load-more";
import { LoadFailed, Page, Spinner } from "#/components/page";
import { TabSwipe, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { useTabParam } from "#/lib/tab-param";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import {
  asAccount,
  NS,
  placeClient,
  useDismissed,
  useFavoritePlaces,
  useMyPlaces,
  useSuggestions,
} from "./data";
import { PlaceRow } from "./parts";
import { PlaceFinder } from "./place-finder";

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
  if (query.isPending) return <Spinner />;
  if (query.isLoadingError)
    return <LoadFailed error={query.error} namespace={NS} retry={() => void query.refetch()} />;
  const places = query.data.places;
  const custom = places.filter(
    (place) => place.label === geo.PlaceLabel.CUSTOM || place.label === geo.PlaceLabel.UNSPECIFIED,
  );
  return (
    <View className="gap-5">
      <Suggestions />
      <View className="gap-3">
        <View className="px-1">
          <Text className="text-lg font-black text-ink">{t("mine.usual")}</Text>
          <Text className="text-sm text-ink-soft">{t("mine.usualBody")}</Text>
        </View>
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
                <Text className="flex-1 font-bold text-ink-soft">{t(`mine.add.${meta.key}`)}</Text>
                <Plus size={20} color={colors["ink-soft"]} />
              </Pressable>
            );
          },
        )}
      </View>
      <View className="gap-3">
        <View className="flex-row items-center justify-between px-1">
          <Text className="text-lg font-black text-ink">{t("mine.custom")}</Text>
          <Button
            testID="places-add"
            size="sm"
            icon={<Plus size={16} color={colors["on-brand"]} />}
            onPress={() => newPlace()}
          >
            {t("actions.add")}
          </Button>
        </View>
        {custom.length === 0 ? (
          <Nothing of="myPlaces" />
        ) : (
          custom.map((place) => <PlaceRow key={place.id} place={place} />)
        )}
      </View>
    </View>
  );
}

/** "よく行く場所を登録する？": spots the server noticed the person keeps staying at. */
function Suggestions() {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const userId = useMe()?.user?.id ?? "";
  const { data } = useSuggestions();
  const { dismissed, dismiss } = useDismissed(userId);
  // Frequent stays here; an import's visits (up to thousands) are reviewed on its own screen.
  const listed = data?.suggestions ?? [];
  const all = staySuggestions(listed);
  const imported = listed.length - all.length;
  const accept = useMutation({
    mutationFn: (suggestion: geo.PlaceSuggestion) =>
      asAccount(() =>
        placeClient().createPlace({
          name: suggestion.suggestedName || t(`labels.${labelMeta(suggestion.suggestedLabel).key}`),
          label: suggestion.suggestedLabel || geo.PlaceLabel.CUSTOM,
          center: suggestion.center,
          visibility: common.Visibility.PRIVATE,
        }),
      ),
    onSuccess: (answer, suggestion) => {
      if (!answer) return;
      // It is a place now: not offered again while the server still lists it.
      dismiss(suggestion, all);
      toast.success(t("suggestions.accepted", { name: answer.place?.name ?? "" }));
      void queryClient.invalidateQueries({ queryKey: placeKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const shown = shownSuggestions(userId, all, dismissed);
  if (shown.length === 0 && imported === 0) return null;
  return (
    <View className="gap-3">
      <Text className="px-1 text-lg font-black text-ink">{t("suggestions.title")}</Text>
      {imported > 0 && (
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push("/settings/import")}
          className="flex-row items-center gap-3 rounded-card bg-surface p-4"
          testID="places-import-suggestions"
        >
          <FileUp size={22} color={colors.brand} />
          <Text className="min-w-0 flex-1 font-bold text-ink">
            {t("import.placesHint", { ns: "footprints", count: imported })}
          </Text>
          <Text className="text-sm font-black text-brand">
            {t("import.placesOpen", { ns: "footprints" })}
          </Text>
        </Pressable>
      )}
      {shown.map((suggestion) => {
        const meta = labelMeta(suggestion.suggestedLabel);
        const name = suggestion.suggestedName || t(`labels.${meta.key}`);
        const mark = suggestionMark(userId, suggestion);
        return (
          <View
            key={mark}
            testID="places-suggestion"
            className="gap-3 rounded-card bg-sun p-4"
            style={sticker(colors)}
          >
            <View className="flex-row items-center gap-3">
              <Text className="text-3xl">{meta.emoji}</Text>
              <View className="flex-1">
                <Text className="font-black" style={{ color: INK_ON_BRIGHT }}>
                  {t("suggestions.question", { name })}
                </Text>
                <Text className="text-sm font-bold opacity-75" style={{ color: INK_ON_BRIGHT }}>
                  {t("suggestions.stats", {
                    count: suggestion.visitCount,
                    duration: compactDuration(
                      i18n.language,
                      Number(suggestion.totalSeconds) * 1000,
                    ),
                  })}
                </Text>
              </View>
            </View>
            <View className="flex-row justify-end gap-2">
              <Button
                testID="places-suggestion-dismiss"
                variant="ghost"
                size="sm"
                onPress={() => dismiss(suggestion, all)}
              >
                {t("suggestions.dismiss")}
              </Button>
              <Button
                testID="places-suggestion-accept"
                variant="secondary"
                size="sm"
                loading={accept.isPending && accept.variables === suggestion}
                onPress={() => accept.mutate(suggestion)}
              >
                {t("suggestions.accept")}
              </Button>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function SavedPlaces() {
  const query = useFavoritePlaces();
  if (query.isPending) return <Spinner />;
  if (query.isLoadingError)
    return <LoadFailed error={query.error} namespace={NS} retry={() => void query.refetch()} />;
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
