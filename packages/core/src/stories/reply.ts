import type { notes } from "@tokuly/api";

/** How long a reply may be: with the story's title before it, it still fits a chat message. */
export const STORY_REPLY_MAX = 2000;

/**
 * A reply to a story in words is an ordinary direct message to its owner,
 * which says what it answers: the string of `@tokuly/i18n` it is written with.
 */
export function storyReply(story: Pick<notes.Story, "title">, text: string) {
  return story.title
    ? ({ key: "stories:viewer.replyToTitled", values: { title: story.title, text } } as const)
    : ({ key: "stories:viewer.replyTo", values: { text } } as const);
}
