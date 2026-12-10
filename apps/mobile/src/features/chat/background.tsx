import { CallHost } from "./calls/call-host";
import { useOutboxResend } from "./outbox";
import { useChatSync } from "./sync";

/**
 * Runs while someone is signed in, on every screen: chat stays live, what could not be sent goes
 * out when the network is back, and calls ring and go on.
 */
export default function ChatBackground() {
  useChatSync();
  useOutboxResend();
  return <CallHost />;
}
