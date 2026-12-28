import { useQuery } from "@tanstack/react-query";
import type { engagement } from "@tokuly/api";
import { notesKeys } from "@tokuly/core/notes";
import { View } from "react-native";
import { Skeleton } from "#/components/page";
import { SubjectCard } from "#/features/engagement/subject-card";
import { loadNote, useDeletedNotes } from "./data";
import { NoteCard } from "./note-card";

/** A saved note, as the web's: the note itself, or the generic row if it cannot be loaded. */
export function NoteSubjectCard({
  preview,
  noteId,
}: {
  preview: engagement.SubjectPreview;
  noteId: string;
}) {
  // A list asks for the notes of its rows in one call.
  // Unread is quiet: the row then stands with what the list knows of the note.
  const note = useQuery({
    queryKey: notesKeys.note(noteId),
    queryFn: () => loadNote(noteId),
    staleTime: 60_000,
  });
  const deleted = useDeletedNotes().has(noteId);
  if (deleted) return <SubjectCard preview={{ ...preview, available: false }} />;
  if (note.isPending) return <Skeleton className="h-28 rounded-card" />;
  if (!note.data) return <SubjectCard preview={preview} />;
  return (
    <View className="overflow-hidden rounded-card border-2 border-line">
      <NoteCard note={note.data} />
    </View>
  );
}
