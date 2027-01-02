import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type notes, toMillis } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import {
  deleteNote,
  editChanges,
  editOf,
  editRequest,
  noteEditsQuery,
  noteQueries,
  notesKeys,
  patchNote,
  renotesHidden,
} from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import {
  NOTE_EDIT_FIELD_OF_REASON,
  noteTextRule,
  WARNING_MAX,
  warningTextRule,
} from "@tokuly/core/notes/rules";
import { toast } from "sonner";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Heading } from "#/components/ui/block";
import { Dialog } from "#/components/ui/dialog";
import { changedFrom, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NotRead, notRead } from "#/components/ui/not-read";
import { BotMentionHint } from "#/features/chat/bot";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { markNoteDeleted, muteClient, noteClient } from "./api";
import { NoteRichText } from "./rich-text";
import { noteDateTime } from "./time";

/** Editing a note's words within the hour after posting. */
export function EditDialog({ note, onClose }: { note: notes.Note; onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const opened = editOf(note);
  const form = useAppForm({
    defaultValues: opened,
    onSubmit: async ({ value, formApi }) => {
      try {
        const { note: updated } = await noteClient().editNote(
          editRequest(note, value, changedFrom(formApi, opened)),
        );
        if (updated)
          patchNote(queryClient, note.id, (current) => ({
            ...updated,
            counters: current.counters,
            countersApart: current.countersApart,
          }));
        void queryClient.invalidateQueries({ queryKey: notesKeys.edits(note.id) });
        say(NOTES_ANSWERS, "edit.saved");
        if (savedWhole(formApi, value)) onClose();
      } catch (error) {
        showRefusal(formApi, error, NOTE_EDIT_FIELD_OF_REASON, "notes");
      }
    },
  });
  const changed = useStore(form.store, ({ values }) =>
    editChanges(changedFrom(form, opened), values),
  );
  const text = useStore(form.store, ({ values }) => values.text);
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("edit.title")}
        description={t("edit.hint")}
        cancelLabel={t("visibility.cancel")}
        submitLabel={t("edit.save")}
        submitProps={{ disabled: !changed }}
        formClassName="flex flex-col gap-3"
      >
        {note.contentWarning && (
          <form.AppField name="warning" validators={{ onChange: warningTextRule }}>
            {(field) => (
              <field.TextField
                namespace="notes"
                maxLength={WARNING_MAX}
                aria-label={t("compose.warningText")}
                placeholder={t("compose.warningPlaceholder")}
              />
            )}
          </form.AppField>
        )}
        <form.AppField name="text" validators={{ onChange: noteTextRule }}>
          {(field) => (
            <field.TextArea
              autoFocus
              namespace="notes"
              live
              aria-label={t("edit.title")}
              rows={6}
            />
          )}
        </form.AppField>
        {text !== note.text && text.includes("@") && (
          <BotMentionHint text={text} className="rounded-xl" />
        )}
        <form.AppField name="adultsOnly">
          {(field) => (
            <field.Control>
              {(adultsOnly: boolean, change) => (
                <AdultsOnlySwitch checked={adultsOnly} onChange={change} />
              )}
            </field.Control>
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

/** The earlier versions of an edited note, newest first. */
export function HistoryDialog({ note, onClose }: { note: notes.Note; onClose(): void }) {
  const { t, i18n } = useTranslation("notes");
  const query = useQuery(noteEditsQuery(noteClient, note.id));
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={t("edit.history")}>
      {notRead(query) && <NotRead query={query} compact />}
      <ol className="flex flex-col gap-3" data-testid="note-history">
        {(query.data ?? []).map((edit) => (
          <li key={edit.version} className="rounded-2xl bg-surface-2 px-3 py-2.5">
            <p className="mb-1 text-xs font-bold text-ink-faint">
              {t("edit.version", { version: edit.version })} ·{" "}
              {t("edit.replacedAt", {
                time: noteDateTime(toMillis(edit.replacedAt), i18n.language),
              })}
            </p>
            {edit.contentWarningText && (
              <p className="mb-1 text-sm font-bold text-ink-soft">{edit.contentWarningText}</p>
            )}
            <NoteRichText
              note={{ text: edit.text, body: edit.body, mentions: [] }}
              className="text-[15px]"
            />
          </li>
        ))}
      </ol>
    </Dialog>
  );
}

/** Deletes one of the viewer's notes and keeps its content as a draft (削除して再編集); resolves to whether it did. */
export function useRedraft(): (note: notes.Note) => Promise<boolean> {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async (note) => {
    try {
      await deleteNote(queryClient, noteClient(), note.id, {
        held: note,
        hide: markNoteDeleted,
        toDrafts: true,
      });
      say(
        NOTES_ANSWERS,
        "edit.redrafted",
        {},
        { step: () => void navigate({ to: "/notes/drafts" }) },
      );
      return true;
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
      return false;
    }
  };
}

/** Mutes or unmutes the conversation a note is in: no notifications from it. */
export function useMuteThread(): (note: notes.Note, muted: boolean) => Promise<void> {
  const queryClient = useQueryClient();
  return async (note, muted) => {
    try {
      if (muted) await muteClient().muteThread({ noteId: note.id });
      else await muteClient().unmuteThread({ noteId: note.id });
      patchNote(queryClient, note.id, (current) =>
        current.viewer
          ? { ...current, viewer: { ...current.viewer, threadMuted: muted } }
          : current,
      );
      void queryClient.invalidateQueries({ queryKey: notesKeys.mutes });
      say(NOTES_ANSWERS, muted ? "mutes.threadMuted" : "mutes.threadUnmuted");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };
}

/** What only the author of a note is told of it. */
export const useNoteAnalytics = (noteId: string) =>
  useQuery(noteQueries.analytics(noteClient, noteId));

/** Impressions by hour over the last two days, and the engagement rate. Author only. */
export function NoteAnalyticsPanel({ noteId }: { noteId: string }) {
  const { t, i18n } = useTranslation("notes");
  const query = useNoteAnalytics(noteId);
  if (notRead(query))
    return (
      <div className="mt-4">
        <NotRead query={query} compact loading={null} />
      </div>
    );
  const data = query.data;
  const hours = data.impressionsByHour;
  const highest = Math.max(1, ...hours.map((hour) => Number(hour.count)));
  return (
    <section className="mt-4" data-testid="note-analytics">
      <Heading level={4}>{t("stats.byHour")}</Heading>
      <p className="text-sm text-ink-soft">
        {t("stats.engagementRate", {
          rate: formatNumber(i18n.language, data.engagementRate * 100, { decimals: 1 }),
        })}
      </p>
      {hours.length === 0 ? (
        <p className="mt-2 text-sm text-ink-faint">{t("stats.noImpressions")}</p>
      ) : (
        <div className="mt-2 flex h-24 items-end gap-0.5" role="img" aria-label={t("stats.byHour")}>
          {hours.map((hour) => (
            <span
              key={toMillis(hour.hour)}
              title={`${noteDateTime(toMillis(hour.hour), i18n.language)}: ${hour.count}`}
              className="min-w-1 flex-1 rounded-t bg-brand"
              style={{ height: `${(Number(hour.count) / highest) * 100}%` }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/** Hides the renotes of one person from the viewer's timelines. */
export function useHideRenotes(): (userId: string) => Promise<void> {
  const queryClient = useQueryClient();
  return async (userId) => {
    try {
      await muteClient().hideRenotesFrom({ userId });
      renotesHidden(queryClient);
      say(NOTES_ANSWERS, "mutes.renotesHidden");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };
}
