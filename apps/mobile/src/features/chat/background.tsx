import { useDraftsKept } from "#/features/session/drafts";
import { CallHost } from "./calls/call-host";
import { useOutboxResend } from "./outbox";
import { useChatSync } from "./sync";

/**
 * Runs while someone is signed in, on every screen: chat stays live, what could not be sent goes
 * out when the network is back, what was typed and not sent waits in its conversation, and calls
 * ring and go on.
 */
export default function ChatBackground() {
  useChatSync();
  useOutboxResend();
  useDraftsKept();
  return <CallHost />;
}
