import { chatSentences } from "@tokuly/core/chat";
import i18n from "#/lib/i18n";

/** Sentences built from messages (`@tokuly/core/chat`) in the web app's language. */
export const {
  closedText,
  nameOf,
  groupTitle,
  disappearingTimeText,
  slowModeText,
  systemText,
  callText,
  attachmentsText,
  miniAppLink,
  contentText,
  previewText,
  replyText,
  reportedText,
} = chatSentences(i18n);
