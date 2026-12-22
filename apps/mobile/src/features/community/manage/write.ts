import type { Account } from "#/features/session/account";
import { useWrite, type WriteOptions } from "#/features/session/use-write";
import { NS } from "../data";

/** `useWrite` of the staff's pages: its refusals are worded in `community`. */
export function useStaffWrite<Asked, Answer>(
  scope: string,
  send: (account: Account, asked: Asked) => Promise<Answer>,
  done: (answer: Exclude<Answer, undefined>, asked: Asked) => void,
  options?: Pick<WriteOptions<Asked, Answer>, "once" | "failed" | "forget">,
) {
  return useWrite({ scope: `community-${scope}`, namespace: NS, send, done, ...options });
}
