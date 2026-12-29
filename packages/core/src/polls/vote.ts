import { errorReason } from "@tokuly/api";

/**
 * Sends a vote in a poll as its card shows it. Resolves with the poll to show now, and why the vote was refused if it was.
 *
 * Two refusals say that the card is behind: the poll is over (`POLL_CLOSED`), or asks something else by now
 * (`POLL_CHANGED`; its server let its author edit it). It is read again then, as if the news of it had come. Not loaded,
 * one that is over is closed all the same (`closed`), and one that changed stays as it is: the next vote is refused too.
 */
export async function castVote<Poll>({
  vote,
  read,
  closed,
}: {
  vote(): Promise<{ poll?: Poll }>;
  read(): Promise<Poll | undefined>;
  /** The poll the card shows, as over. */
  closed: Poll;
}): Promise<{ poll?: Poll; refused?: unknown }> {
  try {
    return { poll: (await vote()).poll };
  } catch (refused) {
    const reason = errorReason(refused);
    if (reason !== "POLL_CLOSED" && reason !== "POLL_CHANGED") return { refused };
    const now = await read().catch(() => undefined);
    return { poll: now ?? (reason === "POLL_CLOSED" ? closed : undefined), refused };
  }
}
