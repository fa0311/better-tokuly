import type { common } from "@tokuly/api";
import { ImagePlus, Sticker, X } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { Pressable, View } from "react-native";
import type { ForEveryone } from "#/components/being-checked";
import { StampPicker } from "#/features/stamps/picker";
import { StampImage } from "#/features/stamps/stamp-image";
import { useTheme } from "#/lib/theme";
import { PhotoStrip } from "./photo-strip";
import type { usePhotoUploads } from "./photos";

/**
 * What goes with the words being written, in one row: the pictures and, where one is taken (`stamp`), a stamp. A
 * picture, the stamp and what adds one are of one size: adding moves nothing below them.
 */
export function Attached({
  photos,
  addPhoto,
  everyone,
  stamp,
  testID,
}: {
  photos: ReturnType<typeof usePhotoUploads>;
  /** What its button is called. */
  addPhoto: string;
  everyone?: ForEveryone;
  stamp?: {
    value: common.StampRef | undefined;
    onChange(stamp: common.StampRef | undefined): void;
    add: string;
    remove: string;
    /** A stamp or a picture, never both: what adds the other keeps its place and does nothing meanwhile. */
    instead?: boolean;
  };
  /** Names what is in it: `<testID>-add-photo`, `-add-stamp`, `-stamp`, `-remove-stamp`. */
  testID: string;
}) {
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
                testID={`${testID}-add-photo`}
                label={addPhoto}
                icon={<ImagePlus size={26} color={colors["ink-soft"]} />}
                disabled={stamp?.instead && stamp.value !== undefined}
                onPress={photos.pick}
              />
            )}
            {stamp?.value && (
              <View
                testID={`${testID}-stamp`}
                className="size-24 items-center justify-center rounded-2xl bg-surface-2"
              >
                <StampImage stamp={stamp.value} size={80} />
                <Pressable
                  testID={`${testID}-remove-stamp`}
                  accessibilityRole="button"
                  accessibilityLabel={stamp.remove}
                  hitSlop={8}
                  onPress={() => stamp.onChange(undefined)}
                  className="absolute top-1 right-1 rounded-full bg-black/60 p-1"
                >
                  <X color="#ffffff" size={14} />
                </Pressable>
              </View>
            )}
            {stamp && !stamp.value && (
              <AddTile
                testID={`${testID}-add-stamp`}
                label={stamp.add}
                icon={<Sticker size={26} color={colors["ink-soft"]} />}
                disabled={stamp.instead && photos.photos.length > 0}
                onPress={() => setPicking(true)}
              />
            )}
          </>
        }
      />
      {photos.node}
      {stamp && (
        <StampPicker visible={picking} onPick={stamp.onChange} onClose={() => setPicking(false)} />
      )}
    </>
  );
}

function AddTile({
  label,
  icon,
  disabled = false,
  onPress,
  testID,
}: {
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  onPress(): void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`size-24 items-center justify-center rounded-2xl border-2 border-dashed border-line active:bg-surface-2 ${disabled ? "opacity-40" : ""}`}
    >
      {icon}
    </Pressable>
  );
}
