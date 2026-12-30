import { forgetDraftsInMemory } from "#/lib/drafts";
import { forgetVisits } from "#/lib/visit";
import type { SignOutCleanup } from "#/seams/sign-out";
import { setBadge } from "#/stores/badges";
import { forgetAssist } from "./assist-agreement";
import { useLive } from "./live";
import { onceViews } from "./once-views";
import { clearOutbox } from "./outbox";
import { forgetSecretTalks } from "./secret/talk";

/**
 * Nothing of the account's chats greets the next person: messages on their
 * way, what the AI assistant was asked, who types, the secret talks'
 * keys and what they said, the message that was being answered on a page back.
 */
export default {
  forget() {
    clearOutbox();
    forgetDraftsInMemory();
    forgetVisits();
    onceViews.clear();
    forgetAssist();
    useLive.getState().reset();
    setBadge("chat", 0);
    void forgetSecretTalks().catch((error) => console.error("sign-out: secret talks", error));
  },
} satisfies SignOutCleanup;
