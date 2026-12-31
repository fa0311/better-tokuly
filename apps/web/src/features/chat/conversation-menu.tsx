import { useNavigate } from "@tanstack/react-router";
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
} from "lucide-react";
import type { MenuAction } from "#/components/ui/menu";
import { useFriendsById, useFriendsKnown } from "#/features/map/data";
import { explain } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useConversationActions } from "./actions";
import { useFeature } from "./api";
import type { ConversationDialog } from "./conversation-dialogs";
import { useUnreadOf } from "./conversations";
import { useStartSecretTalk } from "./secret/start";

const STEP_ICONS = { accept: <Check />, decline: <X />, withdraw: <Undo2 /> };

/**
 * The actions on a whole conversation, as menu entries (list rows and the conversation's own menu share them).
 * `inList`: the menu of a list's row, where a conversation can be marked as unread (one that is open is being read).
 */
export function useConversationMenu(
  conversation: chat.Conversation | undefined,
  onDialog: (dialog: ConversationDialog) => void,
  { inList = false, onStep }: { inList?: boolean; onStep?(step: RequestStep): void } = {},
): MenuAction[] {
  const { t } = useTranslation("chat");
  const actions = useConversationActions();
  const { has: secretTalks } = useFeature("secretTalkEnabled");
  const startSecretTalk = useStartSecretTalk();
  const navigate = useNavigate();
  const friends = useFriendsById();
  const known = useFriendsKnown();
  const myId = useMe()?.user?.id ?? "";
  const unread = useUnreadOf(conversation);
  const viewer = conversation?.viewer;
  if (!conversation || !viewer) return [];
  const ofRequest: MenuAction[] = requestSteps(conversation).map(({ key, label, leaves }) => ({
    label: t(label),
    icon: STEP_ICONS[key],
    danger: leaves,
    onSelect: () => (onStep ? onStep(key) : void actions.respond(conversation, key)),
  }));
  if (requestOf(conversation) === "asks") return ofRequest;
  const muted = isMuted(viewer);
  const entries: MenuAction[] = [];
  if (isUnread(unread))
    entries.push({
      label: t("menu.markRead"),
      icon: <CheckCheck />,
      onSelect: () => void actions.markRead(conversation),
    });
  else if (inList)
    entries.push({
      label: t("menu.markUnread"),
      icon: <MessageSquareDot />,
      onSelect: () => void actions.markUnread(conversation),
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
    ...ofRequest,
  );
  // From a direct conversation, the secret talk with the same person.
  const secret = secretTalkOffer(conversation, myId, known ? friends : undefined);
  if (secretTalks && secret) {
    const notYet =
      secret.key === "start" && secretTalks === "unknown" ? t("toast.featureUnknown") : undefined;
    entries.unshift({
      label: t(secret.label),
      icon: <Lock />,
      refused: notYet,
      onSelect: () => {
        if (notYet) void explain(notYet);
        else if (secret.key === "start") void startSecretTalk(secret.userId);
        else
          void navigate({
            to: "/chat/$conversationId",
            params: { conversationId: secret.id },
            search: {},
          });
      },
    });
  }
  if (isGroup(conversation))
    entries.push({
      label: t("common:people.leave"),
      icon: <LogOut />,
      danger: true,
      onSelect: () => onDialog({ type: "leave", conversation }),
    });
  return entries;
}
