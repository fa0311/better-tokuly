import { chat } from "@tokuly/api";
import { isGroup, isMuted, peerOf } from "@tokuly/core/chat";
import {
  Archive,
  ArchiveRestore,
  ArrowDownFromLine,
  ArrowUpToLine,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  EyeOff,
  Lock,
  LogOut,
  X,
} from "lucide-react";
import type { MenuAction } from "#/components/ui/menu";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useConversationActions } from "./actions";
import { useCapabilities } from "./api";
import type { ConversationDialog } from "./conversation-dialogs";
import { useStartSecretTalk } from "./secret/start";

/** The actions on a whole conversation, as menu entries (list rows and the conversation's own menu share them). */
export function useConversationMenu(
  conversation: chat.Conversation | undefined,
  onDialog: (dialog: ConversationDialog) => void,
): MenuAction[] {
  const { t } = useTranslation("chat");
  const actions = useConversationActions();
  const capabilities = useCapabilities();
  const startSecretTalk = useStartSecretTalk();
  const myId = useMe()?.user?.id ?? "";
  const viewer = conversation?.viewer;
  if (!conversation || !viewer) return [];
  if (viewer.requestState === chat.RequestState.PENDING) {
    return [
      {
        label: t("request.accept"),
        icon: <Check />,
        onSelect: () => void actions.respond(conversation, true),
      },
      {
        label: t("request.decline"),
        icon: <X />,
        danger: true,
        onSelect: () => void actions.respond(conversation, false),
      },
    ];
  }
  const muted = isMuted(viewer);
  const entries: MenuAction[] = [];
  if (viewer.unreadCount > 0)
    entries.push({
      label: t("menu.markRead"),
      icon: <CheckCheck />,
      onSelect: () => void actions.markRead(conversation),
    });
  entries.push(
    viewer.pinned
      ? {
          label: t("menu.unpin"),
          icon: <ArrowDownFromLine />,
          onSelect: () => void actions.setPinned(conversation, false),
        }
      : {
          label: t("menu.pin"),
          icon: <ArrowUpToLine />,
          onSelect: () => void actions.setPinned(conversation, true),
        },
    muted
      ? {
          label: t("menu.unmute"),
          icon: <Bell />,
          onSelect: () => void actions.unmute(conversation),
        }
      : {
          label: t("menu.mute"),
          icon: <BellOff />,
          onSelect: () => onDialog({ type: "mute", conversation }),
        },
    viewer.archived
      ? {
          label: t("menu.unarchive"),
          icon: <ArchiveRestore />,
          onSelect: () => void actions.setArchived(conversation, false),
        }
      : {
          label: t("menu.archive"),
          icon: <Archive />,
          onSelect: () => void actions.setArchived(conversation, true),
        },
    {
      label: t("menu.hide"),
      icon: <EyeOff />,
      onSelect: () => onDialog({ type: "hide", conversation }),
    },
  );
  // From a direct conversation, the secret talk with the same person (friends only; the server checks).
  const peer = peerOf(conversation, myId);
  if (
    capabilities.secretTalkEnabled &&
    conversation.kind === chat.ConversationKind.DIRECT &&
    peer &&
    !peer.deleted &&
    !conversation.readOnly
  )
    entries.unshift({
      label: t("secret.start"),
      icon: <Lock />,
      onSelect: () => void startSecretTalk(peer.id),
    });
  if (isGroup(conversation))
    entries.push({
      label: t("menu.leave"),
      icon: <LogOut />,
      danger: true,
      onSelect: () => onDialog({ type: "leave", conversation }),
    });
  return entries;
}
