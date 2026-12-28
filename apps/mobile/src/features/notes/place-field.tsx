import { useQuery } from "@tanstack/react-query";
import type { NotePlace } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { placeKeys } from "@tokuly/core/places";
import { MapPin, MapPinned, X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { askPermission } from "#/components/permission";
import { TextField } from "#/components/text-field";
import { placeClient } from "#/features/places/data";
import { PickPlaceSheet } from "#/features/places/place-finder";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { positionSoon } from "#/platform/location";

/** A place's name may be this long (the server's limit). */
const PLACE_NAME_MAX = 100;

/**
 * The place a note is tagged with, by a name. A spot without a name (the middle of the map) is named after
 * the part of the town it is in, or just 「この場所」, so that posting never waits for the name.
 */
export function useNamed(place: NotePlace | undefined): NotePlace | undefined {
  const { t, i18n } = useTranslation("map");
  const unnamed = place && !place.name ? { lat: place.lat, lng: place.lng } : undefined;
  const area = useQuery({
    queryKey: placeKeys.reverse(unnamed ?? { lat: 0, lng: 0 }, i18n.language),
    queryFn: () => placeClient().reverseGeocode({ position: unnamed, language: i18n.language }),
    enabled: unnamed !== undefined,
    staleTime: 10 * 60_000,
    retry: false,
  });
  const name = place?.name || area.data?.result?.name || t("safety.thisSpot");
  return place && { ...place, name };
}

/** The place a note is tagged with, which its author changes. */
export function useNotePlace(start: () => NotePlace | undefined) {
  const [place, setPlace] = useState(start);
  return { place: useNamed(place), setPlace };
}

/**
 * Names the place a note is tagged with; its coordinates are where the phone is right now. A place
 * of the directory can be picked instead.
 */
export function PlaceForm({
  onSave,
  onCancel,
}: {
  onSave(place: NotePlace): void;
  onCancel(): void;
}) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const [name, setName] = useState("");
  const [locating, setLocating] = useState(false);
  const [picking, setPicking] = useState(false);
  // Cancelled while the phone was looking: what it finds tags nothing.
  const open = useRef(true);
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);

  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed || locating) return;
    setLocating(true);
    try {
      if (!(await askPermission("location", { reason: t("compose.placeWhy") }))) return;
      if (!open.current) return;
      const position = await positionSoon();
      if (!open.current) return;
      if (position) onSave({ name: trimmed, lat: position.lat, lng: position.lng });
      else say(NOTES_ANSWERS, "compose.placeNoLocation");
    } finally {
      setLocating(false);
    }
  };

  return (
    <View testID="note-place-form" className="gap-2 rounded-2xl bg-surface-2 p-3">
      <TextField
        testID="note-place-name"
        label={t("compose.addPlace")}
        hint={t("compose.placeHint")}
        placeholder={t("compose.placePlaceholder")}
        value={name}
        onChangeText={setName}
        maxLength={PLACE_NAME_MAX}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={() => void save()}
      />
      <View className="flex-row flex-wrap justify-end gap-2">
        <View className="mr-auto">
          <Button
            testID="note-place-pick"
            variant="ghost"
            size="sm"
            icon={<MapPinned size={16} color={colors.ink} />}
            onPress={() => setPicking(true)}
          >
            {t("compose.pickPlace")}
          </Button>
        </View>
        <Button variant="ghost" size="sm" onPress={onCancel}>
          {t("compose.cancel")}
        </Button>
        <Button
          testID="note-place-save"
          variant="secondary"
          size="sm"
          disabled={!name.trim()}
          loading={locating}
          onPress={() => void save()}
        >
          {t("compose.placeSave")}
        </Button>
      </View>
      <PickPlaceSheet
        forOthers
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={({ placeId, name: picked, location }) =>
          onSave({ placeId, name: picked, lat: location.lat, lng: location.lng })
        }
      />
    </View>
  );
}

/** The place the note carries, and taking it off again. */
export function PlaceChip({ name, onRemove }: { name: string; onRemove(): void }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  return (
    <View
      testID="note-place"
      className="max-w-full flex-row items-center gap-1 self-start rounded-full bg-surface-2 pl-3"
    >
      <MapPin color={colors.coral} size={16} />
      <Text numberOfLines={1} className="shrink text-sm font-bold text-ink">
        {name}
      </Text>
      <Pressable
        testID="note-place-remove"
        accessibilityRole="button"
        accessibilityLabel={t("compose.removePlace")}
        onPress={onRemove}
        className="size-11 items-center justify-center"
      >
        <X color={colors["ink-soft"]} size={16} />
      </Pressable>
    </View>
  );
}
