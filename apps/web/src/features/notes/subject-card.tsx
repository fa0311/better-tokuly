import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { GenericSubjectCard, type SubjectCardProps } from "#/features/engagement";
import { useNote } from "./api";
import { NoteCard } from "./note-card";

/** A saved or reacted-to note on `/bookmarks`: the note itself, or the generic row if it cannot be loaded. */
export function NoteSubjectCard({ preview }: SubjectCardProps) {
  const note = useNote(preview.subject?.id ?? "");
  if (notRead(note))
    return (
      <NotRead
        query={note}
        compact
        loading={
          <Held>
            <Skeleton className="h-28" />
          </Held>
        }
      />
    );
  if (!note.data) return <GenericSubjectCard preview={preview} />;
  return <NoteCard note={note.data} />;
}
