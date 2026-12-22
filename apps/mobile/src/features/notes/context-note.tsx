import type { notes } from "@tokuly/api";
import { Text, View } from "react-native";
import { UserFace, UserHandle, UserName } from "#/components/identity";
import { NoteBody } from "./note-card";

/** The note being answered or quoted, in the composer: who wrote it and what it says, whole. */
export function ContextNote({ note, label }: { note: notes.Note; label?: string }) {
  return (
    <View className="gap-1.5 rounded-2xl border-2 border-line bg-surface p-3">
      {label && <Text className="text-xs font-black text-brand">{label}</Text>}
      <View className="flex-row items-center gap-1.5">
        <UserFace user={note.author} size="xs" link={false} />
        <UserName
          link={false}
          user={note.author}
          size="xs"
          className="min-w-0 shrink font-black text-ink"
        />
        <UserHandle user={note.author} className="min-w-0 shrink text-xs text-ink-faint" />
      </View>
      <NoteBody note={note} />
    </View>
  );
}
