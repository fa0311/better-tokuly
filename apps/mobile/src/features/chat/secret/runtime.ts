/**
 * The account's secret talks bound to this phone: the server's clients and the encrypted store. Loaded
 * lazily (see `talk.ts`): it brings the cryptography.
 */
import "./crypto";
import { chat } from "@tokuly/api";
import { SqlStore } from "@tokuly/secret-talk/sql";
import { SecretTalks } from "@tokuly/secret-talk/talks";
import { AppState } from "react-native";
import type { Account } from "#/features/session/account";
import { addressOf, download, releaseFile } from "./shown-files";
import { storageOf } from "./storage";
import { useSecret } from "./talk";

let current: SecretTalks | undefined;

// The app may be ended while it is away, so no decrypted file waits there for a next look.
AppState.addEventListener("change", (state) => {
  if (state === "background") current?.dropHiddenFiles();
});

export function openTalks(account: Account): SecretTalks {
  const talks = new SecretTalks({
    userId: account.userId,
    talks: () => account.api.service(chat.SecretTalkService),
    messages: () => account.api.service(chat.MessageService),
    openStore: () => new SqlStore(storageOf(account)),
    change: (update) => useSecret.setState(update),
    files: { download, address: addressOf, release: releaseFile },
  });
  current = talks;
  return talks;
}
