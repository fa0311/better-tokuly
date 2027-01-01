import type { shorts } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { type SoundChoice, soundTitle } from "@tokuly/core/shorts";
import { Music2, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useNameOf } from "#/components/identity";
import { NotRead } from "#/components/page";
import { Row } from "#/components/row";
import { SearchField } from "#/components/search-field";
import { Tabs } from "#/components/tabs";
import { TextField } from "#/components/text-field";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { useSoundSuggestions } from "./data";

/** A sound picked from the ones in use is waiting for its id until one is tapped. */
const NONE_YET = { id: "" } as shorts.Sound;

/**
 * Where a new short's sound comes from: the video's own audio (an original
 * sound, named or not), a sound already in use that its owner lets others
 * take, or a track named by hand.
 */
export function SoundField({
  value,
  onChange,
}: {
  value: SoundChoice;
  onChange(value: SoundChoice): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("shorts");
  const { colors } = useTheme();
  const [query, setQuery] = useState("");
  const picked = value.kind === "existing" && value.sound.id ? value.sound : undefined;
  const suggestions = useSoundSuggestions(query.trim(), value.kind === "existing" && !picked);
  const original = (name: string) => t("sound.original", { name });
  return (
    <View className="gap-3 px-4 py-3">
      <Tabs
        testID="short-sound-kind"
        items={[
          { value: "own", label: t("form.sound.own") },
          { value: "existing", label: t("form.sound.existing") },
          { value: "external", label: t("form.sound.external") },
        ]}
        value={value.kind}
        onChange={(kind) =>
          onChange(
            kind === "own"
              ? { kind, title: "" }
              : kind === "external"
                ? { kind, title: "", artist: "" }
                : { kind, sound: NONE_YET },
          )
        }
      />
      {value.kind === "own" && (
        <TextField
          testID="short-sound-title"
          label={t("form.sound.ownTitle")}
          hint={t("form.sound.ownHint")}
          value={value.title}
          maxLength={100}
          onChangeText={(title) => onChange({ kind: "own", title })}
        />
      )}
      {value.kind === "external" && (
        <>
          <TextField
            testID="short-track-title"
            label={t("form.sound.trackTitle")}
            value={value.title}
            maxLength={100}
            onChangeText={(title) => onChange({ ...value, title })}
          />
          <TextField
            label={t("form.sound.trackArtist")}
            value={value.artist}
            maxLength={100}
            onChangeText={(artist) => onChange({ ...value, artist })}
          />
        </>
      )}
      {value.kind === "existing" &&
        (picked ? (
          <Row
            card
            selected
            testID="short-picked-sound"
            leading={<Music2 color={colors.ink} size={20} />}
            title={soundTitle(picked, original, nameOf)}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("form.sound.change")}
              onPress={() => onChange({ kind: "existing", sound: NONE_YET })}
              className="p-2"
            >
              <X color={colors.ink} size={20} />
            </Pressable>
          </Row>
        ) : (
          <>
            <SearchField
              testID="short-sound-search"
              value={query}
              onChange={setQuery}
              placeholder={t("form.sound.searchPlaceholder")}
              label={t("form.sound.search")}
            />
            {(suggestions.data ?? [])
              .filter((sound) => sound.reusable)
              .map((sound) => (
                <Row
                  key={sound.id}
                  testID={`short-sound-${sound.id}`}
                  leading={
                    <View className="size-10 items-center justify-center rounded-2xl bg-pink">
                      <Music2 color={INK_ON_BRIGHT} size={20} />
                    </View>
                  }
                  title={soundTitle(sound, original, nameOf)}
                  note={t("sound.uses", {
                    count: Number(sound.useCount),
                    formatted: compactCount(Number(sound.useCount), i18n.language),
                  })}
                  onPress={() => onChange({ kind: "existing", sound })}
                />
              ))}
            {suggestions.isLoadingError && (
              <NotRead compact query={suggestions} namespace="shorts" />
            )}
            {suggestions.data?.length === 0 && (
              <Text className="text-sm text-ink-soft">{t("form.sound.none")}</Text>
            )}
          </>
        ))}
    </View>
  );
}
