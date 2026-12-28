import type { common } from "@tokuly/api";
import { ImagePlus, Smile, X } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import type { ForEveryone } from "#/components/being-checked";
import { PhotoStrip } from "#/features/media/photo-strip";
import type { usePhotoUploads } from "#/features/media/photos";
import { StampPicker } from "#/features/stamps/picker";
import { StampImage } from "#/features/stamps/stamp-image";
import { useTheme } from "#/lib/theme";

/**
 * The pictures and the stamp in one row. A picture, the stamp and what adds one are of one size:
 * adding moves nothing below them.
 */
export function HerePictures({
  photos,
  everyone,
  stamp,
  onStamp,
}: {
  photos: ReturnType<typeof usePhotoUploads>;
  everyone: ForEveryone | undefined;
  stamp: common.StampRef | undefined;
  onStamp(stamp: common.StampRef | undefined): void;
}) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const [picking, setPicking] = useState(false);
  return (
    <>
      <PhotoStrip
        photos={photos.photos}
        onRemove={photos.remove}
        everyone={everyone}
        after={
          <>
            {!photos.full && (
              <AddTile
                testID="here-add-photo"
                label={t("compose.addMedia")}
                icon={<ImagePlus size={26} color={colors["ink-soft"]} />}
                onPress={photos.pick}
              />
            )}
            {stamp ? (
              <View
                testID="here-stamp"
                className="size-24 items-center justify-center rounded-2xl bg-surface-2"
              >
                <StampImage stamp={stamp} size={80} />
                <Pressable
                  testID="here-remove-stamp"
                  accessibilityRole="button"
                  accessibilityLabel={t("compose.removeStamp")}
                  hitSlop={8}
                  onPress={() => onStamp(undefined)}
                  className="absolute top-1 right-1 rounded-full bg-black/60 p-1"
                >
                  <X color="#ffffff" size={14} />
                </Pressable>
              </View>
            ) : (
              <AddTile
                testID="here-add-stamp"
                label={t("compose.addStamp")}
                icon={<Smile size={26} color={colors["ink-soft"]} />}
                onPress={() => setPicking(true)}
              />
            )}
          </>
        }
      />
      {photos.node}
      <StampPicker visible={picking} onPick={onStamp} onClose={() => setPicking(false)} />
    </>
  );
}

function AddTile({
  label,
  icon,
  onPress,
  testID,
}: {
  label: string;
  icon: ReactNode;
  onPress(): void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="size-24 items-center justify-center rounded-2xl border-2 border-dashed border-line active:bg-surface-2"
    >
      {icon}
    </Pressable>
  );
}
