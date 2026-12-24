import type { AccountLifecycle } from "#/seams/lifecycle";
import { hangUpAs } from "./calls/session";
import { clearDrafts } from "./drafts";
import { useJump } from "./jump";
import { forgetListView } from "./list-view";
import { useLive } from "./live";
import { onceViews } from "./once-views";
import { clearOutbox } from "./outbox";
import { secretTalkEntries } from "./secret/storage";
import { closeSecretTalks, forgetSecretTalks } from "./secret/talk";

/**
 * What the account had on its way (a message that failed waits with
 * "retry"), what it typed and did not send, how it left its list, who was typing to it and how far its conversations were read
 * (and a message it asked to see) are not the next one's. Its call ends with it, and the server hears that
 * it left, with its own API. Its secret talks are closed; what the phone keeps
 * of them stays while it holds the session (`forgetSecretTalks`).
 */
export default {
  beforeLeave: async (account) => {
    await Promise.all([hangUpAs(account), closeSecretTalks()]);
  },
  forget() {
    clearOutbox();
    onceViews.clear();
    clearDrafts();
    forgetListView();
    useLive.getState().reset();
    useJump.getState().done();
    // An event may have opened them again while the account was leaving.
    void closeSecretTalks();
  },
  keepOnly: forgetSecretTalks,
  secureKeys: secretTalkEntries,
} satisfies AccountLifecycle;
