import type { chat, common } from "@tokuly/api";
import type { Timeline } from "./timeline";

/** What a message's poll is after `incoming` was read or pushed: the later state, by its revision. */
export function laterPoll(
  held: common.Poll | undefined,
  incoming: common.Poll | undefined,
  /** `incoming` has what the viewer votes for; events for everyone have not. */
  yours: boolean,
): common.Poll | undefined {
  if (!held || !incoming) return incoming;
  const later = incoming.revision < held.revision ? held : incoming;
  return yours || later === held ? later : { ...later, myChoices: held.myChoices };
}

/** Applies a changed poll to the message it belongs to. */
export function withPoll(
  timeline: Timeline,
  change: Pick<chat.PollChanged, "messageId" | "poll" | "yours">,
): Timeline {
  if (!timeline.messages.some((held) => held.id === change.messageId)) return timeline;
  return {
    ...timeline,
    messages: timeline.messages.map((held) =>
      // An unsent message has none, whatever arrives late.
      held.id === change.messageId && held.poll
        ? { ...held, poll: laterPoll(held.poll, change.poll, change.yours) }
        : held,
    ),
  };
}
