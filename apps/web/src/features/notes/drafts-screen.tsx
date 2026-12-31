import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type notes, toMillis } from "@tokuly/api";
import { AFTER, noteThings } from "@tokuly/core/actions";
import { notesKeys } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { BarChart3, CalendarClock, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Nothing } from "#/features/create/nothing";
import { useNextStep } from "#/features/engagement/next-step";
import { errorMessage, useErrorWords } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { draftClient } from "./api";
import { useGoOnWith } from "./saved-drafts";
import { NotesPage } from "./shell";
import { noteDateTime } from "./time";

/** The person's drafts kept on the server, and the notes they scheduled. */
export function DraftsScreen() {
  const { t, i18n } = useTranslation("notes");
  const errorWords = useErrorWords();
  const [scheduledOnly, setScheduledOnly] = useVisitState("drafts", false);
  const queryClient = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: [...notesKeys.drafts, scheduledOnly],
    queryFn: ({ pageParam }) =>
      draftClient().listDrafts({ scheduledOnly, page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const drafts = query.data?.pages.flatMap((page) => page.drafts) ?? [];
  const refresh = () => queryClient.invalidateQueries({ queryKey: notesKeys.drafts });
  const goOn = useGoOnWith();
  const next = useNextStep(AFTER.notePosted);
  const publish = useMutation({
    mutationFn: (draft: notes.Draft) => draftClient().publishDraft({ draftId: draft.id }),
    onSuccess: (response) => {
      void refresh();
      void queryClient.invalidateQueries({ queryKey: notesKeys.timelines });
      say(
        NOTES_ANSWERS,
        "toast.posted",
        {},
        { ...(response.note && next(noteThings(response.note))) },
      );
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notes" })),
  });
  const remove = useMutation({
    mutationFn: (draft: notes.Draft) => draftClient().deleteDraft({ draftId: draft.id }),
    onSuccess: () => {
      void refresh();
      say(NOTES_ANSWERS, "drafts.deleted");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notes" })),
  });

  return (
    <NotesPage title={t("common:nav.notes")} section="notes">
      <ChoiceChips
        label={t("common:choose.show")}
        options={[
          { value: "all", label: t("drafts.all") },
          { value: "scheduled", label: t("drafts.scheduled") },
        ]}
        value={scheduledOnly ? "scheduled" : "all"}
        onChange={(value) => setScheduledOnly(value === "scheduled")}
        className="mb-3"
      />
      {notRead(query) && <NotRead query={query} loading={null} />}
      {query.isSuccess && drafts.length === 0 && <Nothing of="drafts" />}
      <ul className="flex flex-col gap-2.5" data-testid="drafts">
        {drafts.map((draft) => (
          <li
            key={draft.id}
            data-testid="draft"
            className="relative rounded-[1.25rem] border-2 border-line bg-surface px-3.5 py-3 has-[.goes-on:hover]:border-ink"
          >
            {/* The whole card goes on with it; its buttons lie over that. */}
            <button
              type="button"
              onClick={() => goOn.mutate(draft)}
              className="goes-on block w-full text-left after:absolute after:inset-0 after:rounded-[1.25rem]"
            >
              <span className="line-clamp-3 break-words whitespace-pre-wrap">
                {draft.content?.text || t("drafts.noText")}
              </span>
            </button>
            {draft.content?.poll && (
              <p className="mt-1 flex items-center gap-1 text-xs font-bold text-ink-faint">
                <BarChart3 className="size-3.5" />
                {t("polls:title")}
              </p>
            )}
            {draft.attachments.length > 0 && (
              <p className="mt-1 text-xs font-bold text-ink-faint">
                {t("drafts.attachments", { count: draft.attachments.length })}
              </p>
            )}
            {draft.scheduledAt && (
              <p className="mt-1.5 flex items-center gap-1.5 text-sm font-black text-brand">
                <CalendarClock className="size-4" />
                {t("drafts.scheduledAt", {
                  time: noteDateTime(toMillis(draft.scheduledAt), i18n.language),
                })}
              </p>
            )}
            {draft.failureReason && (
              <p className="mt-1.5 text-sm font-bold text-danger">
                {t("drafts.failed", {
                  reason:
                    errorWords.reason(draft.failureReason, { namespace: "notes" }) ??
                    draft.failureReason,
                })}
              </p>
            )}
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs whitespace-nowrap text-ink-faint">
                {noteDateTime(toMillis(draft.updatedAt), i18n.language)}
              </span>
              <span className="flex-1" />
              <Button
                variant="ghost"
                size="sm"
                className="relative"
                aria-label={t("drafts.delete")}
                onClick={() => remove.mutate(draft)}
              >
                <Trash2 className="size-4" />
              </Button>
              <Button
                size="sm"
                className="relative"
                loading={publish.isPending && publish.variables === draft}
                onClick={() => publish.mutate(draft)}
              >
                <Send className="size-4" />
                {t("drafts.publish")}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {drafts.length > 0 && <LoadMore query={query} />}
    </NotesPage>
  );
}
