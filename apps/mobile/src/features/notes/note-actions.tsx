import type { common, notes } from "@tokuly/api";
import type { Engagement } from "@tokuly/core/engagement";
import { router } from "expo-router";
import { MessageCircle, MoreHorizontal, Repeat2, SmilePlus } from "lucide-react-native";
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
import { useMe } from "#/features/session/store";
import { webScreenHref } from "#/features/web/handoff";
import { SERVER_URL } from "#/lib/config";
import {
  noteSubject,
  useDeleteNote,
  useHideRenotes,
  useLike,
  useMuteThread,
  usePin,
  useReact,
  useRenote,
} from "./actions";
import { ClipSheet } from "./clip-sheet";
import { composeHref } from "./compose-href";
import { EditNoteSheet, HistorySheet } from "./edit-sheet";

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
  const [sheet, setSheet] = useState<"renote" | "react" | "more" | "clip" | "edit" | "history">();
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
          onClip={() => setSheet("clip")}
          onEdit={() => setSheet("edit")}
          onHistory={() => setSheet("history")}
          onClose={() => setSheet(undefined)}
        />
      )}
      {sheet === "clip" && <ClipSheet noteId={note.id} onClose={() => setSheet(undefined)} />}
      {sheet === "edit" && <EditNoteSheet note={note} onClose={() => setSheet(undefined)} />}
      {sheet === "history" && <HistorySheet note={note} onClose={() => setSheet(undefined)} />}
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

/**
 * The note's menu: clip, its earlier versions, mute the
 * conversation, hide someone's renotes and — on the viewer's own notes —
 * pin, edit and delete. Who may see it, the numbers and reporting are on
 * the web screen of the note.
 */
function MoreSheet({
  note,
  renoter,
  onClip,
  onEdit,
  onHistory,
  onClose,
}: {
  note: notes.Note;
  renoter?: common.UserSummary;
  onClip(): void;
  onEdit(): void;
  onHistory(): void;
  onClose(): void;
}) {
  const { t } = useTranslation("notes");
  const me = useMe();
  const pin = usePin();
  const hideRenotes = useHideRenotes();
  const remove = useDeleteNote();
  const muteThread = useMuteThread();
  const mine = Boolean(me?.user && note.author?.id === me.user.id);
  const onWeb = () => router.push(webScreenHref(`/notes/${note.id}`) as never);

  const actions: SheetAction[] = [
    { key: "clip", label: t("clips:menu"), onPress: onClip },
    ...(note.editCount > 0
      ? [{ key: "history", label: t("edit.history"), onPress: onHistory }]
      : []),
    {
      key: "mute",
      label: note.viewer?.threadMuted ? t("mutes.unmuteThread") : t("mutes.muteThread"),
      onPress: () => void muteThread(note, !note.viewer?.threadMuted),
    },
  ];
  if (renoter && renoter.id !== me?.user?.id)
    actions.push({
      key: "hide-renotes",
      label: t("mutes.hideRenotes", { name: nameOf({ user: renoter }) }),
      onPress: () => void hideRenotes(renoter.id),
    });
  if (mine) {
    actions.push(
      note.pinned
        ? { key: "unpin", label: t("menu.unpin"), onPress: () => void pin(note, false) }
        : { key: "pin", label: t("menu.pin"), onPress: () => void pin(note, true) },
    );
    if (note.viewer?.canEdit)
      actions.push({ key: "edit", label: t("edit.title"), onPress: onEdit });
    actions.push({
      key: "delete",
      label: t("menu.delete"),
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
    });
  } else {
    actions.push({
      key: "report",
      label: t("mobile:notes.reportOnWeb"),
      destructive: true,
      onPress: onWeb,
    });
  }
  return <ActionSheet visible title={t("menu.label")} actions={actions} onClose={onClose} />;
}
