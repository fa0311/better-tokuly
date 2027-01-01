import type { common, notes } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import { noteSubject } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { router } from "expo-router";
import {
  BarChart3,
  BellOff,
  Flag,
  FolderPlus,
  Globe,
  Heart,
  History,
  Link2,
  type LucideIcon,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Pin,
  PinOff,
  Quote,
  Repeat2,
  RotateCcw,
  Trash2,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { useNameOf, useNewest } from "#/components/identity";
import { CollectionChooser } from "#/features/engagement/collection-chooser";
import {
  ActionButton,
  ContentActions,
  LikeAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement/content-actions";
import { ReactAction } from "#/features/engagement/reactions";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useShowOnMap } from "#/features/engagement/show-on-map";
import { useMe } from "#/features/session/store";
import { canCopy } from "#/lib/clipboard";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import {
  useCopyNoteLink,
  useDeleteNote,
  useHideRenotes,
  useLike,
  useMuteThread,
  usePin,
  useRedraft,
  useRenote,
} from "./actions";
import { composeHref } from "./compose-href";
import { EditNoteSheet, HistorySheet } from "./edit-sheet";
import { PeopleSheet, StatsSheet, VisibilitySheet } from "./menu-sheets";

/**
 * The row under a note, in `ContentActions`: reply, renote (or quote),
 * like, an emoji reaction, share, save and the menu. What the viewer may do is the server's call (`viewer`):
 * locked accounts and narrow audiences cannot be renoted or quoted.
 */
export function NoteActions({ note }: { note: notes.Note }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const like = useLike();
  const renote = useRenote();
  const [renoting, setRenoting] = useState(false);
  const subject = noteSubject(note.id);
  const liked = note.viewer?.liked ?? false;
  const renoted = note.viewer?.renoted ?? false;
  const canRenote = note.viewer?.canRenote ?? false;
  const canQuote = note.viewer?.canQuote ?? false;

  // Both, whichever can be done: the first does not stand in the place of the second.
  const renoteActions: SheetAction[] = [
    {
      key: "renote",
      label: renoted ? t("actions.undoRenote") : t("actions.renoteNow"),
      icon: <Repeat2 size={20} color={colors.ink} />,
      disabled: !canRenote && !renoted,
      onPress: () => void renote(note),
    },
    {
      key: "quote",
      label: t("actions.quote"),
      icon: <Quote size={20} color={colors.ink} />,
      disabled: !canQuote,
      onPress: () => router.push(composeHref({ quote: note.id })),
    },
  ];

  return (
    <ContentActions className="-mx-2 flex-nowrap justify-between">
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
          canRenote || canQuote || renoted
            ? setRenoting(true)
            : say(NOTES_ANSWERS, "actions.renotePublicOnly")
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
      <ReactAction subject={subject} testID="note-react" />
      <ShareAction
        subject={subject}
        title={t("share.title", { handle: note.author?.handle ?? "" })}
        testID="note-share"
      />
      <SaveAction subject={subject} testID="note-save" />

      <ActionSheet visible={renoting} actions={renoteActions} onClose={() => setRenoting(false)} />
    </ContentActions>
  );
}

/**
 * The three dots at the head of a note, as the web's `NoteMenu`, with the sheets its menu opens. They
 * stand beside the time and not in the row of actions, which is full at 320 px.
 */
export function NoteMenu({
  note,
  renoter,
  onDeleted,
}: {
  note: notes.Note;
  renoter?: common.UserSummary;
  /** The note's own page: it has nothing to show any more. */
  onDeleted?(): void;
}) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const newest = useNewest();
  const [sheet, setSheet] = useState<"more" | MenuSheet>();
  return (
    <>
      {/* 44 px to the finger in a line of text: it reaches over the line and makes it no taller. */}
      <Pressable
        testID="note-more"
        accessibilityRole="button"
        accessibilityLabel={t("engagement:actions.more")}
        onPress={() => setSheet("more")}
        className="-my-3 -mr-3 h-11 w-11 items-center justify-center rounded-full active:bg-surface-2"
      >
        <MoreHorizontal size={18} color={colors["ink-faint"]} />
      </Pressable>
      {sheet === "more" && (
        <MoreSheet
          note={note}
          renoter={renoter}
          onDeleted={onDeleted}
          onOpen={setSheet}
          onClose={() => setSheet(undefined)}
        />
      )}
      {sheet === "collection" && (
        <CollectionChooser
          subject={noteSubject(note.id)}
          visible
          onClose={() => setSheet(undefined)}
        />
      )}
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
        subject={sheet === "report" ? noteSubject(note.id) : null}
        label={t("report.label", { handle: newest({ user: note.author }).user?.handle ?? "" })}
        onClose={() => setSheet(undefined)}
      />
    </>
  );
}

type MenuSheet =
  "collection" | "edit" | "history" | "likers" | "renoters" | "visibility" | "stats" | "report";

/**
 * The note's menu, as the web's `NoteMenu`: copy its link, see who liked
 * and renoted it (when someone did), its earlier versions, hide someone's
 * renotes, mute the conversation, put it into a collection and — on the viewer's own notes —
 * edit, redraft, pin, change who sees it, look at its numbers or delete it;
 * on other people's notes, report it.
 */
export function MoreSheet({
  note,
  renoter,
  onDeleted,
  onOpen,
  onClose,
}: {
  note: notes.Note;
  renoter?: common.UserSummary;
  /** Opens one of the menu's sheets in place of the menu. */
  onDeleted?(): void;
  onOpen(sheet: MenuSheet): void;
  onClose(): void;
}) {
  const nameOf = useNameOf();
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
    <Icon size={20} color={danger ? colors["word-danger"] : colors.ink} />
  );

  const actions: SheetAction[] = [...useShowOnMap(noteSubject(note.id))];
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
    {
      key: "collection",
      label: t("engagement:bookmarks.choose"),
      icon: icon(FolderPlus),
      onPress: () => onOpen("collection"),
    },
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
        onPress: () => void redraft(note).then((done) => done && onDeleted?.()),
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
            send: async () => {
              if (!(await remove(note))) return REFUSED;
              onDeleted?.();
            },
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
