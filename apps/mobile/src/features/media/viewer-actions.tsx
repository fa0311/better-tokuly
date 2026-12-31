import type { media } from "@tokuly/api";
import { offers, type Said, type Slot } from "@tokuly/core/actions";
import { mediaFile } from "@tokuly/core/media";
import { MessageSquareShare, X } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Scrim } from "#/components/scrim";
import { toast } from "#/components/toast";
import { ACTION_ICONS } from "#/features/engagement/action-icons";
import { keep, keepFailure, sendOut } from "./keep";

/** What of the server's answers decides whether a photo or video may be kept (`Said.media`). */
export type MediaSaid = Said["media"];

const RUNS: Partial<Record<Slot["id"], typeof keep>> = { keep, sendOut };

/** A round button over a picture: 44 points, dark behind the icon so that it shows on any picture. */
const BUTTON = "size-11 items-center justify-center rounded-full bg-black/60 active:opacity-70";

/**
 * Saving the photo or video on the screen and sending it out, side by side, in every full-screen viewer. They stand
 * where nothing that comes over a viewer by itself (a toast, a call that rings) ever lies: in the row of its close
 * button, or at its foot. Nothing where it may not be kept.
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
      toast.error(keepFailure(error));
    } finally {
      running.current = false;
      setBusy(undefined);
      onBusy?.(false);
    }
  };
  return (
    <View className="flex-row gap-2">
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

/**
 * The bar of a viewer that fills the screen: `note` on the left, `ViewerActions` and the close button on the right. It
 * is no taller than any other bar (`useBarEnd`), under which toasts and a call that rings come.
 */
export function ViewerControls({
  shown,
  said,
  note,
  onShowInChat,
  onClose,
}: {
  /** The photo or video in view, and what is known of it; unset for what is no upload of this server's. */
  shown?: media.Attachment;
  said?: MediaSaid;
  /** What is said of it, beside the buttons. */
  note?: string;
  /** Leads to the message it was sent with, from where that is not in view. */
  onShowInChat?(): void;
  onClose(): void;
}) {
  const { t } = useTranslation(["notes", "chat"]);
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 top-0 flex-row gap-2 px-4 pb-8"
      style={{ paddingTop: insets.top + 8 }}
    >
      {note && <Scrim from="top" />}
      <View pointerEvents="none" className="h-11 min-w-0 flex-1 justify-center">
        {note && (
          <Text testID="viewer-note" numberOfLines={2} className="text-sm font-bold text-white">
            {note}
          </Text>
        )}
      </View>
      {onShowInChat && (
        <Pressable
          testID="viewer-show-in-chat"
          accessibilityRole="button"
          accessibilityLabel={t("chat:media.showInChat")}
          onPress={onShowInChat}
          className={BUTTON}
        >
          <MessageSquareShare color="#ffffff" size={22} />
        </Pressable>
      )}
      {said && <ViewerActions shown={shown} said={said} />}
      <Pressable
        testID="viewer-close"
        accessibilityRole="button"
        accessibilityLabel={t("media.close")}
        onPress={onClose}
        className={BUTTON}
      >
        <X color="#ffffff" size={22} />
      </Pressable>
    </View>
  );
}
