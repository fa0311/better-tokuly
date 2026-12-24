import type { AccountLifecycle } from "#/seams/lifecycle";
import { hangUpAs } from "./calls/session";
import { clearDrafts } from "./drafts";
import { useJump } from "./jump";
import { useLive } from "./live";
import { onceViews } from "./once-views";
import { clearOutbox } from "./outbox";
import { removeSecretTalks, SECRET_KEYS } from "./secret/storage";
import { forgetSecretTalks } from "./secret/talk";

/**
 * What the account had on its way (a message that failed waits with
 * "retry"), what it typed and did not send, who was typing to it and how far its conversations were read
 * (and a message it asked to see) are not the next one's. Its call ends with it, and the server hears that
 * it left, with its own API. Its secret talks' keys, and what they read, are on the phone only while
 * the account is the one in use: they go also when it is set aside for another one.
 */
export default {
  beforeLeave: async (account) => {
    await Promise.all([hangUpAs(account), forgetSecretTalks()]);
  },
  forget() {
    clearOutbox();
    onceViews.clear();
    clearDrafts();
    useLive.getState().reset();
    useJump.getState().done();
    // An event may have opened them again while the account was leaving.
    void forgetSecretTalks().catch((error) => console.error("secret talks: not removed", error));
  },
  keepOnly: (sessionId) => (sessionId ? removeSecretTalks(sessionId) : forgetSecretTalks()),
  secureKeys: [SECRET_KEYS],
} satisfies AccountLifecycle;
