import { type PickedPlace, placeChoices } from "@tokuly/core/places";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { Sheet } from "#/components/sheet";
import { GazetteerCredit } from "#/features/history/parts";
import { useMe } from "#/features/session/store";
import { NS, useMyPlaces, usePlaceSearch } from "./data";

/**
 * Chooses the place of something others will read (an event), as the web's `PickPlaceDialog`: the
 * viewer's own places first, then what the search finds, without the places that are only for
 * somebody's friends.
 */
export function PickPlaceSheet({
  visible,
  onPick,
  onClose,
}: {
  visible: boolean;
  onPick(place: PickedPlace): void;
  onClose(): void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="pick-place">
      {visible && (
        <Choices
          onPick={(place) => {
            onPick(place);
            onClose();
          }}
        />
      )}
    </Sheet>
  );
}

function Choices({ onPick }: { onPick(place: PickedPlace): void }) {
  const { t } = useTranslation(NS);
  const myId = useMe()?.user?.id;
  const [text, setText] = useState("");
  // A search is not sent on every keystroke.
  const [query] = useDebounce(text.trim(), 300);
  const mine = useMyPlaces();
  const search = usePlaceSearch(query);
  const read = query ? search : mine;
  const choices = query
    ? placeChoices(search.data?.results ?? [], myId)
    : placeChoices(
        (mine.data?.places ?? []).map((place) => ({ place })),
        myId,
      );
  return (
    <View className="gap-3 px-3 pt-1 pb-2">
      <Text className="text-lg font-black text-ink">{t("pick.title")}</Text>
      <SearchField
        testID="pick-place-search"
        value={text}
        onChange={setText}
        placeholder={t("search.placeholder")}
        label={t("search.label")}
        maxLength={100}
      />
      {/* One height whatever is found, so the search box stays under the finger. */}
      <ScrollView className="h-80" keyboardShouldPersistTaps="handled">
        {notRead(read) ? (
          <NotRead query={read} compact />
        ) : choices.length === 0 ? (
          <EmptyState
            emoji={query ? "🔍" : "🗺️"}
            title={query ? t("search.emptyTitle") : t("pick.none")}
          />
        ) : (
          choices.map((place, index) => (
            <Pressable
              key={place.placeId || `${place.name}:${index}`}
              testID={`pick-place-${index}`}
              accessibilityRole="button"
              onPress={() => onPick(place)}
              className="min-h-14 flex-row items-center gap-3 rounded-2xl px-2 py-2 active:bg-surface-2"
            >
              <Text className="text-xl">{place.emoji}</Text>
              <View className="min-w-0 flex-1">
                <Text numberOfLines={1} className="font-bold text-ink">
                  {place.name}
                </Text>
                <Text numberOfLines={1} className="text-xs text-ink-soft">
                  {place.address || " "}
                </Text>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
      <GazetteerCredit />
    </View>
  );
}
