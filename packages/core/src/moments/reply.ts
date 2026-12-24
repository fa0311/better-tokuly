import type { moments } from "@tokuly/api";

/**
 * A reply to a moment in words is an ordinary direct message to its author, which says what it
 * answers, as one to a story does (`storyReply`): the string of `@tokuly/i18n` it is written with.
 */
export function momentReply({ caption }: Pick<moments.Moment, "caption">, text: string) {
  return caption
    ? ({ key: "moments:card.replyToCaptioned", values: { caption, text } } as const)
    : ({ key: "moments:card.replyTo", values: { text } } as const);
}
