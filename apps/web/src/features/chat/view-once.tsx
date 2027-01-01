import { useQueryClient } from "@tanstack/react-query";
import { type chat, create, media } from "@tokuly/api";
import { isGroup, onceStatus, storeAnswer } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { CircleAlert, EyeOff, Image as ImageIcon, Play } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { PlainButton } from "#/components/ui/plain-button";
import { Spinner } from "#/components/ui/spinner";
import { SwitchRow } from "#/components/ui/switch";
import { MediaViewer, type ViewerItem, viewerLoaded } from "#/features/media";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { messageClient } from "./api";
import { useConversationContext } from "./conversation-context";
import { errorMessage } from "./errors";
import { onceViews } from "./once-views";

/** Photos and videos that each person opens once: the choice while writing, the card, the viewer. */

/** Whether the viewer's opening of the message has not reached their screen yet. */
const useUnderWay = (messageId: string) =>
  useSyncExternalStore(onceViews.subscribe, () => onceViews.underWay(messageId));

/** In the composer: whether the attached files go out to be opened once, and what that does and does not do. */
export function OnceChoice({ once, onChange }: { once: boolean; onChange(once: boolean): void }) {
  const { t } = useTranslation("chat");
  return (
    <div className="px-1 pt-2" data-testid="once-choice">
      {/* Above the switch: the composer grows upwards, and the switch stays under the finger. */}
      {once && (
        <p className="px-3 text-xs text-ink-soft">
          {t("viewOnce.lead")}
          <br />
          {t("viewOnce.caution")}
        </p>
      )}
      <SwitchRow label={t("viewOnce.toggle")} checked={once} onChange={onChange} />
    </div>
  );
}

/** The message: that there is one, and how it stands. The same size whatever it says. */
export function OnceCard({ message, own }: { message: chat.Message; own: boolean }) {
  const { t } = useTranslation("chat");
  const { me, conversation, openOnce, openingOnce } = useConversationContext();
  const underWay = useUnderWay(message.id);
  const status = onceStatus(message, me.id, underWay);
  const opening = openingOnce === message.id;
  const video = message.viewOnce?.video;
  const line =
    status === "seen" && isGroup(conversation)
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
  const spent = status === "opened" || status === "over" || status === "failed";
  return (
    <PlainButton
      disabled={status !== "ready"}
      sending={opening}
      aria-busy={opening}
      onClick={() => openOnce(message)}
      data-testid="view-once"
      data-status={status}
      className="flex h-12 w-56 max-w-full items-center gap-3 text-left"
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full",
          own
            ? "bg-on-brand/20"
            : status === "ready"
              ? "bg-brand text-on-brand"
              : "bg-surface-2 text-ink-soft",
        )}
      >
        {opening || status === "processing" ? (
          <Spinner className="size-5" />
        ) : (
          <Icon className="size-5" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-black">
          {video ? t("viewOnce.video") : t("viewOnce.photo")}
        </span>
        <span
          className={cn(
            "block truncate text-xs font-bold",
            own ? "text-on-brand/80" : spent ? "text-ink-soft" : "text-brand",
          )}
        >
          {line}
        </span>
      </span>
    </PlainButton>
  );
}

/** The picture in this page's memory: it is there before the viewer opens, and nowhere once that closed. */
async function pictureHere(attachment: media.Attachment): Promise<media.Attachment> {
  const response = await fetch(attachment.url, { cache: "no-store" });
  if (!response.ok) throw new TypeError(`the picture answered ${response.status}`);
  return create(media.AttachmentSchema, {
    kind: attachment.kind,
    url: URL.createObjectURL(await response.blob()),
  });
}

/** Opens such messages full screen; `opening` is the one being loaded. */
export function useOnceViewer(): {
  opening: string | undefined;
  open(message: chat.Message): void;
  node: ReactNode;
} {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const [opening, setOpening] = useState<string>();
  const [items, setItems] = useState<ViewerItem[]>([]);
  const [shown, setShown] = useState(false);
  const picture = useRef<string>(undefined);
  const here = useRef(true);
  const letGo = () => {
    if (picture.current) URL.revokeObjectURL(picture.current);
    picture.current = undefined;
  };
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
      letGo();
    };
  }, []);

  const open = async (message: chat.Message) => {
    if (opening) return;
    setOpening(message.id);
    try {
      // First of all: the one time is not used up for a viewer that cannot be loaded.
      await viewerLoaded();
      const { attachment } = await onceViews.open(message.id, (viewId) =>
        storeAnswer(queryClient, message.conversationId, () =>
          messageClient().openViewOnce({ messageId: message.id, viewId }),
        ),
      );
      if (!attachment) return;
      const video = attachment.kind === media.AssetKind.VIDEO;
      const loaded = video
        ? attachment
        : await pictureHere(attachment).catch(() => say(CHAT_ANSWERS, "viewOnce.notLoaded"));
      if (typeof loaded !== "object") return;
      if (!video) {
        letGo();
        picture.current = loaded.url;
      }
      // Left meanwhile: it was not seen, and can still be opened.
      if (!here.current) return letGo();
      if (!video) onceViews.shown(message.id);
      setItems([
        {
          key: message.id,
          attachment: loaded,
          caption: t("viewOnce.closing"),
          once: true,
          onPlaying: () => onceViews.shown(message.id),
        },
      ]);
      setShown(true);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setOpening(undefined);
    }
  };

  return {
    opening,
    open: (message) => void open(message),
    node: (
      <MediaViewer
        items={items}
        index={shown ? 0 : null}
        onIndexChange={() => {}}
        onClose={() => {
          setShown(false);
          letGo();
        }}
      />
    ),
  };
}
