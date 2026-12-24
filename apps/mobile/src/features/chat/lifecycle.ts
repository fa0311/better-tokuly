import type { AccountLifecycle } from "#/seams/lifecycle";
import { hangUpAs } from "./calls/session";
import { clearDrafts } from "./drafts";
import { useJump } from "./jump";
import { useLive } from "./live";
import { onceViews } from "./once-views";
import { clearOutbox } from "./outbox";

/**
 * What the account had on its way (a message that failed waits with
 * "retry"), what it typed and did not send, who was typing to it and how far its conversations were read
 * (and a message it asked to see) are not the next one's. Its call ends with it, and the server hears that
 * it left, with its own API.
 */
export default {
  beforeLeave: hangUpAs,
  forget() {
    clearOutbox();
    onceViews.clear();
    clearDrafts();
    useLive.getState().reset();
    useJump.getState().done();
  },
} satisfies AccountLifecycle;
