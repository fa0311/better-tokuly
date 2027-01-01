import { useQuery } from "@tanstack/react-query";
import type { NotePlace } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { placeQueries } from "@tokuly/core/places";
import { MapPin, MapPinned, X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { askPermission } from "#/components/permission";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { UnsentChoices } from "#/components/sheet-text";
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
  const area = useQuery(placeQueries.spotName(placeClient, unnamed, i18n.language));
  const name = place?.name || area.data?.result?.name || t("safety.thisSpot");
  return place && { ...place, name };
}

/** The place a note is tagged with, which its author changes. */
export function useNotePlace(start: () => NotePlace | undefined) {
  const [place, setPlace] = useState(start);
  return { place: useNamed(place), setPlace };
}

/**
 * The sheet that names the place a note is tagged with; its coordinates are where the phone is right
 * now. A place of the directory can be picked instead.
 */
export function PlaceSheet({
  name: typed,
  onName,
  onSave,
  onClose,
}: {
  /** As it is typed, while it is open; the form of the note holds it, since leaving loses it. */
  name: string | undefined;
  onName(name: string): void;
  onSave(place: NotePlace): void;
  onClose(): void;
}) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const [locating, setLocating] = useState(false);
  const [picking, setPicking] = useState(false);
  const visible = typed !== undefined;
  const name = typed ?? "";
  // Closed while the phone was looking: what it finds tags nothing, also when it is open again.
  const opening = useRef(0);
  useEffect(
    () => () => {
      opening.current++;
      setLocating(false);
      setPicking(false);
    },
    [visible],
  );

  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed || locating) return;
    const asked = opening.current;
    const closed = () => asked !== opening.current;
    setLocating(true);
    try {
      if (!(await askPermission("location", { reason: t("compose.placeWhy") })) || closed()) return;
      const position = await positionSoon();
      if (closed()) return;
      if (position) onSave({ name: trimmed, lat: position.lat, lng: position.lng });
      else say(NOTES_ANSWERS, "compose.placeNoLocation");
    } finally {
      if (!closed()) setLocating(false);
    }
  };

  return (
    <>
      <Sheet visible={visible && !picking} onClose={onClose} testID="note-place-form">
        <FormScrollView
          testID="note-place-fields"
          contentContainerClassName="gap-3 px-2 pt-1 pb-2"
          footer={
            <>
              <Button
                testID="note-place-save"
                block
                disabled={!name.trim()}
                loading={locating}
                onPress={() => void save()}
              >
                {t("compose.placeSave")}
              </Button>
              <Button
                testID="note-place-pick"
                variant="ghost"
                block
                icon={<MapPinned size={16} color={colors.ink} />}
                onPress={() => setPicking(true)}
              >
                {t("compose.pickPlace")}
              </Button>
              <Button testID="note-place-cancel" variant="ghost" block onPress={onClose}>
                {t("compose.cancel")}
              </Button>
            </>
          }
        >
          <Heading level={3} centered>
            {t("compose.addPlace")}
          </Heading>
          {/* Back from the places to pick from, the name typed before is still one to ask about. */}
          <UnsentChoices changed={Boolean(name.trim())} />
          <TextField
            testID="note-place-name"
            label={t("compose.addPlace")}
            labelHidden
            hint={t("compose.placeHint")}
            placeholder={t("compose.placePlaceholder")}
            value={name}
            onChangeText={onName}
            maxLength={PLACE_NAME_MAX}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => void save()}
          />
        </FormScrollView>
      </Sheet>
      <PickPlaceSheet
        forOthers
        visible={visible && picking}
        onClose={() => setPicking(false)}
        onPick={({ placeId, name: picked, location }) =>
          onSave({ placeId, name: picked, lat: location.lat, lng: location.lng })
        }
      />
    </>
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
      <MapPin color={colors["word-coral"]} size={16} />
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
