import { useQueries, useQuery } from "@tanstack/react-query";
import type { engagement } from "@tokuly/api";
import { notesKeys, withReactions } from "@tokuly/core/notes";
import { View } from "react-native";
import { loadEngagement } from "#/features/engagement/data";
import { SubjectCard } from "#/features/engagement/subject-card";
import { loadNote, useDeletedNotes } from "./data";
import { NoteCard } from "./note-card";

/** A saved note, whole. A list asks for the notes of its rows in one call. */
const savedNote = (noteId: string) => ({
  ...withReactions(
    loadEngagement,
    { queryKey: notesKeys.note(noteId), queryFn: () => loadNote(noteId) },
    (note) => [note],
  ),
  staleTime: 60_000,
});

/**
 * Which of these notes are still on their way. Nobody can say how tall a note will be, so a list shows
 * its rows down to the first of them only: what is under a note never moves when it comes.
 */
export function useNotesOnTheirWay(noteIds: readonly string[]): ReadonlySet<string> {
  // Unread is quiet: a note that cannot be read stands as the row of what the list knows of it.
  const reads = useQueries({ queries: noteIds.map(savedNote) });
  return new Set(noteIds.filter((_, index) => reads[index]?.isPending));
}

/** A saved note, as the web's: the note itself, or the generic row if it cannot be loaded. */
export function NoteSubjectCard({
  preview,
  noteId,
}: {
  preview: engagement.SubjectPreview;
  noteId: string;
}) {
  // Unread is quiet: the row then stands with what the list knows of the note.
  const note = useQuery(savedNote(noteId));
  const deleted = useDeletedNotes().has(noteId);
  if (deleted) return <SubjectCard preview={{ ...preview, available: false }} />;
  if (!note.data) return <SubjectCard preview={preview} />;
  return (
    <View className="overflow-hidden rounded-card border-2 border-line">
      <NoteCard note={note.data} />
    </View>
  );
}
