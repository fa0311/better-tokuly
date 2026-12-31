import { useInfiniteQuery } from "@tanstack/react-query";
import type { common, notes } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import { formatNumber } from "@tokuly/core/format";
import { noteSubject, notesKeys, shareTargetKey } from "@tokuly/core/notes";
import {
  BarChart3,
  BellOff,
  Ellipsis,
  Flag,
  FolderPlus,
  Globe,
  Heart,
  History,
  Link2,
  MessageCircle,
  Pencil,
  Pin,
  PinOff,
  Quote,
  Repeat2,
  RotateCcw,
  Trash2,
  UsersRound,
} from "lucide-react";
import { useState } from "react";
import { UserRow, useNameOf, useNewest } from "#/components/identity";
import { onDemand } from "#/components/on-demand";
import { Heading } from "#/components/ui/block";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { Fact, Facts, StatTile, StatTiles } from "#/components/ui/facts";
import { LoadMore } from "#/components/ui/load-more";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import {
  ActionButton,
  AddReactionButton,
  ContentActions,
  LikeAction,
  openCollectionChooser,
  ReportDialog,
  SaveAction,
  ShareAction,
  useCopySubjectLink,
  useEngagement,
  useShareStats,
  useShowOnMap,
} from "#/features/engagement";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { type SheetPlace, useVisitSheet } from "#/lib/visit";
import { useMe } from "#/stores/session";
import { useDeleteNote, useLike, usePin, useRenote } from "./actions";
import { noteClient } from "./api";
import { openCompose } from "./compose-store";
import {
  EditDialog,
  HistoryDialog,
  NoteAnalyticsPanel,
  useHideRenotes,
  useMuteThread,
  useNoteAnalytics,
  useRedraft,
} from "./note-extras";

// Every note's card has the menu; the choices come with the first time somebody changes them.
const VisibilityDialog = onDemand(
  () => import("./visibility-dialog").then((module) => module.VisibilityDialog),
  "toast",
  "nothing",
);

/**
 * The row under a note, the shared set of actions: reply (a reply is a
 * note), renote or quote, like (the note's own), an emoji reaction, share
 * and save. Counts are the note's own and move live. The more menu is
 * `NoteMenu`, in the note's header.
 */
export function NoteActions({ note, className }: { note: notes.Note; className?: string }) {
  const newest = useNewest();
  const { t } = useTranslation("notes");
  const like = useLike();
  const renote = useRenote();
  const subject = noteSubject(note.id);
  const liked = note.viewer?.liked ?? false;
  const renoted = note.viewer?.renoted ?? false;
  // What the viewer may do is the server's call (locked accounts, audiences).
  const canRenote = note.viewer?.canRenote ?? false;
  const canQuote = note.viewer?.canQuote ?? false;
  const author = note.author?.handle ?? "";

  return (
    <ContentActions className={cn("flex-nowrap justify-between gap-0", className)}>
      <ActionButton
        icon={MessageCircle}
        label={t("actions.reply")}
        count={Number(note.counters?.replyCount ?? 0n)}
        onClick={() => openCompose({ replyTo: note })}
      />
      <Menu
        title={t("share.title", { handle: newest({ user: note.author }).user?.handle ?? "" })}
        align="start"
        trigger={
          <ActionButton
            icon={Repeat2}
            label={t("actions.renote")}
            tone="repost"
            pressed={renoted}
            count={Number(note.counters?.renoteCount ?? 0n)}
            disabled={!canRenote && !canQuote}
            title={canRenote || canQuote ? undefined : t("actions.renotePublicOnly")}
          />
        }
        actions={[
          {
            label: renoted ? t("actions.undoRenote") : t("actions.renoteNow"),
            icon: <Repeat2 />,
            disabled: !canRenote && !renoted,
            onSelect: () => void renote(note),
          },
          {
            label: t("actions.quote"),
            icon: <Quote />,
            disabled: !canQuote,
            onSelect: () => openCompose({ quote: note }),
          },
        ]}
      />
      <LikeAction
        subject={subject}
        own={{
          liked,
          count: Number(note.counters?.likeCount ?? 0n),
          onChange: () => void like(note),
        }}
      />
      <AddReactionButton subject={subject} />
      <ShareAction subject={subject} title={t("share.title", { handle: author })} />
      <SaveAction subject={subject} />
    </ContentActions>
  );
}

type Sheet = "delete" | "visibility" | "report" | "stats" | "edit" | "history";
export type People = "likers" | "renoters";

/**
 * The "more" menu of a note: copy its link, see who liked and renoted it,
 * and — on the viewer's own notes — pin it, change who sees it, look at its
 * numbers or delete it; on other people's notes, report it.
 */
export function NoteMenu({
  note,
  renoter,
  onDeleted,
}: {
  note: notes.Note;
  /** Set on a renote row: who renoted it, whose renotes can be hidden from here. */
  renoter?: common.UserSummary;
  onDeleted?(): void;
}) {
  const newest = useNewest();
  const nameOf = useNameOf();
  const { t } = useTranslation("notes");
  const me = useMe();
  const [sheet, setSheet] = useState<Sheet>();
  const people = useVisitSheet<People>(`people from the menu of note ${note.id}`);
  const copyLink = useCopySubjectLink(noteSubject(note.id));
  const onMap = useShowOnMap(noteSubject(note.id));
  const pin = usePin();
  const remove = useDeleteNote();
  const redraft = useRedraft();
  const muteThread = useMuteThread();
  const hideRenotes = useHideRenotes();
  const mine = Boolean(me?.user && note.author?.id === me.user.id);
  const close = () => setSheet(undefined);

  const actions: MenuAction[] = [
    ...onMap,
    { label: t("menu.copyLink"), icon: <Link2 />, onSelect: () => void copyLink() },
  ];
  if (Number(note.counters?.likeCount ?? 0n) > 0)
    actions.push({
      label: t("menu.likers"),
      icon: <Heart />,
      onSelect: () => people.show("likers"),
    });
  if (Number(note.counters?.renoteCount ?? 0n) > 0)
    actions.push({
      label: t("menu.renoters"),
      icon: <Repeat2 />,
      onSelect: () => people.show("renoters"),
    });
  if (note.editCount > 0)
    actions.push({
      label: t("edit.history"),
      icon: <History />,
      onSelect: () => setSheet("history"),
    });
  if (me?.user && renoter && renoter.id !== me.user.id)
    actions.push({
      label: t("mutes.hideRenotes", { name: nameOf({ user: renoter }) }),
      icon: <Repeat2 />,
      onSelect: () => void hideRenotes(renoter.id),
    });
  if (me?.user)
    actions.push({
      label: note.viewer?.threadMuted ? t("mutes.unmuteThread") : t("mutes.muteThread"),
      icon: <BellOff />,
      onSelect: () => void muteThread(note, !note.viewer?.threadMuted),
    });
  if (me?.user)
    actions.push({
      label: t("engagement:bookmarks.choose"),
      icon: <FolderPlus />,
      onSelect: () => openCollectionChooser(noteSubject(note.id)),
    });
  if (mine) {
    if (note.viewer?.canEdit)
      actions.push({ label: t("edit.title"), icon: <Pencil />, onSelect: () => setSheet("edit") });
    actions.push({
      label: t("edit.redraft"),
      icon: <RotateCcw />,
      onSelect: () => void redraft(note).then((done) => done && onDeleted?.()),
    });
    actions.push(
      note.pinned
        ? { label: t("menu.unpin"), icon: <PinOff />, onSelect: () => void pin(note, false) }
        : { label: t("menu.pin"), icon: <Pin />, onSelect: () => void pin(note, true) },
      { label: t("menu.visibility"), icon: <Globe />, onSelect: () => setSheet("visibility") },
      { label: t("menu.stats"), icon: <BarChart3 />, onSelect: () => setSheet("stats") },
      {
        label: t("menu.delete"),
        icon: <Trash2 />,
        danger: true,
        onSelect: () => setSheet("delete"),
      },
    );
  } else {
    actions.push({
      label: t("menu.report"),
      icon: <Flag />,
      danger: true,
      onSelect: () => setSheet("report"),
    });
  }

  return (
    <>
      <Menu
        title={t("share.title", { handle: newest({ user: note.author }).user?.handle ?? "" })}
        trigger={
          <button
            type="button"
            aria-label={t("menu.label")}
            className="-my-1 -mr-1.5 grid size-8 shrink-0 place-items-center rounded-full text-ink-faint hover:bg-surface-2 hover:text-ink"
          >
            <Ellipsis className="size-[18px]" />
          </button>
        }
        actions={actions}
      />
      <ConfirmDialog
        open={sheet === "delete"}
        onOpenChange={(open) => !open && close()}
        title={t("delete.title")}
        description={t("delete.body")}
        confirmLabel={t("delete.confirm")}
        danger
        send={async () => {
          if (!(await remove(note))) return REFUSED;
          onDeleted?.();
        }}
      />
      {sheet === "visibility" && <VisibilityDialog note={note} onClose={close} />}
      {people.shown && (
        <PeopleDialog
          kind={people.shown}
          noteId={note.id}
          place={people.place}
          onClose={() => people.show(undefined)}
        />
      )}
      {sheet === "stats" && <StatsDialog note={note} onClose={close} />}
      {sheet === "edit" && <EditDialog note={note} onClose={close} />}
      {sheet === "history" && <HistoryDialog note={note} onClose={close} />}
      <ReportDialog
        subject={noteSubject(note.id)}
        open={sheet === "report"}
        onOpenChange={(open) => !open && close()}
        label={t("report.label", { handle: newest({ user: note.author }).user?.handle ?? "" })}
      />
    </>
  );
}

/** Who liked or renoted a note, most recent first. */
export function PeopleDialog({
  kind,
  noteId,
  place,
  onClose,
}: {
  kind: People;
  noteId: string;
  place?: SheetPlace;
  onClose(): void;
}) {
  const { t } = useTranslation("notes");
  const query = useInfiniteQuery({
    queryKey: kind === "likers" ? notesKeys.likers(noteId) : notesKeys.renoters(noteId),
    queryFn: async ({ pageParam }) => {
      const page = { cursor: pageParam, limit: 30 };
      const response =
        kind === "likers"
          ? await noteClient().listNoteLikers({ noteId, page })
          : await noteClient().listNoteRenoters({ noteId, page });
      return { users: response.users, nextCursor: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor || undefined,
  });
  const users = query.data?.pages.flatMap((page) => page.users) ?? [];

  return (
    <Dialog
      open
      place={place}
      onOpenChange={(open) => !open && onClose()}
      title={t(`people.${kind}`)}
    >
      {notRead(query) ? (
        <NotRead
          query={query}
          compact
          loading={
            <div className="flex flex-col gap-2">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          }
        />
      ) : users.length === 0 ? (
        <EmptyState emoji="🫧" title={t("people.empty")} />
      ) : (
        <ul className="flex flex-col" data-testid={kind}>
          {users.map((user) => (
            <li key={user.id}>
              <UserRow user={user} className="px-2 py-2" />
            </li>
          ))}
          <LoadMore query={query} />
        </ul>
      )}
    </Dialog>
  );
}

/** The numbers of one of the viewer's own notes: views, reactions, saves, and how it was shared. */
function StatsDialog({ note, onClose }: { note: notes.Note; onClose(): void }) {
  const { t, i18n } = useTranslation("notes");
  const subject = noteSubject(note.id);
  const engagementRead = useEngagement(subject);
  const { data } = engagementRead;
  const shares = useShareStats(subject, true);
  // Unread is quiet: `NoteAnalyticsPanel` below reads the same and says so.
  const analytics = useNoteAnalytics(note.id);
  const counters = note.counters;
  /** A number of another read: a dash until it is known, never a nought. */
  const known = (value: bigint | number | undefined) => value ?? "–";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={t("stats.title")}>
      <StatTiles>
        <StatTile
          label={t("stats.views", { count: Number(counters?.viewCount ?? 0) })}
          value={counters?.viewCount ?? 0}
        />
        <StatTile
          label={t("stats.likes", { count: counters?.likeCount ?? 0 })}
          value={counters?.likeCount ?? 0}
        />
        <StatTile
          label={t("stats.renotes", { count: counters?.renoteCount ?? 0 })}
          value={counters?.renoteCount ?? 0}
        />
        <StatTile
          label={t("stats.quotes", { count: counters?.quoteCount ?? 0 })}
          value={counters?.quoteCount ?? 0}
        />
        <StatTile label={t("stats.replies")} value={counters?.replyCount ?? 0} />
        <StatTile label={t("stats.reactions")} value={known(data?.emojiTotal)} />
        <StatTile label={t("stats.saves")} value={known(data?.bookmarkCount)} />
        <StatTile label={t("stats.collections")} value={known(analytics.data?.collectionCount)} />
        <StatTile
          label={t("stats.shares")}
          value={known(shares.data?.shareCount ?? data?.shareCount)}
        />
      </StatTiles>
      {(engagementRead.isLoadingError || shares.isLoadingError) && (
        <div className="mt-4">
          <NotRead query={[engagementRead, shares]} compact />
        </div>
      )}
      <NoteAnalyticsPanel noteId={note.id} />
      {shares.data && shares.data.targets.length > 0 && (
        <div className="mt-4">
          <Heading level={4} icon={<UsersRound />}>
            {t("stats.shareBreakdown")}
          </Heading>
          <Facts className="mt-1">
            {shares.data.targets.map((entry) => (
              <Fact key={entry.target} label={t(`stats.targets.${shareTargetKey(entry.target)}`)}>
                {formatNumber(i18n.language, entry.count)}
              </Fact>
            ))}
          </Facts>
        </div>
      )}
    </Dialog>
  );
}
