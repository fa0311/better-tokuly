import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type notes, toMillis } from "@tokuly/api";
import { editChanges, editRequest, noteEditsQuery, notesKeys, patchNote } from "@tokuly/core/notes";
import {
  NOTE_EDIT_FIELD_OF_REASON,
  noteTextRule,
  WARNING_MAX,
  warningTextRule,
} from "@tokuly/core/notes/rules";
import { toast } from "sonner";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Dialog } from "#/components/ui/dialog";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NotRead, notRead } from "#/components/ui/not-read";
import { BotMentionHint } from "#/features/chat/bot";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { markNoteDeleted, muteClient, noteClient } from "./api";
import { NoteRichText } from "./rich-text";
import { noteDateTime } from "./time";

/** Editing a note's words within the hour after posting. */
export function EditDialog({ note, onClose }: { note: notes.Note; onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      text: note.text,
      warning: note.contentWarningText,
      adultsOnly: note.adultsOnly,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { note: updated } = await noteClient().editNote(editRequest(note, value));
        if (updated)
          patchNote(queryClient, note.id, (current) => ({
            ...updated,
            counters: current.counters,
            countersApart: current.countersApart,
          }));
        void queryClient.invalidateQueries({ queryKey: notesKeys.edits(note.id) });
        toast.success(t("edit.saved"));
        onClose();
      } catch (error) {
        showRefusal(formApi, error, NOTE_EDIT_FIELD_OF_REASON, "notes");
      }
    },
  });
  const changed = useStore(form.store, ({ values }) => editChanges(note, values));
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
            <field.TextArea namespace="notes" live aria-label={t("edit.title")} rows={6} />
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

/** Deletes one of the viewer's notes and keeps its content as a draft (削除して再編集). */
export function useRedraft(): (note: notes.Note) => Promise<void> {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { t } = useTranslation("notes");
  return async (note) => {
    try {
      await noteClient().redraftNote({ noteId: note.id });
      markNoteDeleted(note.id);
      void queryClient.invalidateQueries({ queryKey: notesKeys.drafts });
      toast.success(t("edit.redrafted"), {
        action: {
          label: t("toast.toDrafts"),
          onClick: () => void navigate({ to: "/notes/drafts" }),
        },
      });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };
}

/** Mutes or unmutes the conversation a note is in: no notifications from it. */
export function useMuteThread(): (note: notes.Note, muted: boolean) => Promise<void> {
  const queryClient = useQueryClient();
  const { t } = useTranslation("notes");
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
      toast.success(t(muted ? "mutes.threadMuted" : "mutes.threadUnmuted"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };
}

/** What only the author of a note is told of it. */
export const useNoteAnalytics = (noteId: string) =>
  useQuery({
    queryKey: notesKeys.analytics(noteId),
    queryFn: () => noteClient().getNoteAnalytics({ noteId }),
  });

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
      <h3 className="text-sm font-black text-ink-soft">{t("stats.byHour")}</h3>
      <p className="text-sm text-ink-soft">
        {t("stats.engagementRate", {
          rate: (data.engagementRate * 100).toLocaleString(i18n.language, {
            maximumFractionDigits: 1,
          }),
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
  const { t } = useTranslation("notes");
  return async (userId) => {
    try {
      await muteClient().hideRenotesFrom({ userId });
      void queryClient.invalidateQueries({ queryKey: notesKeys.timelines });
      void queryClient.invalidateQueries({ queryKey: notesKeys.mutes });
      toast.success(t("mutes.renotesHidden"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };
}
