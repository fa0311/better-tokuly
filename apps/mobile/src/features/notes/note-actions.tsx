import type { common, notes } from "@tokuly/api";
import type { Engagement } from "@tokuly/core/engagement";
import { router } from "expo-router";
import {
  BarChart3,
  BellOff,
  Flag,
  Globe,
  Heart,
  History,
  Link2,
  type LucideIcon,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Pencil,
  Pin,
  PinOff,
  Repeat2,
  RotateCcw,
  SmilePlus,
  Trash2,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { nameOf } from "#/components/identity";
import { toast } from "#/components/toast";
import {
  ActionButton,
  ContentActions,
  LikeAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement/content-actions";
import { useEngagement } from "#/features/engagement/data";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useMe } from "#/features/session/store";
import { canCopy } from "#/lib/clipboard";
import { SERVER_URL } from "#/lib/config";
import { useTheme } from "#/lib/theme";
import {
  noteSubject,
  useCopyNoteLink,
  useDeleteNote,
  useHideRenotes,
  useLike,
  useMuteThread,
  usePin,
  useReact,
  useRedraft,
  useRenote,
} from "./actions";
import { ClipSheet } from "./clip-sheet";
import { composeHref } from "./compose-href";
import { EditNoteSheet, HistorySheet } from "./edit-sheet";
import { PeopleSheet, StatsSheet, VisibilitySheet } from "./menu-sheets";

/** The reactions offered in one tap; the web's picker has every emoji. */
const QUICK_REACTIONS = ["👍", "❤️", "😂", "🎉", "😮", "🥺"];

/**
 * The row under a note, in `ContentActions`: reply, renote (or quote),
 * like, an emoji reaction, share, save and the menu. What the viewer may do is the server's call (`viewer`):
 * locked accounts and narrow audiences cannot be renoted or quoted.
 */
export function NoteActions({ note, renoter }: { note: notes.Note; renoter?: common.UserSummary }) {
  const { t } = useTranslation("notes");
  const like = useLike();
  const renote = useRenote();
  const [sheet, setSheet] = useState<"renote" | "react" | "more" | MenuSheet>();
  const subject = noteSubject(note.id);
  const link = `${SERVER_URL}/notes/${note.id}`;
  const liked = note.viewer?.liked ?? false;
  const renoted = note.viewer?.renoted ?? false;
  const canRenote = note.viewer?.canRenote ?? false;
  const canQuote = note.viewer?.canQuote ?? false;

  const renoteActions: SheetAction[] = [];
  if (canRenote || renoted)
    renoteActions.push({
      key: "renote",
      label: renoted ? t("actions.undoRenote") : t("actions.renoteNow"),
      onPress: () => void renote(note),
    });
  if (canQuote)
    renoteActions.push({
      key: "quote",
      label: t("actions.quote"),
      onPress: () => router.push(composeHref({ quote: note.id })),
    });

  return (
    <ContentActions className="-ml-2 flex-nowrap justify-between pr-2">
      <ActionButton
        icon={MessageCircle}
        label={t("actions.reply")}
        count={Number(note.counters?.replyCount ?? 0n)}
        onPress={() => router.push(composeHref({ replyTo: note.id }))}
        testID="note-reply"
      />
      <ActionButton
        icon={Repeat2}
        label={t("actions.renote")}
        tone="repost"
        pressed={renoted}
        count={Number(note.counters?.renoteCount ?? 0n)}
        onPress={() =>
          renoteActions.length > 0 ? setSheet("renote") : toast(t("actions.renotePublicOnly"))
        }
        testID="note-renote"
      />
      <LikeAction
        subject={subject}
        own={{
          liked,
          count: Number(note.counters?.likeCount ?? 0n),
          onChange: () => void like(note),
        }}
        testID="note-like"
      />
      <ActionButton
        icon={SmilePlus}
        label={t("engagement:reactions.add")}
        onPress={() => setSheet("react")}
        testID="note-react"
      />
      <ShareAction subject={subject} record={async () => link} testID="note-share" />
      <SaveAction subject={subject} testID="note-save" />
      <ActionButton
        icon={MoreHorizontal}
        label={t("engagement:actions.more")}
        onPress={() => setSheet("more")}
        testID="note-more"
      />

      <ActionSheet
        visible={sheet === "renote"}
        actions={renoteActions}
        onClose={() => setSheet(undefined)}
      />
      {sheet === "react" && <ReactionSheet noteId={note.id} onClose={() => setSheet(undefined)} />}
      {sheet === "more" && (
        <MoreSheet
          note={note}
          renoter={renoter}
          onOpen={setSheet}
          onClose={() => setSheet(undefined)}
        />
      )}
      {sheet === "clip" && <ClipSheet noteId={note.id} onClose={() => setSheet(undefined)} />}
      {sheet === "edit" && <EditNoteSheet note={note} onClose={() => setSheet(undefined)} />}
      {sheet === "history" && <HistorySheet note={note} onClose={() => setSheet(undefined)} />}
      {(sheet === "likers" || sheet === "renoters") && (
        <PeopleSheet kind={sheet} noteId={note.id} onClose={() => setSheet(undefined)} />
      )}
      {sheet === "visibility" && (
        <VisibilitySheet note={note} onClose={() => setSheet(undefined)} />
      )}
      {sheet === "stats" && <StatsSheet note={note} onClose={() => setSheet(undefined)} />}
      <ReportSheet
        subject={sheet === "report" ? subject : null}
        onClose={() => setSheet(undefined)}
      />
    </ContentActions>
  );
}

/** A row of emoji to react with; the ones the viewer gave are lit and taken back with a tap. */
function ReactionSheet({ noteId, onClose }: { noteId: string; onClose(): void }) {
  const { t } = useTranslation("mobile");
  const engagement = useEngagement(noteSubject(noteId));
  const react = useReact(noteId);
  const given = (emoji: string, data: Engagement | null | undefined) =>
    data?.viewerReactions.some((reaction) => reaction.emoji === emoji) ?? false;
  const counts = new Map(
    (engagement.data?.emojiCounts ?? []).map((count) => [count.emoji, count.count]),
  );
  return (
    <ActionSheet visible title={t("notes.react")} actions={[]} onClose={onClose}>
      <View className="flex-row flex-wrap justify-center gap-2 px-2 pb-3">
        {QUICK_REACTIONS.map((emoji) => {
          const on = given(emoji, engagement.data);
          return (
            <Pressable
              key={emoji}
              testID={`react-${emoji}`}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => {
                onClose();
                void react(emoji, !on);
              }}
              className={`min-w-14 items-center rounded-2xl px-3 py-2 ${on ? "bg-brand-soft" : "bg-surface-2"}`}
            >
              <Text className="text-2xl">{emoji}</Text>
              {(counts.get(emoji) ?? 0) > 0 && (
                <Text className="text-xs font-black text-ink-soft">{counts.get(emoji)}</Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </ActionSheet>
  );
}

type MenuSheet =
  | "clip"
  | "edit"
  | "history"
  | "likers"
  | "renoters"
  | "visibility"
  | "stats"
  | "report";

/**
 * The note's menu, as the web's `NoteMenu`: copy its link, see who liked
 * and renoted it (when someone did), its earlier versions, hide someone's
 * renotes, mute the conversation, clip it and — on the viewer's own notes —
 * edit, redraft, pin, change who sees it, look at its numbers or delete it;
 * on other people's notes, report it.
 */
export function MoreSheet({
  note,
  renoter,
  onOpen,
  onClose,
}: {
  note: notes.Note;
  renoter?: common.UserSummary;
  /** Opens one of the menu's sheets in place of the menu. */
  onOpen(sheet: MenuSheet): void;
  onClose(): void;
}) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const me = useMe();
  const pin = usePin();
  const hideRenotes = useHideRenotes();
  const remove = useDeleteNote();
  const muteThread = useMuteThread();
  const redraft = useRedraft();
  const copyLink = useCopyNoteLink();
  const mine = Boolean(me?.user && note.author?.id === me.user.id);
  const icon = (Icon: LucideIcon, danger = false) => (
    <Icon size={20} color={danger ? colors.danger : colors.ink} />
  );

  const actions: SheetAction[] = [];
  if (canCopy())
    actions.push({
      key: "copy-link",
      label: t("menu.copyLink"),
      icon: icon(Link2),
      onPress: () => void copyLink(note),
    });
  if (Number(note.counters?.likeCount ?? 0n) > 0)
    actions.push({
      key: "likers",
      label: t("menu.likers"),
      icon: icon(Heart),
      onPress: () => onOpen("likers"),
    });
  if (Number(note.counters?.renoteCount ?? 0n) > 0)
    actions.push({
      key: "renoters",
      label: t("menu.renoters"),
      icon: icon(Repeat2),
      onPress: () => onOpen("renoters"),
    });
  if (note.editCount > 0)
    actions.push({
      key: "history",
      label: t("edit.history"),
      icon: icon(History),
      onPress: () => onOpen("history"),
    });
  if (renoter && renoter.id !== me?.user?.id)
    actions.push({
      key: "hide-renotes",
      label: t("mutes.hideRenotes", { name: nameOf({ user: renoter }) }),
      icon: icon(Repeat2),
      onPress: () => void hideRenotes(renoter.id),
    });
  actions.push(
    {
      key: "mute",
      label: note.viewer?.threadMuted ? t("mutes.unmuteThread") : t("mutes.muteThread"),
      icon: icon(BellOff),
      onPress: () => void muteThread(note, !note.viewer?.threadMuted),
    },
    { key: "clip", label: t("clips:menu"), icon: icon(Paperclip), onPress: () => onOpen("clip") },
  );
  if (mine) {
    if (note.viewer?.canEdit)
      actions.push({
        key: "edit",
        label: t("edit.title"),
        icon: icon(Pencil),
        onPress: () => onOpen("edit"),
      });
    actions.push(
      {
        key: "redraft",
        label: t("edit.redraft"),
        icon: icon(RotateCcw),
        onPress: () => void redraft(note),
      },
      note.pinned
        ? {
            key: "unpin",
            label: t("menu.unpin"),
            icon: icon(PinOff),
            onPress: () => void pin(note, false),
          }
        : {
            key: "pin",
            label: t("menu.pin"),
            icon: icon(Pin),
            onPress: () => void pin(note, true),
          },
      {
        key: "visibility",
        label: t("menu.visibility"),
        icon: icon(Globe),
        onPress: () => onOpen("visibility"),
      },
      {
        key: "stats",
        label: t("menu.stats"),
        icon: icon(BarChart3),
        onPress: () => onOpen("stats"),
      },
      {
        key: "delete",
        label: t("menu.delete"),
        icon: icon(Trash2, true),
        destructive: true,
        onPress: () =>
          void confirm({
            title: t("delete.title"),
            description: t("delete.body"),
            confirmLabel: t("delete.confirm"),
            cancelLabel: t("visibility.cancel"),
            danger: true,
            onConfirm: () => void remove(note),
          }),
      },
    );
  } else {
    actions.push({
      key: "report",
      label: t("menu.report"),
      icon: icon(Flag, true),
      destructive: true,
      onPress: () => onOpen("report"),
    });
  }
  return <ActionSheet visible title={t("menu.label")} actions={actions} onClose={onClose} />;
}
