import { ask } from "@tokuly/api";
import type { AudienceOffer } from "./index";

/** An answer: its narrowest still reaches whoever asked. */
export const ANSWER_FOR = {
  public: ask.AnswerAudience.PUBLIC,
  friends: ask.AnswerAudience.FRIENDS,
  asker: ask.AnswerAudience.PRIVATE,
} satisfies AudienceOffer<ask.AnswerAudience>;
