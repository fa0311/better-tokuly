import type { media } from "@tokuly/api";
import { Image } from "expo-image";
import { ImagePlus } from "lucide-react-native";
import { Text, View } from "react-native";
import { UploadVeil } from "#/components/being-checked";
import { Button } from "#/components/button";
import { toast } from "#/components/toast";
import { type Account, isActive } from "#/features/session/account";
import { fitToFrame, type ProfileFrame } from "#/features/settings/profile-image";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { uploadAndProcess } from "#/lib/upload";
import { useAddMedia } from "./add-media";
import type { LocalMedia } from "./posts";
import { useUploadState } from "./upload-stage";

export interface ArtDraft {
  /** What the form shows: the stored picture, or the one just chosen. */
  uri: string | undefined;
  /** A newly uploaded asset; `""` removes the stored picture; undefined leaves it as it is. */
  assetId?: string;
  uploading?: boolean;
}

/** A picture of a channel or a community: choose one, see it at once, take it away again. */
export function ArtField({
  slot,
  purpose,
  frame,
  words,
  namespace,
  draft,
  onChange,
  testID,
}: {
  slot: "icon" | "banner";
  purpose: media.AssetPurpose;
  /** What the picture is cut to. */
  frame: ProfileFrame;
  words: { label: string; choose: string; change: string; remove: string };
  /** The namespace that holds the area's refusals. */
  namespace: string;
  draft: ArtDraft;
  onChange(draft: ArtDraft): void;
  /** `<testID>-preview`, `-choose` and `-remove`. */
  testID: string;
}) {
  const { colors } = useTheme();
  const upload = useUploadState();
  const choose = async (image: LocalMedia, account: Account) => {
    const report = upload.begin();
    onChange({ uri: image.uri, uploading: true });
    try {
      const file = await fitToFrame(image, frame);
      const asset = await uploadAndProcess(file, {
        purpose,
        api: account.api,
        ...report,
      });
      onChange({ uri: file.uri, assetId: asset.id });
    } catch (error) {
      onChange(draft);
      if (isActive(account)) toast.error(errorMessage(error, { namespace }));
    }
  };
  const adder = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: frame.aspect },
    onAdd: ([image], account) => image && void choose(image, account),
  });
  return (
    <View className="gap-2">
      <Text className="px-1 text-sm font-bold text-ink-soft">{words.label}</Text>
      <View
        className={`items-center justify-center overflow-hidden border-2 border-line bg-surface-2 ${slot === "icon" ? "size-28 rounded-3xl" : "w-full rounded-2xl"}`}
        style={slot === "banner" ? { aspectRatio: frame.aspect } : undefined}
      >
        {draft.uri ? (
          <Image
            testID={`${testID}-preview`}
            source={draft.uri}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <ImagePlus size={28} color={colors["ink-faint"]} />
        )}
        {draft.uploading && <UploadVeil {...upload.state} />}
      </View>
      <View className="flex-row gap-2">
        <Button
          testID={`${testID}-choose`}
          size="sm"
          variant="secondary"
          icon={<ImagePlus size={16} color={colors.ink} />}
          disabled={draft.uploading}
          onPress={adder.open}
        >
          {draft.uri ? words.change : words.choose}
        </Button>
        {draft.uri && !draft.uploading && (
          <Button
            testID={`${testID}-remove`}
            size="sm"
            variant="ghost"
            onPress={() => onChange({ uri: undefined, assetId: "" })}
          >
            {words.remove}
          </Button>
        )}
      </View>
      {adder.node}
    </View>
  );
}
