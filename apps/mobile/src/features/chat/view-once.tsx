import { useQueryClient } from "@tanstack/react-query";
import { chat, media } from "@tokuly/api";
import { onceStatus, personId, sendMayPass, storeAnswer } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { Image } from "expo-image";
import { CircleAlert, EyeOff, Image as ImageIcon, Play } from "lucide-react-native";
import pRetry from "p-retry";
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/page";
import { toast } from "#/components/toast";
import { PhotoViewer, VideoModal, viewerPicture } from "#/features/notes/media";
import { currentAccount } from "#/features/session/account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useScreenshots } from "#/platform/capture";
import { onceViews } from "./once-views";

/** Photos and videos that each person opens once: the choice while writing, the card, the viewer. */

/** Whether the viewer's opening of the message has not reached their screen yet. */
const useUnderWay = (messageId: string) =>
  useSyncExternalStore(onceViews.subscribe, () => onceViews.underWay(messageId));

/** In the composer: whether the attached files go out to be opened once, and what that does and does not do. */
export function OnceChoice({ once, onChange }: { once: boolean; onChange(once: boolean): void }) {
  const { t } = useTranslation("chat");
  return (
    <View>
      {/* Above the switch: the composer grows upwards, and the switch stays under the finger. */}
      {once && (
        <Text testID="once-hint" className="px-1 text-xs text-ink-soft">
          {`${t("viewOnce.lead")}\n${t("viewOnce.caution")}`}
        </Text>
      )}
      <Section onSheet>
        <SwitchRow
          testID="once-switch"
          label={t("viewOnce.toggle")}
          value={once}
          onChange={onChange}
        />
      </Section>
    </View>
  );
}

/** What a card needs of the screen it is on: which message's is loading, and opening one. */
export interface OnceOpener {
  opening: string | undefined;
  open(message: chat.Message): void;
}

/** What stands in the bubble: that there is one, and how it stands. The same size whatever it says. */
export function OnceCard({
  message,
  myId,
  group,
  opener,
  onLongPress,
}: {
  message: chat.Message;
  myId: string;
  group: boolean;
  opener: OnceOpener | undefined;
  onLongPress?(): void;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const mine = personId(message.sender) === myId;
  const underWay = useUnderWay(message.id);
  const status = onceStatus(message, myId, underWay);
  const opening = opener?.opening === message.id;
  const ready = status === "ready";
  const video = message.viewOnce?.video;
  const title = video ? t("viewOnce.video") : t("viewOnce.photo");
  const line =
    status === "seen" && group
      ? t("viewOnce.seenBy", { count: message.viewOnce?.openedByIds.length ?? 0 })
      : t(`viewOnce.${status}`);
  const Icon =
    status === "failed"
      ? CircleAlert
      : status === "opened" || status === "over"
        ? EyeOff
        : video
          ? Play
          : ImageIcon;
  const ink = mine || ready ? colors["on-brand"] : colors["ink-soft"];
  return (
    <Pressable
      testID="view-once"
      accessibilityRole="button"
      accessibilityLabel={`${title} ${line}`}
      accessibilityState={{ disabled: !ready, busy: opening }}
      // Not `disabled`: a long press opens the message's menu all the same.
      onPress={() => ready && !opening && opener?.open(message)}
      onLongPress={onLongPress}
      delayLongPress={300}
      className="h-12 w-52 max-w-full flex-row items-center gap-3"
    >
      <View
        className={`size-10 items-center justify-center rounded-full ${mine ? "bg-on-brand/20" : ready ? "bg-brand" : "bg-surface-2"}`}
      >
        {opening || status === "processing" ? (
          <ActivityIndicator color={ink} />
        ) : (
          <Icon size={20} color={ink} />
        )}
      </View>
      <View className="min-w-0 flex-1">
        <Text
          numberOfLines={1}
          className={`text-sm font-black ${mine ? "text-on-brand" : "text-ink"}`}
        >
          {title}
        </Text>
        <Text
          numberOfLines={1}
          className={`text-xs font-bold ${mine ? "text-on-brand/80" : ready ? "text-brand" : "text-ink-soft"}`}
        >
          {line}
        </Text>
      </View>
    </Pressable>
  );
}

/** Opens such messages full screen. The picture is only ever in the app's memory, never in its files. */
export function useOnceViewer(): OnceOpener & { node: ReactNode } {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const [opening, setOpening] = useState<string>();
  const [shown, setShown] = useState<{ id: string; attachment: media.Attachment }>();
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);

  const open = async (message: chat.Message) => {
    const account = currentAccount();
    if (opening || !account) return;
    setOpening(message.id);
    try {
      const { attachment } = await onceViews.open(message.id, (viewId) =>
        storeAnswer(queryClient, message.conversationId, () =>
          account.api.service(chat.MessageService).openViewOnce({ messageId: message.id, viewId }),
        ),
      );
      if (!attachment) return;
      if (attachment.kind !== media.AssetKind.VIDEO) {
        const loaded = await Image.prefetch(viewerPicture(attachment), "memory").catch(() => false);
        if (!loaded) {
          say(CHAT_ANSWERS, "viewOnce.notLoaded");
          return;
        }
        // Left meanwhile: it was not seen, and can still be opened.
        if (!here.current) return;
        onceViews.shown(message.id);
      }
      setShown({ id: message.id, attachment });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setOpening(undefined);
    }
  };

  // Everyone in the conversation is told; the server counts the first one only.
  useScreenshots(shown !== undefined, () => {
    const api = currentAccount()?.api;
    if (!shown || !api) return;
    const messageId = shown.id;
    void pRetry(() => api.service(chat.MessageService).reportScreenshot({ messageId }), {
      retries: 4,
      shouldRetry: ({ error }) => sendMayPass(error),
    }).catch(() => {});
  });

  const close = () => setShown(undefined);
  const video = shown?.attachment.kind === media.AssetKind.VIDEO;
  return {
    opening,
    open: (message) => void open(message),
    node: (
      <>
        <PhotoViewer
          attachments={shown && !video ? [shown.attachment] : []}
          index={shown && !video ? 0 : undefined}
          said={() => undefined}
          note={t("viewOnce.closing")}
          memoryOnly
          onClose={close}
        />
        {shown && video && (
          <VideoModal
            attachment={shown.attachment}
            said={undefined}
            note={t("viewOnce.closing")}
            onPlaying={() => onceViews.shown(shown.id)}
            onClose={close}
          />
        )}
      </>
    ),
  };
}
