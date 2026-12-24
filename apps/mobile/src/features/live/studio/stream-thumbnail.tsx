import { media } from "@tokuly/api";
import { Image } from "expo-image";
import { ImagePlus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { useAddMedia } from "#/features/media/add-media";
import { usePictureUpload } from "#/features/media/picture-upload";
import { useTheme } from "#/lib/theme";

/** A stream's picture: chosen and cut 16:9, uploaded at once, used when the form is saved. */
export function StreamThumbnail({
  picture,
  onChange,
  onBusy,
}: {
  /** What is shown: the one it has or the one just chosen. */
  picture: string | undefined;
  /** The upload to use and its picture; `""` for none. */
  onChange(assetId: string, picture: string | undefined): void;
  /** While an upload runs the form cannot be saved. */
  onBusy(busy: boolean): void;
}) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const upload = usePictureUpload({ purpose: media.AssetPurpose.THUMBNAIL, namespace: "live" });
  const adder = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: 16 / 9 },
    onAdd: async ([image], account) => {
      if (!image) return;
      onBusy(true);
      const sent = await upload.send(image, account);
      onBusy(false);
      if (sent) onChange(sent.asset.id, sent.uri);
    },
  });
  const shown = upload.sending ?? picture;
  return (
    <View className="gap-2">
      <Text className="px-1 text-sm font-bold text-ink-soft">{t("form.thumbnail")}</Text>
      <View className="aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-line bg-surface-3">
        {shown ? (
          <Image
            testID="form-thumbnail-picture"
            source={shown}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <ImagePlus size={28} color={colors["ink-faint"]} />
        )}
        {upload.veil}
      </View>
      <View className="flex-row flex-wrap gap-2">
        <Button
          testID="form-thumbnail"
          variant="secondary"
          size="sm"
          disabled={upload.busy}
          onPress={adder.openLibrary}
        >
          {t("form.thumbnailChoose")}
        </Button>
        {picture && (
          <Button
            testID="form-thumbnail-remove"
            variant="ghost"
            size="sm"
            disabled={upload.busy}
            onPress={() => onChange("", undefined)}
          >
            {t("form.thumbnailRemove")}
          </Button>
        )}
      </View>
      {adder.node}
    </View>
  );
}
