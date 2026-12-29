import { chatSentences } from "@tokuly/core/chat";
import { useTranslation } from "#/lib/use-translation";

/** Sentences built from messages (`@tokuly/core/chat`) in the web app's language. */
export const useChatSentences = () => chatSentences(useTranslation("chat").i18n);
