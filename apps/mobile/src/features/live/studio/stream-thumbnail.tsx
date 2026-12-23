import { media } from "@tokuly/api";
import { Image } from "expo-image";
import { ImagePlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { UploadVeil } from "#/components/being-checked";
import { Button } from "#/components/button";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import { useUploadState } from "#/features/media/upload-stage";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { uploadAndProcess } from "#/lib/upload";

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
  const [busy, setBusy] = useState(false);
  const upload = useUploadState();
  const working = (now: boolean) => {
    setBusy(now);
    onBusy(now);
  };
  const adder = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: 16 / 9 },
    onAdd: ([image]) => {
      if (!image) return;
      void (async () => {
        const report = upload.begin();
        working(true);
        try {
          const asset = await asAccount(({ api }) =>
            uploadAndProcess(
              { uri: image.uri, name: image.name, type: image.contentType },
              { purpose: media.AssetPurpose.THUMBNAIL, api, ...report },
            ),
          );
          if (asset) onChange(asset.id, image.uri);
        } catch (error) {
          toast.error(errorMessage(error, { namespace: "live" }));
        } finally {
          working(false);
        }
      })();
    },
  });
  return (
    <View className="gap-2">
      <Text className="px-1 text-sm font-bold text-ink-soft">{t("form.thumbnail")}</Text>
      <View className="aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-line bg-surface-3">
        {picture ? (
          <Image
            testID="form-thumbnail-picture"
            source={picture}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <ImagePlus size={28} color={colors["ink-faint"]} />
        )}
        {busy && <UploadVeil {...upload.state} />}
      </View>
      <View className="flex-row flex-wrap gap-2">
        <Button
          testID="form-thumbnail"
          variant="secondary"
          size="sm"
          disabled={busy}
          onPress={adder.openLibrary}
        >
          {t("form.thumbnailChoose")}
        </Button>
        {picture && (
          <Button
            testID="form-thumbnail-remove"
            variant="ghost"
            size="sm"
            disabled={busy}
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
