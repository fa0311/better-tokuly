import type { media } from "@tokuly/api";
import { offers, type Said, type Slot } from "@tokuly/core/actions";
import { NetworkError, TransferError } from "@tokuly/core/errors";
import { type MediaFile, mediaFile } from "@tokuly/core/media";
import * as Sharing from "expo-sharing";
import { X } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { askPermission } from "#/components/permission";
import { toast } from "#/components/toast";
import { ACTION_ICONS } from "#/features/engagement/action-icons";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { fetchFile, forgetFetched, NoSpaceError, noRoomFor } from "#/platform/fetched";
import { addToGallery } from "#/platform/gallery";

/** What of the server's answers decides whether a photo or video may be kept (`Said.media`). */
export type MediaSaid = Said["media"];

const tk = (key: string) => i18n.t(`media:keep.${key}`) as string;

/** Why it could not be saved or sent, in the product's words. */
function failure(error: unknown): string {
  if (error instanceof NoSpaceError) return tk("noSpace");
  if (error instanceof TransferError && [403, 404, 410].includes(error.status)) return tk("gone");
  return error instanceof NetworkError ? errorMessage(error) : tk("failed");
}

const fetched = (file: MediaFile, bytes: number) =>
  // What the gallery and the other app show as its name.
  fetchFile(mediaUrl(file.url) ?? "", `Tokuly-${Date.now()}.${file.extension}`, bytes);

/** 「端末に保存」: asked for at this moment, and nothing is fetched before the answer. */
async function keep(file: MediaFile, bytes: number): Promise<void> {
  if (!(await askPermission("savePhotos"))) return;
  const uri = await fetched(file, bytes);
  try {
    await addToGallery(uri);
  } catch (error) {
    throw noRoomFor(0) ? new NoSpaceError({ cause: error }) : error;
  } finally {
    forgetFetched();
  }
  toast.success(tk("saved"));
}

/** 「ほかのアプリに送る」: the file itself in the system's share sheet. */
async function sendOut(file: MediaFile, bytes: number): Promise<void> {
  await Sharing.shareAsync(await fetched(file, bytes), {
    mimeType: `${file.video ? "video" : "image"}/${file.extension === "jpg" ? "jpeg" : file.extension}`,
    dialogTitle: tk("sendOut"),
  });
}

const RUNS: Partial<Record<Slot["id"], typeof keep>> = { keep, sendOut };

/** A round button over a picture: 44 points, dark behind the icon so that it shows on any picture. */
const BUTTON = "size-11 items-center justify-center rounded-full bg-black/60 active:opacity-70";

/**
 * Saving the photo or video on the screen and sending it out, one under the other: below the close
 * button at the right edge, in every full-screen viewer. Nothing where it may not be kept.
 */
export function ViewerActions({
  shown,
  said,
  onBusy,
}: {
  shown: media.Attachment | undefined;
  said: MediaSaid;
  /** While one is on its way: what moves on by itself waits for it (a story). */
  onBusy?(busy: boolean): void;
}) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState<Slot["id"]>();
  const running = useRef(false);
  const file = mediaFile(shown);
  const { front } = offers("media", { file: file?.url }, said, {
    surface: "viewer",
    client: "app",
  });
  if (!file || front.length === 0) return null;
  const press = async (id: Slot["id"]) => {
    if (running.current) return;
    running.current = true;
    setBusy(id);
    onBusy?.(true);
    try {
      await RUNS[id]?.(file, Number(shown?.sizeBytes ?? 0));
    } catch (error) {
      toast.error(failure(error));
    } finally {
      running.current = false;
      setBusy(undefined);
      onBusy?.(false);
    }
  };
  return (
    <View className="gap-2">
      {front.map(({ id, icon, label }) => {
        const Icon = ACTION_ICONS[icon];
        return (
          <Pressable
            key={id}
            testID={`media-${id}`}
            accessibilityRole="button"
            accessibilityLabel={t(label)}
            accessibilityState={{ busy: busy === id, disabled: busy !== undefined }}
            onPress={() => void press(id)}
            className={BUTTON}
          >
            {busy === id ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Icon color="#ffffff" size={22} />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

/** The controls of a viewer that fills the screen, down its right edge: closing it, then `ViewerActions`. */
export function ViewerControls({
  shown,
  said,
  note,
  onClose,
}: {
  /** The photo or video in view, and what is known of it; unset for what is no upload of this server's. */
  shown?: media.Attachment;
  said?: MediaSaid;
  /** A line beside the close button. */
  note?: string;
  onClose(): void;
}) {
  const { t } = useTranslation("notes");
  const insets = useSafeAreaInsets();
  const top = insets.top + 8;
  return (
    <>
      {note && (
        <View
          pointerEvents="none"
          className="absolute right-20 left-4 h-11 justify-center"
          style={{ top }}
        >
          <Text testID="viewer-note" numberOfLines={2} className="text-sm font-bold text-white">
            {note}
          </Text>
        </View>
      )}
      <View pointerEvents="box-none" className="absolute right-4 gap-2" style={{ top }}>
        <Pressable
          testID="viewer-close"
          accessibilityRole="button"
          accessibilityLabel={t("media.close")}
          onPress={onClose}
          className={BUTTON}
        >
          <X color="#ffffff" size={22} />
        </Pressable>
        {said && <ViewerActions shown={shown} said={said} />}
      </View>
    </>
  );
}
