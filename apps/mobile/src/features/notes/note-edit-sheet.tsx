import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type notes, toMillis } from "@tokuly/api";
import { charCount, NOTE_MAX_CHARS, notesKeys, patchNote } from "@tokuly/core/notes";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ErrorNote, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { errorMessage } from "#/lib/errors";
import { noteClient, useNoteEdits } from "./data";
import { NoteRichText } from "./rich-text";

/** Editing a note's words within the hour after posting. */
export function NoteEditSheet({ note, onClose }: { note: notes.Note; onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const [text, setText] = useState(note.text);
  const [warning, setWarning] = useState(note.contentWarningText);
  const save = useMutation({
    mutationFn: () =>
      noteClient().editNote({
        noteId: note.id,
        text,
        contentWarning: note.contentWarning,
        contentWarningText: warning,
        attachmentDetails: note.attachmentDetails.map(({ assetId, altText, sensitive }) => ({
          assetId,
          altText,
          sensitive,
        })),
      }),
    onSuccess: (response) => {
      const updated = response.note;
      if (updated)
        patchNote(queryClient, note.id, (current) => ({ ...updated, counters: current.counters }));
      void queryClient.invalidateQueries({ queryKey: notesKeys.edits(note.id) });
      Alert.alert(t("edit.saved"));
      onClose();
    },
    onError: (error) => Alert.alert(errorMessage(error, { namespace: "notes" })),
  });
  const over = charCount(text.trim()) > NOTE_MAX_CHARS;
  const unchanged = text === note.text && warning === note.contentWarningText;
  return (
    <Sheet visible testID="note-edit-sheet" dismissible={!save.isPending} onClose={onClose}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <View className="gap-3 px-2 pb-4">
          <View className="items-center gap-1 px-4">
            <Text className="text-lg font-black text-ink">{t("edit.title")}</Text>
            <Text className="text-center text-xs font-bold text-ink-soft">{t("edit.hint")}</Text>
          </View>
          {note.contentWarning && (
            <TextField
              testID="note-edit-warning"
              label={t("compose.warningText")}
              placeholder={t("compose.warningPlaceholder")}
              value={warning}
              maxLength={100}
              onChangeText={setWarning}
            />
          )}
          <TextField
            testID="note-edit-text"
            label={t("edit.title")}
            multiline
            value={text}
            maxLength={NOTE_MAX_CHARS * 2}
            onChangeText={setText}
          />
          {save.error && <ErrorNote>{errorMessage(save.error, { namespace: "notes" })}</ErrorNote>}
          <View className="flex-row justify-end gap-2">
            <Button testID="note-edit-cancel" variant="ghost" onPress={onClose}>
              {t("visibility.cancel")}
            </Button>
            <Button
              testID="note-edit-save"
              disabled={over || unchanged}
              loading={save.isPending}
              onPress={() => save.mutate()}
            >
              {t("edit.save")}
            </Button>
          </View>
        </View>
      </ScrollView>
    </Sheet>
  );
}

/** The earlier versions of an edited note, newest first. */
export function NoteHistorySheet({ note, onClose }: { note: notes.Note; onClose(): void }) {
  const { t, i18n } = useTranslation("notes");
  const query = useNoteEdits(note.id);
  const format = (ms: number) =>
    new Intl.DateTimeFormat(i18n.language, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(ms));
  return (
    <Sheet visible testID="note-history-sheet" onClose={onClose}>
      <ScrollView>
        <View className="gap-3 px-2 pb-4" testID="note-history">
          <Text className="px-4 text-center text-lg font-black text-ink">{t("edit.history")}</Text>
          {query.isPending ? (
            <Spinner />
          ) : query.error ? (
            <ErrorNote>{errorMessage(query.error, { namespace: "notes" })}</ErrorNote>
          ) : (
            (query.data ?? []).map((edit) => (
              <View
                key={edit.version}
                testID={`note-history-${edit.version}`}
                className="gap-1 rounded-2xl bg-surface-2 px-3 py-2.5"
              >
                <Text className="text-xs font-bold text-ink-faint">
                  {t("edit.version", { version: edit.version })} ·{" "}
                  {t("edit.replacedAt", { time: format(toMillis(edit.replacedAt)) })}
                </Text>
                {edit.contentWarningText !== "" && (
                  <Text className="text-sm font-bold text-ink-soft">{edit.contentWarningText}</Text>
                )}
                <NoteRichText note={{ text: edit.text, body: edit.body, mentions: [] }} />
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </Sheet>
  );
}
