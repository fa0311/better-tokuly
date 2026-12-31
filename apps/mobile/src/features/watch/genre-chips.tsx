import type { video } from "@tokuly/api";
import { GENRE_CHOICES } from "@tokuly/core/video";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ChoiceChips } from "#/components/choice-chips";

/** The genre a list of みる is narrowed to, as the web's: its videos', what is on air, what is planned. */
export function GenreChips({
  value,
  onChange,
  testID,
}: {
  /** `UNSPECIFIED` for every genre. */
  value: video.VideoCategory;
  onChange(genre: video.VideoCategory): void;
  testID: string;
}) {
  const { t } = useTranslation("video");
  return (
    <View className="px-4">
      <ChoiceChips
        testID={testID}
        label={t("feeds.categories")}
        value={value}
        onChange={onChange}
        options={GENRE_CHOICES.map((genre) => ({
          value: genre.value,
          label: [genre.emoji, t(genre.label)].filter(Boolean).join(" "),
        }))}
      />
    </View>
  );
}
