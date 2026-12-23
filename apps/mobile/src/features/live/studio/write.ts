import type { Account } from "#/features/session/account";
import { useWrite as useAnyWrite, type WriteOptions } from "#/features/session/use-write";

/** `useWrite` of the live studio: its refusals are worded in `live`. */
export function useWrite<Asked, Answer>(
  scope: string,
  send: (account: Account, asked: Asked) => Promise<Answer>,
  done: (answer: Exclude<Answer, undefined>, asked: Asked) => void,
  options?: Pick<WriteOptions<Asked, Answer>, "once" | "failed" | "forget">,
) {
  return useAnyWrite({ scope, namespace: "live", send, done, ...options });
}
