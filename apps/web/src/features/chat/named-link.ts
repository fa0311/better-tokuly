import type { chat } from "@tokuly/api";
import { isSecret } from "@tokuly/core/chat";
import { type NamedLink, namedLink } from "@tokuly/core/link-cards";
import { firstOwnLink } from "@tokuly/core/links";
import { readMiniAppLink } from "@tokuly/core/miniapps";
import { useNameOf } from "#/components/identity";
import { linkCardOf, useLinkTarget } from "#/features/engagement/link-target";
import { useMiniApp } from "#/features/miniapps";
import i18n from "#/lib/i18n";
import { useTranslation } from "#/lib/use-translation";
import { miniAppLink } from "./preview";

/**
 * The first link of a text to one of this app's own things, by its name: what
 * every line made of a message (`previewText`, `contentText`, `replyText`)
 * shows in place of the address. A link that names nothing (a page of the
 * app, a mini app taken down) stays an address, as in the message itself. In
 * a secret talk every link does: asking what it names would tell the server
 * what was said.
 */
export function useNamedLink(
  text: string | undefined,
  conversation: chat.Conversation,
): NamedLink | undefined {
  // The words are in this namespace; the line is drawn again when they arrive.
  useTranslation("engagement");
  const nameOf = useNameOf();
  const origin = window.location.origin;
  const url = isSecret(conversation) ? undefined : firstOwnLink(text ?? "", origin);
  const appId = url ? readMiniAppLink(url, origin)?.appId : undefined;
  const miniApp = useMiniApp(appId ?? "");
  const target = useLinkTarget(appId ? undefined : url);
  if (!url) return undefined;
  if (!appId) return namedLink(i18n, url, linkCardOf(target), nameOf);
  if (miniApp.data?.miniApp) return miniAppLink(url, miniApp.data.miniApp.name);
  return miniApp.isPending ? miniAppLink(url, "") : undefined;
}
