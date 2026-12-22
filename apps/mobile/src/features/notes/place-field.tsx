import { MapPin, X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { askPermission } from "#/components/permission";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useTheme } from "#/lib/theme";
import { positionSoon } from "#/platform/location";

/** A place's name may be this long (the server's limit). */
const PLACE_NAME_MAX = 100;

/** The place a note is tagged with. */
export interface NotePlace {
  name: string;
  lat: number;
  lng: number;
}

/** Names the place a note is tagged with; its coordinates are where the phone is right now. */
export function PlaceForm({
  onSave,
  onCancel,
}: {
  onSave(place: NotePlace): void;
  onCancel(): void;
}) {
  const { t } = useTranslation("notes");
  const [name, setName] = useState("");
  const [locating, setLocating] = useState(false);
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
      else toast.error(t("compose.placeNoLocation"));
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
      <View className="flex-row justify-end gap-2">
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
