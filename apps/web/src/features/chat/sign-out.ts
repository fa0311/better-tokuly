import type { SignOutCleanup } from "#/seams/sign-out";
import { setBadge } from "#/stores/badges";
import { forgetAssist } from "./assist-agreement";
import { hangUp } from "./calls/session";
import { useLive } from "./live";
import { onceViews } from "./once-views";
import { clearOutbox } from "./outbox";
import { forgetSecretTalks } from "./secret/talk";

/**
 * Nothing of the account's chats greets the next person: messages on their
 * way, what the AI assistant was asked, a call, who types, the secret talks'
 * keys and what they said.
 */
export default {
  forget() {
    void hangUp();
    clearOutbox();
    onceViews.clear();
    forgetAssist();
    useLive.getState().reset();
    setBadge("chat", 0);
    void forgetSecretTalks().catch((error) => console.error("sign-out: secret talks", error));
  },
} satisfies SignOutCleanup;
