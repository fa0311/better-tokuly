import { chatTimes } from "@tokuly/core/chat";
import { useTranslation } from "#/lib/use-translation";

export { playTime, type Token, tokenize, tokenizeMessage } from "@tokuly/core/chat";

/** Chat's times (`@tokuly/core/chat`) in the web app's language. */
export const useChatTimes = () => chatTimes(useTranslation("chat").i18n);
