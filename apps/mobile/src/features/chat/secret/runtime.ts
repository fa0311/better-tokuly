/**
 * The account's secret talks bound to this phone: the server's clients and the encrypted store. Loaded
 * lazily (see `talk.ts`): it brings the cryptography.
 */
import "./crypto";
import { chat } from "@tokuly/api";
import { SqlStore } from "@tokuly/secret-talk/sql";
import { SecretTalks } from "@tokuly/secret-talk/talks";
import type { Account } from "#/features/session/account";
import i18n from "#/lib/i18n";
import { storageOf } from "./storage";
import { useSecret } from "./talk";

export function openTalks(account: Account): SecretTalks {
  return new SecretTalks({
    userId: account.userId,
    talks: () => account.api.service(chat.SecretTalkService),
    messages: () => account.api.service(chat.MessageService),
    openStore: () => new SqlStore(storageOf(account)),
    change: (update) => useSecret.setState(update),
    notReady: () => i18n.t("chat:secret.notReady"),
  });
}
