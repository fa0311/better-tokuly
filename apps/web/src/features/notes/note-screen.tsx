import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { errorReason, type notes } from "@tokuly/api";
import { draftKey } from "@tokuly/core/drafts";
import { charCount, NOTE_MAX_CHARS, noteSubject, notesKeys } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { ImagePlus, SendHorizontal } from "lucide-react";
import { type KeyboardEvent, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AdultsRating } from "#/components/adults-rating";
import { useNewest } from "#/components/identity";
import { onDemand } from "#/components/on-demand";
import { Avatar } from "#/components/ui/avatar";
import { Button, buttonLook } from "#/components/ui/button";
import { Gone } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { BotMentionHint } from "#/features/chat/bot";
import { compactCount, useEngagement } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useGrowing } from "#/lib/grow";
import { isInputMethodKey } from "#/lib/input-method";
import { say } from "#/lib/say";
import { useDraft } from "#/lib/use-draft";
import { useTranslation } from "#/lib/use-translation";
import { useVisitSheet, useVisitState } from "#/lib/visit";
import { useMe } from "#/stores/session";
import { postNote } from "./actions";
import { useDeletedNotes, useIsDeleted, useQuotes, useThread } from "./api";
import { openCompose, useCompose } from "./compose-store";
import { type People, PeopleDialog } from "./note-actions";
import { NoteCard } from "./note-card";
import { useNoteRules } from "./rules";
import { NotesPage } from "./shell";
import { TimelineSkeleton } from "./timeline";

type ThreadTab = "replies" | "quotes";

// Only notes with comments from before they were replies load the comments' code.
const CommentThread = onDemand(
  () => import("#/features/comments").then((module) => module.CommentThread),
  "notice",
);

/** A note in its conversation: what it answers above it, the note itself, then its replies and the notes that quote it. */
export function NoteScreen({ noteId }: { noteId: string }) {
  const { t } = useTranslation("notes");
  const navigate = useNavigate();
  const router = useRouter();
  const thread = useThread(noteId);
  const gone = useIsDeleted(noteId);
  const deleted = useDeletedNotes((state) => state.ids);
  const [tab, setTab] = useVisitState<ThreadTab>(`note ${noteId}`, "replies");
  const engagement = useEngagement(noteSubject(noteId));
  const earlierComments = engagement.data?.commentCount ?? 0;
  const focus = useRef<HTMLDivElement>(null);

  const first = thread.data?.pages[0];
  const note = first?.note;
  const ancestors = first?.ancestors.filter((ancestor) => !deleted.has(ancestor.id)) ?? [];
  const replies = (thread.data?.pages.flatMap((page) => page.replies) ?? []).filter(
    (reply) => !deleted.has(reply.id),
  );

  // The note the page is about starts at the top; what it answers is a scroll up away.
  const loadedId = note?.id;
  const hasAncestors = ancestors.length > 0;
  useLayoutEffect(() => {
    if (loadedId && hasAncestors) focus.current?.scrollIntoView({ block: "start" });
  }, [loadedId, hasAncestors]);

  const leave = () =>
    router.history.canGoBack() ? router.history.back() : void navigate({ to: "/notes" });

  if (!note || gone) {
    const onward = (
      <Link to="/notes" className={buttonLook()}>
        {t("thread.toTimeline")}
      </Link>
    );
    return (
      <NotesPage title={t("thread.title")} back="/notes">
        {notRead(thread) && !gone ? (
          <NotRead query={thread} loading={<TimelineSkeleton />} gone={onward} namespace="notes" />
        ) : (
          <Gone action={onward} />
        )}
      </NotesPage>
    );
  }

  const replyCount = Number(note.counters?.replyCount ?? 0n);
  const remoteReplies = Number(note.counters?.remoteReplyCount ?? 0n);
  const quoteCount = Number(note.counters?.quoteCount ?? 0n);
  return (
    <NotesPage title={t("thread.title")} back="/notes" onRefresh={() => thread.refetch()}>
      <AdultsRating on={note.adultsOnly} />
      {ancestors.map((ancestor) => (
        <div key={ancestor.id}>
          <NoteCard note={ancestor} />
          <div aria-hidden className="ml-[2.1rem] h-3 w-0.5 bg-line" />
        </div>
      ))}
      <div ref={focus} className="scroll-mt-4">
        <NoteCard note={note} variant="focus" onDeleted={leave} />
      </div>
      <FocusStats note={note} onShowQuotes={() => setTab("quotes")} />
      <ReplyBox note={note} />

      <Tabs<ThreadTab>
        className="mt-5 mb-3"
        value={tab}
        onChange={setTab}
        items={[
          {
            value: "replies",
            label:
              replyCount > 0
                ? t("thread.repliesCount", { count: replyCount })
                : t("thread.replies"),
          },
          {
            value: "quotes",
            label:
              quoteCount > 0 ? t("thread.quotesCount", { count: quoteCount }) : t("thread.quotes"),
          },
        ]}
      />
      {tab === "replies" && remoteReplies > 0 && (
        <p className="mb-3 text-center text-sm text-ink-soft" data-testid="remote-replies">
          🌐 {t("thread.remoteReplies", { count: remoteReplies })}
        </p>
      )}
      {tab === "replies" ? (
        replies.length === 0 ? (
          !engagement.isLoading &&
          !engagement.isLoadingError &&
          earlierComments === 0 && (
            <EmptyState emoji="💭" title={t("thread.noReplies")} body={t("thread.noRepliesBody")} />
          )
        ) : (
          <div className="flex flex-col gap-2.5" data-testid="replies">
            <ul className="flex flex-col gap-2.5">
              {replies.map((reply) => (
                <li key={reply.id}>
                  <NoteCard note={reply} hideReplyContext />
                </li>
              ))}
            </ul>
            <LoadMore query={thread} />
          </div>
        )
      ) : (
        <Quotes noteId={note.id} />
      )}
      {tab === "replies" && engagement.isLoadingError && (
        <div className="mt-3">
          <NotRead query={engagement} compact />
        </div>
      )}
      {/* A note's comments are its replies; those written before stay readable here until none are left. */}
      {tab === "replies" && earlierComments > 0 && (
        <Suspense fallback={null}>
          <CommentThread
            subject={noteSubject(note.id)}
            closedNotice={t("thread.earlierComments")}
            className="mt-6"
          />
        </Suspense>
      )}
    </NotesPage>
  );
}

/** The numbers under the note, each leading to who or what is behind it. */
function FocusStats({ note, onShowQuotes }: { note: notes.Note; onShowQuotes(): void }) {
  const { t, i18n } = useTranslation("notes");
  const people = useVisitSheet<People>(`people of note ${note.id}`);
  const counters = note.counters;
  const stats = [
    {
      key: "likes",
      count: Number(counters?.likeCount ?? 0n),
      onClick: () => people.show("likers"),
    },
    {
      key: "renotes",
      count: Number(counters?.renoteCount ?? 0n),
      onClick: () => people.show("renoters"),
    },
    { key: "quotes", count: Number(counters?.quoteCount ?? 0n), onClick: onShowQuotes },
    { key: "views", count: Number(counters?.viewCount ?? 0n), onClick: undefined },
  ].filter((stat) => stat.count > 0);
  if (stats.length === 0) return null;

  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 px-2 text-sm text-ink-soft">
      {stats.map((stat) => {
        const body = (
          <>
            <span className="font-black text-ink tabular-nums">
              {compactCount(stat.count, i18n.language)}
            </span>{" "}
            {t(`thread.stats.${stat.key}`, { count: stat.count })}
          </>
        );
        return stat.onClick ? (
          <button
            key={stat.key}
            type="button"
            onClick={stat.onClick}
            className="rounded-md hover:underline"
          >
            {body}
          </button>
        ) : (
          <span key={stat.key}>{body}</span>
        );
      })}
      {people.shown && (
        <PeopleDialog
          kind={people.shown}
          noteId={note.id}
          place={people.place}
          onClose={() => people.show(undefined)}
        />
      )}
    </div>
  );
}

/**
 * A quick reply right under the note: type and send. Pictures, stamps and
 * the rest are a tap away in the full composer, which is also where the
 * posting rules are agreed to the first time.
 */
function ReplyBox({ note }: { note: notes.Note }) {
  const newest = useNewest();
  const { t } = useTranslation("notes");
  const me = useMe();
  const queryClient = useQueryClient();
  const rules = useNoteRules();
  // The composer's own draft of an answer to this note.
  const draft = useDraft(draftKey.note({ replyTo: note }));
  const [text, setText] = useState(draft.text);
  const composing = useCompose(({ open }) => open);
  // What the composer did with the words is so here too; it keeps them as it closes.
  useEffect(() => {
    if (!composing) setText(draft.text);
  }, [composing, draft.text]);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const field = useRef<HTMLTextAreaElement>(null);
  const length = charCount(text.trim());
  const over = length > NOTE_MAX_CHARS;
  const agreed = rules.data?.agreed ?? false;

  useGrowing(field, text);

  const send = useMutation({
    mutationFn: () =>
      postNote(queryClient, { text: text.trim(), replyToId: note.id, idempotencyKey }),
    onSuccess: () => {
      setText("");
      draft.save("");
      setIdempotencyKey(crypto.randomUUID());
      say(NOTES_ANSWERS, "toast.replied");
    },
    onError: (error) => {
      if (errorReason(error) === "RULES_NOT_ACCEPTED")
        void queryClient.invalidateQueries({ queryKey: notesKeys.rules });
      toast.error(errorMessage(error, { namespace: "notes" }));
    },
  });
  const canSend = text.trim() !== "" && !over && !send.isPending;
  const openFull = () => openCompose({ replyTo: note, text });

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isInputMethodKey(event)) return;
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && canSend) {
      event.preventDefault();
      send.mutate();
    }
  };

  if (!me?.user) return null;
  const box = (
    <div
      className="mt-3 flex items-end gap-2.5 rounded-[1.25rem] border-2 border-line bg-surface p-2.5 focus-within:border-brand"
      data-testid="reply-box"
    >
      <Avatar user={me.user} size="sm" className="mb-0.5" />
      <textarea
        ref={field}
        rows={1}
        value={text}
        readOnly={!agreed}
        aria-label={t("thread.replyPlaceholder", {
          handle: newest({ user: note.author }).user?.handle ?? "",
        })}
        placeholder={t("thread.replyPlaceholder", {
          handle: newest({ user: note.author }).user?.handle ?? "",
        })}
        // Before the rules are agreed to, the field leads to the composer, which shows them.
        onFocus={agreed ? undefined : openFull}
        onChange={(event) => {
          setText(event.target.value);
          draft.save(event.target.value);
        }}
        data-kept=""
        onKeyDown={onKeyDown}
        className="max-h-40 min-w-0 flex-1 resize-none bg-transparent py-1.5 text-[15px] leading-relaxed outline-none placeholder:text-ink-faint"
      />
      {length > NOTE_MAX_CHARS - 20 && (
        <span
          className={cn(
            "mb-2 text-xs font-black tabular-nums",
            over ? "text-danger" : "text-coral",
          )}
        >
          {NOTE_MAX_CHARS - length}
        </span>
      )}
      <button
        type="button"
        aria-label={t("thread.replyWithMore")}
        onClick={openFull}
        className="grid size-9 shrink-0 place-items-center rounded-full text-brand hover:bg-brand-soft"
      >
        <ImagePlus className="size-5" />
      </button>
      <Button
        size="icon-sm"
        aria-label={t("thread.sendReply")}
        disabled={!canSend}
        loading={send.isPending}
        onClick={() => send.mutate()}
      >
        {!send.isPending && <SendHorizontal className="size-4" />}
      </Button>
    </div>
  );
  return (
    <>
      {box}
      {text.includes("@") && <BotMentionHint text={text} className="mt-2 rounded-xl" />}
    </>
  );
}

function Quotes({ noteId }: { noteId: string }) {
  const { t } = useTranslation("notes");
  const query = useQuotes(noteId);
  const deleted = useDeletedNotes((state) => state.ids);
  const quotes = (query.data?.pages.flatMap((page) => page.notes) ?? []).filter(
    (quote) => !deleted.has(quote.id),
  );
  if (notRead(query)) return <NotRead query={query} loading={<TimelineSkeleton count={2} />} />;
  if (quotes.length === 0)
    return <EmptyState emoji="🗯️" title={t("thread.noQuotes")} body={t("thread.noQuotesBody")} />;
  return (
    <div className="flex flex-col gap-2.5" data-testid="quotes">
      <ul className="flex flex-col gap-2.5">
        {quotes.map((quote) => (
          <li key={quote.id}>
            <NoteCard note={quote} />
          </li>
        ))}
      </ul>
      <LoadMore query={query} />
    </div>
  );
}
