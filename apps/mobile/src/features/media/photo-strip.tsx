import { X } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import {
  type ForEveryone,
  NotForEveryone,
  OwnPicture,
  UploadVeil,
} from "#/components/being-checked";
import { ScrollView } from "#/components/scroll-view";
import { errorMessage } from "#/lib/errors";
import type { PendingPhoto } from "./photos";
import { VideoStill } from "./video-still";

/**
 * The photos (or the one video) of a post being written, in a row: how far each upload is, why one failed, taking one out.
 * `below` draws what is set for each photo under it (a note's alt text and sensitivity); the tiles are
 * then wider, so it fits. `after` stands at the end of the row, which is then there without a photo too.
 */
export function PhotoStrip({
  photos,
  onRemove,
  everyone,
  below,
  after,
}: {
  photos: PendingPhoto[];
  onRemove(key: string): void;
  /** Set while the post is for everyone: a photo that cannot be says so. */
  everyone?: ForEveryone;
  below?(photo: PendingPhoto, index: number): ReactNode;
  after?: ReactNode;
}) {
  const { t } = useTranslation("notes");
  if (photos.length === 0 && !after) return null;
  return (
    <ScrollView horizontal contentContainerClassName="gap-2" testID="photo-strip">
      {photos.map((photo, index) => (
        <View key={photo.key} className={below ? "w-32 gap-1" : undefined}>
          <View
            className={`${below ? "h-24 w-32" : "size-24"} overflow-hidden rounded-2xl bg-surface-3`}
          >
            {photo.kind === "video" && photo.uri.startsWith("file:") ? (
              <VideoStill uri={photo.uri} />
            ) : (
              <OwnPicture
                image={photo.image}
                mine={photo.image !== undefined}
                source={photo.uri}
                contentFit="cover"
                style={{ width: "100%", height: "100%" }}
              />
            )}
            {!photo.assetId && !photo.idle && !photo.error && <UploadVeil {...photo.upload} />}
            {everyone && photo.chosenOnly && <NotForEveryone everyone={everyone} />}
            {photo.error !== undefined && (
              <View className="absolute inset-0 items-center justify-center bg-danger/70 px-1">
                <Text className="text-center text-xs font-black text-white" numberOfLines={3}>
                  {errorMessage(photo.error)}
                </Text>
              </View>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("uploads.remove")}
              onPress={() => onRemove(photo.key)}
              className="absolute top-1 right-1 rounded-full bg-black/60 p-1"
            >
              <X color="#ffffff" size={14} />
            </Pressable>
          </View>
          {below?.(photo, index)}
        </View>
      ))}
      {after}
    </ScrollView>
  );
}
