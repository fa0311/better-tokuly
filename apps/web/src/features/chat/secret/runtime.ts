/**
 * The account's secret talks bound to this browser: the server's clients, an IndexedDB store and a
 * lock shared by the account's tabs. Loaded lazily (see `talk.ts`): it brings the cryptography.
 */
import { chat } from "@tokuly/api";
import { IdbStore } from "@tokuly/secret-talk/idb";
import { SecretTalks } from "@tokuly/secret-talk/talks";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { messageClient } from "../api";
import { useSecret } from "./talk";

export function openTalks(userId: string): SecretTalks {
  return new SecretTalks({
    userId,
    talks: () => api().service(chat.SecretTalkService),
    messages: messageClient,
    openStore: () => new IdbStore(userId),
    // Alone across this account's tabs, where the browser can.
    lock: (work) =>
      typeof navigator !== "undefined" && navigator.locks
        ? navigator.locks.request(`tokuly-secret-${userId}`, work)
        : work(),
    change: (update) => useSecret.setState(update),
    notReady: () => i18n.t("chat:secret.notReady"),
  });
}
