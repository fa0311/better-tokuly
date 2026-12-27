import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type notes, toMillis } from "@tokuly/api";
import { editChanges, editRequest, noteEditsQuery, notesKeys, patchNote } from "@tokuly/core/notes";
import {
  NOTE_EDIT_FIELD_OF_REASON,
  noteTextRule,
  WARNING_MAX,
  warningTextRule,
} from "@tokuly/core/notes/rules";
import { formatterLocale } from "@tokuly/i18n/language";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { NotRead, notRead } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { BotMentionHint } from "#/features/chat/bot";
import { BotAskedAgain } from "./bot-answer";
import { asAccount, noteClient } from "./data";
import { NoteRichText } from "./rich-text";

/**
 * Editing one's note within the hour after posting: its words and its
 * content warning (`@tokuly/core/notes`, as on the web). The counters stay
 * as they are; every earlier version is kept.
 */
export function EditNoteSheet({ note, onClose }: { note: notes.Note; onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      text: note.text,
      warning: note.contentWarningText,
      adultsOnly: note.adultsOnly,
    },
    onSubmit: async ({ value, formApi }) => {
      const client = noteClient();
      try {
        const answer = await asAccount(() => client.editNote(editRequest(note, value)));
        if (!answer) return;
        const updated = answer.note;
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
  const { submitting } = useSubmitting(form);
  const changed = useStore(form.store, ({ values }) => editChanges(note, values));
  const text = useStore(form.store, ({ values }) => values.text);
  return (
    <Sheet visible onClose={onClose} dismissible={!submitting} testID="note-edit">
      <FormScrollView contentContainerClassName="gap-3 px-2 pt-1">
        <Text className="text-center text-base font-black text-ink">{t("edit.title")}</Text>
        <Text className="text-xs text-ink-soft">{t("edit.hint")}</Text>
        <SentFields sending={submitting} className="gap-3">
          {note.contentWarning && (
            <form.AppField name="warning" validators={{ onChange: warningTextRule }}>
              {(field) => (
                <field.TextField
                  labelHidden
                  namespace="notes"
                  testID="note-edit-warning"
                  label={t("compose.warningText")}
                  placeholder={t("compose.warningPlaceholder")}
                  maxLength={WARNING_MAX}
                />
              )}
            </form.AppField>
          )}
          <form.AppField name="text" validators={{ onChange: noteTextRule }}>
            {(field) => (
              <field.TextField
                live
                labelHidden
                namespace="notes"
                testID="note-edit-text"
                label={t("edit.title")}
                multiline
              />
            )}
          </form.AppField>
          {text !== note.text && text.includes("@") && <BotMentionHint text={text} />}
          <form.AppField name="adultsOnly">
            {(field) => (
              <field.Control>
                {(adultsOnly: boolean, change) => (
                  <AdultsOnlySwitch value={adultsOnly} onChange={change} disabled={submitting} />
                )}
              </field.Control>
            )}
          </form.AppField>
          {note.adultsOnly && <BotAskedAgain note={note} />}
        </SentFields>
        <form.AppForm>
          <form.SubmitButton testID="note-edit-save" block disabled={!changed}>
            {t("edit.save")}
          </form.SubmitButton>
        </form.AppForm>
      </FormScrollView>
    </Sheet>
  );
}

/** A note's earlier versions, newest first. */
export function HistorySheet({ note, onClose }: { note: notes.Note; onClose(): void }) {
  const { t, i18n } = useTranslation("notes");
  const query = useQuery(noteEditsQuery(noteClient, note.id));
  const time = (ms: number) =>
    new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ms));
  return (
    <Sheet visible onClose={onClose} testID="note-history">
      <View className="flex-shrink gap-3 px-2 pt-1">
        <Text className="text-center text-base font-black text-ink">{t("edit.history")}</Text>
        {notRead(query) ? (
          <NotRead query={query} compact />
        ) : (
          <ScrollView contentContainerClassName="gap-3 pb-4">
            {(query.data ?? []).map((edit) => (
              <View key={edit.version} className="gap-1 rounded-2xl bg-surface-2 px-3 py-2.5">
                <Text className="text-xs font-bold text-ink-faint">
                  {`${t("edit.version", { version: edit.version })} · ${t("edit.replacedAt", {
                    time: edit.replacedAt ? time(toMillis(edit.replacedAt)) : "",
                  })}`}
                </Text>
                {edit.contentWarningText ? (
                  <Text className="text-sm font-bold text-ink-soft">{edit.contentWarningText}</Text>
                ) : null}
                <NoteRichText note={{ text: edit.text, body: edit.body, mentions: [] }} />
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </Sheet>
  );
}
