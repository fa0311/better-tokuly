import type { media } from "@tokuly/api";
import { Image } from "expo-image";
import { ImagePlus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Spinner } from "#/components/page";
import { useAddMedia } from "#/features/media/add-media";
import type { LocalMedia } from "#/features/media/posts";
import { type Account, isActive } from "#/features/session/account";
import { fitToFrame, type ProfileFrame } from "#/features/settings/profile-image";
import { useTheme } from "#/lib/theme";
import { uploadAndProcess } from "#/lib/upload";
import { alertError } from "../data";

export interface ArtDraft {
  /** What the form shows: the stored picture, or the one just chosen. */
  uri: string | undefined;
  /** A newly uploaded asset; `""` removes the stored picture; undefined leaves it as it is. */
  assetId?: string;
  uploading?: boolean;
}

const FRAMES: Record<"icon" | "banner", ProfileFrame> = {
  icon: { aspect: 1, width: 640 },
  banner: { aspect: 4, width: 2048 },
};

/** A picture of the channel: choose one, see it at once, take it away again. */
export function ArtField({
  slot,
  purpose,
  draft,
  onChange,
}: {
  slot: "icon" | "banner";
  purpose: media.AssetPurpose;
  draft: ArtDraft;
  onChange(draft: ArtDraft): void;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const frame = FRAMES[slot];
  const choose = async (image: LocalMedia, account: Account) => {
    onChange({ uri: image.uri, uploading: true });
    try {
      const file = await fitToFrame(image, frame);
      const asset = await uploadAndProcess(
        { ...file, name: `${slot}.jpg` },
        { purpose, api: account.api },
      );
      onChange({ uri: file.uri, assetId: asset.id });
    } catch (error) {
      onChange(draft);
      if (isActive(account)) alertError(error);
    }
  };
  const adder = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: frame.aspect },
    onAdd: ([image], account) => image && void choose(image, account),
  });
  return (
    <View className="gap-2">
      <Text className="px-1 text-sm font-bold text-ink-soft">{t(`studio.channel.${slot}`)}</Text>
      <View
        className={`items-center justify-center overflow-hidden border-2 border-line bg-surface-2 ${slot === "icon" ? "size-28 rounded-3xl" : "aspect-[4/1] w-full rounded-2xl"}`}
      >
        {draft.uri ? (
          <Image
            testID={`channel-${slot}-preview`}
            source={draft.uri}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <ImagePlus size={28} color={colors["ink-faint"]} />
        )}
        {draft.uploading && (
          <View className="absolute inset-0 items-center justify-center bg-black/45">
            <Spinner />
          </View>
        )}
      </View>
      <View className="flex-row gap-2">
        <Button
          testID={`channel-${slot}-choose`}
          size="sm"
          variant="secondary"
          icon={<ImagePlus size={16} color={colors.ink} />}
          disabled={draft.uploading}
          onPress={adder.open}
        >
          {t(draft.uri ? "studio.channel.changeImage" : "studio.channel.chooseImage")}
        </Button>
        {draft.uri && !draft.uploading && (
          <Button
            testID={`channel-${slot}-remove`}
            size="sm"
            variant="ghost"
            onPress={() => onChange({ uri: undefined, assetId: "" })}
          >
            {t("studio.channel.removeImage")}
          </Button>
        )}
      </View>
      {adder.node}
    </View>
  );
}
