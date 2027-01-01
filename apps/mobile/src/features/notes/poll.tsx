import { type notes, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { pollOfNote } from "@tokuly/core/notes";
import { useTranslation } from "react-i18next";
import { remoteEmojiText } from "#/features/federation/remote-emoji-text";
import { PollCard } from "#/features/polls";
import i18n from "#/lib/i18n";
import { useVote } from "./actions";

const EMOJI_SIZE = 16;

/**
 * The poll of a note. That of a post from another server has that server's emoji and says how old
 * its counts are; a vote goes to its author's server.
 */
export function NotePoll({
  note,
  poll,
  disabled = false,
}: {
  note: notes.Note;
  poll: notes.Poll;
  /** It takes no vote here: it stands in a quote. */
  disabled?: boolean;
}) {
  const { t } = useTranslation("polls");
  const vote = useVote();
  return (
    <PollCard
      poll={pollOfNote(poll)}
      namespace="notes"
      vote={disabled ? undefined : (choices) => vote(note, poll, choices)}
      label={note.remote && ((text) => remoteEmojiText(text, poll.emojis, EMOJI_SIZE))}
      terms={note.remote && t("card.toAuthor")}
      facts={
        poll.countedAt
          ? [t("card.countedAt", { age: compactAge(i18n, toMillis(poll.countedAt)) })]
          : []
      }
      problem={poll.voteUndelivered ? t("card.undelivered") : undefined}
    />
  );
}
