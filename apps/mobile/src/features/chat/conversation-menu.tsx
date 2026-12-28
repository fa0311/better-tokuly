import { chat } from "@tokuly/api";
import { isGroup, isMuted, isUnread, peerOf } from "@tokuly/core/chat";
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
  MessageSquareDot,
  X,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import type { SheetAction } from "#/components/action-sheet";
import { toast } from "#/components/toast";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { useConversationActions } from "./actions";
import type { ConversationDialog } from "./conversation-dialogs";
import { useFeature, useUnreadOf } from "./data";
import { useStartSecretTalk } from "./secret/start";

/**
 * The actions on a whole conversation as `ActionSheet` entries, as the web's
 * `useConversationMenu`: a row's long press and the conversation's own menu share them.
 * `inList`: the menu of a list's row, where a conversation can be marked as unread (one that is open is being read).
 */
export function useConversationMenu(
  conversation: chat.Conversation | undefined | null,
  onDialog: (dialog: ConversationDialog) => void,
  { inList = false } = {},
): SheetAction[] {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const actions = useConversationActions();
  const unread = useUnreadOf(conversation);
  const { has: secretTalks } = useFeature("secretTalkEnabled");
  const startSecretTalk = useStartSecretTalk();
  const myId = useMe()?.user?.id ?? "";
  const viewer = conversation?.viewer;
  if (!conversation || !viewer) return [];
  const icon = (Icon: typeof Archive, danger = false) => (
    <Icon size={20} color={danger ? colors.danger : colors.ink} />
  );
  if (viewer.requestState === chat.RequestState.PENDING)
    return [
      {
        key: "accept",
        label: t("request.accept"),
        icon: icon(Check),
        onPress: () => void actions.respond(conversation, true),
      },
      {
        key: "decline",
        label: t("request.decline"),
        icon: icon(X, true),
        destructive: true,
        onPress: () => void actions.respond(conversation, false),
      },
    ];
  const muted = isMuted(viewer);
  const entries: SheetAction[] = [];
  if (isUnread(unread))
    entries.push({
      key: "read",
      label: t("menu.markRead"),
      icon: icon(CheckCheck),
      onPress: () => void actions.markRead(conversation),
    });
  else if (inList)
    entries.push({
      key: "unread",
      label: t("menu.markUnread"),
      icon: icon(MessageSquareDot),
      onPress: () => void actions.markUnread(conversation),
    });
  entries.push(
    viewer.pinned
      ? {
          key: "unpin",
          label: t("menu.unpin"),
          icon: icon(ArrowDownFromLine),
          onPress: () => void actions.setPinned(conversation, false),
        }
      : {
          key: "pin",
          label: t("menu.pin"),
          icon: icon(ArrowUpToLine),
          onPress: () => void actions.setPinned(conversation, true),
        },
    muted
      ? {
          key: "unmute",
          label: t("menu.unmute"),
          icon: icon(Bell),
          onPress: () => void actions.unmute(conversation),
        }
      : {
          key: "mute",
          label: t("menu.mute"),
          icon: icon(BellOff),
          onPress: () => onDialog({ type: "mute", conversation }),
        },
    viewer.archived
      ? {
          key: "unarchive",
          label: t("menu.unarchive"),
          icon: icon(ArchiveRestore),
          onPress: () => void actions.setArchived(conversation, false),
        }
      : {
          key: "archive",
          label: t("menu.archive"),
          icon: icon(Archive),
          onPress: () => void actions.setArchived(conversation, true),
        },
    {
      key: "hide",
      label: t("menu.hide"),
      icon: icon(EyeOff),
      onPress: () => onDialog({ type: "hide", conversation }),
    },
  );
  // From a direct conversation, the secret talk with the same person (friends only; the server checks).
  const peer = peerOf(conversation, myId);
  if (
    secretTalks &&
    conversation.kind === chat.ConversationKind.DIRECT &&
    peer &&
    !peer.deleted &&
    !conversation.readOnly
  ) {
    const notYet = secretTalks === "unknown" ? t("toast.featureUnknown") : undefined;
    entries.unshift({
      key: "secret",
      label: t("secret.start"),
      icon: icon(Lock),
      refused: notYet,
      onPress: () => (notYet ? toast(notYet) : void startSecretTalk(peer.id)),
    });
  }
  if (isGroup(conversation))
    entries.push({
      key: "leave",
      label: t("common:people.leave"),
      icon: icon(LogOut, true),
      destructive: true,
      onPress: () => onDialog({ type: "leave", conversation }),
    });
  return entries;
}
