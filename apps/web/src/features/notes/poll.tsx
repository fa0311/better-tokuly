import { useQueryClient } from "@tanstack/react-query";
import { type notes, toMillis } from "@tokuly/api";
import { patchNote, pollOfNote, voteInNote } from "@tokuly/core/notes";
import { RemoteEmojiText } from "#/features/federation/remote-emoji-text";
import { PollCard } from "#/features/polls";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { noteClient } from "./api";
import { useClock } from "./time";

/**
 * The poll of a note. That of a post from another server has that server's emoji and says how old
 * its counts are; a vote goes to its author's server.
 */
export function NotePoll({
  note,
  poll,
  disabled,
}: {
  note: notes.Note;
  poll: notes.Poll;
  disabled?: boolean;
}) {
  const { t, i18n } = useTranslation("polls");
  const queryClient = useQueryClient();
  const me = useMe();
  useClock();
  return (
    <PollCard
      poll={pollOfNote(poll)}
      namespace="notes"
      vote={
        me?.user && !disabled
          ? async (choices) => {
              const { poll: now, refused } = await voteInNote(noteClient(), note.id, poll, choices);
              if (now) patchNote(queryClient, note.id, (current) => ({ ...current, poll: now }));
              if (refused) throw refused;
            }
          : undefined
      }
      label={
        note.remote ? (text) => <RemoteEmojiText text={text} emojis={poll.emojis} /> : undefined
      }
      terms={note.remote ? t("card.toAuthor") : undefined}
      facts={
        poll.countedAt
          ? [t("card.countedAt", { age: compactAge(i18n, toMillis(poll.countedAt)) })]
          : []
      }
      problem={poll.voteUndelivered ? t("card.undelivered") : undefined}
    />
  );
}
