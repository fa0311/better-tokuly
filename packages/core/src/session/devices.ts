import type { Client } from "@connectrpc/connect";
import { errorReason, type identity } from "@tokuly/api";

/**
 * Signs devices of the account out, each tried whatever happens to another. One that left meanwhile is signed
 * out all the same; the first other refusal is thrown once all are answered.
 */
export async function signOutSessions(
  accounts: Pick<Client<typeof identity.AccountService>, "revokeSession">,
  sessions: readonly Pick<identity.Session, "id">[],
): Promise<void> {
  const answers = await Promise.allSettled(
    sessions.map((session) => accounts.revokeSession({ sessionId: session.id })),
  );
  for (const answer of answers)
    if (answer.status === "rejected" && errorReason(answer.reason) !== "SESSION_NOT_FOUND")
      throw answer.reason;
}
