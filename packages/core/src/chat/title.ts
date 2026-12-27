import type { chat, common } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { isSecret } from "./model";
import { accountOf } from "./person";

/**
 * What a group is called: its name or, where it has none, the others in it. `nameOf` is how the
 * reader's app calls somebody. Apart from the sentences of `chatSentences`: pages that only name a
 * conversation (the map) load this without them.
 */
export function groupTitle(
  i18n: I18n,
  conversation: chat.Conversation,
  myId: string,
  nameOf: (user: common.UserSummary) => string,
): string {
  if (conversation.name) return conversation.name;
  const t = (key: string, options?: Record<string, unknown>) =>
    i18n.t(key, { ns: "chat", ...options });
  // The conversation brings its first few members, and how many there are.
  const names = conversation.members.flatMap((member) => {
    const user = accountOf(member);
    return user && user.id !== myId ? [nameOf(user)] : [];
  });
  if (names.length === 0) return t(isSecret(conversation) ? "secret.group.title" : "group.unnamed");
  const all = names.join(t("people.separator"));
  const more = conversation.memberCount - 1 - names.length;
  return more > 0 ? t("people.andMore", { names: all, count: more }) : all;
}
