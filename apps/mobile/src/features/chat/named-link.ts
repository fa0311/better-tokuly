import { chatSentences } from "@tokuly/core/chat";
import { type NamedLink, namedLink } from "@tokuly/core/link-cards";
import { useTranslation } from "react-i18next";
import { useNameOf } from "#/components/identity";
import { ownLinkIn, useLinkCard } from "#/features/engagement/link-card";
import { useMiniApp } from "#/features/miniapps/api";
import { miniAppLinkOf } from "#/features/miniapps/card";
import i18n from "#/lib/i18n";

/**
 * The first link of a text to one of this server's own things, by its name: what every line made
 * of a message (`previewText`, `contentText`, `replyText`) shows in place of the address, as on
 * the web. A link that names nothing (a page of the app, a mini app taken down) stays an address,
 * as in the message itself. Never for a secret talk: asking what a link names would tell the
 * server what was said.
 */
export function useNamedLink(text: string | undefined): NamedLink | undefined {
  // Its words: the line is drawn again when the language changes.
  useTranslation("engagement");
  const nameOf = useNameOf();
  const url = text ? ownLinkIn(text) : undefined;
  const appId = url ? miniAppLinkOf(url)?.appId : undefined;
  const miniApp = useMiniApp(appId ?? "");
  const card = useLinkCard(appId ? undefined : url);
  if (!url) return undefined;
  if (!appId) return namedLink(i18n, url, card, nameOf);
  const { miniAppLink } = chatSentences(i18n);
  if (miniApp.data?.miniApp) return miniAppLink(url, miniApp.data.miniApp.name);
  return miniApp.isPending ? miniAppLink(url, "") : undefined;
}
