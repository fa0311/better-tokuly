import type { chat } from "@tokuly/api";
import {
  isGroup,
  isMuted,
  isUnread,
  type RequestStep,
  requestOf,
  requestSteps,
  secretTalkOffer,
} from "@tokuly/core/chat";
import { router } from "expo-router";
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
  Undo2,
  X,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import type { SheetAction } from "#/components/action-sheet";
import { useFriendsById, useFriendsKnown } from "#/features/map/data";
import { useMe } from "#/features/session/store";
import { explain } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useConversationActions } from "./actions";
import type { ConversationDialog } from "./conversation-dialogs";
import { useFeature, useUnreadOf } from "./data";
import { useStartSecretTalk } from "./secret/start";

const STEP_ICONS = { accept: Check, decline: X, withdraw: Undo2 };

/**
 * The actions on a whole conversation as `ActionSheet` entries, as the web's
 * `useConversationMenu`: a row's long press and the conversation's own menu share them.
 * `inList`: the menu of a list's row, where a conversation can be marked as unread (one that is open is being read).
 * `onStep`: a request is answered by the list the row is in, which keeps it.
 */
export function useConversationMenu(
  conversation: chat.Conversation | undefined | null,
  onDialog: (dialog: ConversationDialog) => void,
  { inList = false, onStep }: { inList?: boolean; onStep?(step: RequestStep): void } = {},
): SheetAction[] {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const actions = useConversationActions();
  const unread = useUnreadOf(conversation);
  const { has: secretTalks } = useFeature("secretTalkEnabled");
  const startSecretTalk = useStartSecretTalk();
  const friends = useFriendsById();
  const known = useFriendsKnown();
  const myId = useMe()?.user?.id ?? "";
  const viewer = conversation?.viewer;
  if (!conversation || !viewer) return [];
  const icon = (Icon: typeof Archive, danger = false) => (
    <Icon size={20} color={danger ? colors["word-danger"] : colors.ink} />
  );
  const ofRequest: SheetAction[] = requestSteps(conversation).map(({ key, label, leaves }) => ({
    key,
    label: t(label),
    icon: icon(STEP_ICONS[key], leaves),
    destructive: leaves,
    onPress: () => (onStep ? onStep(key) : void actions.respond(conversation, key)),
  }));
  if (requestOf(conversation) === "asks") return ofRequest;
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
    ...ofRequest,
  );
  // From a direct conversation, the secret talk with the same person.
  const secret = secretTalkOffer(conversation, myId, known ? friends : undefined);
  if (secretTalks && secret) {
    const notYet =
      secret.key === "start" && secretTalks === "unknown" ? t("toast.featureUnknown") : undefined;
    entries.unshift({
      key: "secret",
      label: t(secret.label),
      icon: icon(Lock),
      refused: notYet,
      onPress: () => {
        if (notYet) explain(notYet);
        else if (secret.key === "start") void startSecretTalk(secret.userId);
        else router.push({ pathname: "/chat/[id]", params: { id: secret.id } });
      },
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
