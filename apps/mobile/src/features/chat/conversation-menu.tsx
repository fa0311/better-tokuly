import { chat } from "@tokuly/api";
import { isGroup, isMuted } from "@tokuly/core/chat";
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
  LogOut,
  X,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import type { SheetAction } from "#/components/action-sheet";
import { useTheme } from "#/lib/theme";
import { useConversationActions } from "./actions";
import type { ConversationDialog } from "./conversation-dialogs";

/**
 * The actions on a whole conversation as `ActionSheet` entries, as the web's
 * `useConversationMenu`: a row's long press and the conversation's own menu share them.
 */
export function useConversationMenu(
  conversation: chat.Conversation | undefined | null,
  onDialog: (dialog: ConversationDialog) => void,
): SheetAction[] {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const actions = useConversationActions();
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
  if (viewer.unreadCount > 0)
    entries.push({
      key: "read",
      label: t("menu.markRead"),
      icon: icon(CheckCheck),
      onPress: () => void actions.markRead(conversation),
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
  if (isGroup(conversation))
    entries.push({
      key: "leave",
      label: t("menu.leave"),
      icon: icon(LogOut, true),
      destructive: true,
      onPress: () => onDialog({ type: "leave", conversation }),
    });
  return entries;
}
