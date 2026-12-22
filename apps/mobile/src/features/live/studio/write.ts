import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";
import { toast } from "#/components/toast";
import { type Account, currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";

const fail = (error: unknown) => {
  toast.error(errorMessage(error, { namespace: "live" }));
};

/**
 * One kind of change to a channel, as the account that tapped. It is sent now or refused: offline
 * it fails and says so, since a dismissal or a ban lifted that waits for the network would be sent
 * whenever it is back. `done` is only called for the account still here.
 *
 * Changes of one kind (`scope`) go out one after another, so two taps never write over each other;
 * with `once` a tap while one is on its way does nothing, for what must not happen twice.
 */
export function useWrite<Asked, Answer>(
  scope: string,
  send: (account: Account, asked: Asked) => Promise<Answer>,
  done: (answer: Exclude<Answer, undefined>, asked: Asked) => void,
  { once = false, failed = fail }: { once?: boolean; failed?: (error: unknown) => void } = {},
) {
  // Not `isPending`: that is only known after the next redraw, and a second tap can come before it.
  const sending = useRef(false);
  const { mutate, isPending, variables, error } = useMutation({
    scope: { id: scope },
    networkMode: "always",
    mutationFn: ({ asked, owner }: { asked: Asked; owner: Account | null }) =>
      asAccount((account) => send(account, asked), owner),
    onSuccess: (answer, { asked }) => {
      if (answer !== undefined) done(answer as Exclude<Answer, undefined>, asked);
    },
    onError: (refused) => failed(refused),
    onSettled: () => {
      sending.current = false;
    },
  });
  return {
    write: (asked: Asked) => {
      if (once && sending.current) return;
      sending.current = true;
      mutate({ asked, owner: currentAccount() });
    },
    isPending,
    /** What is being written now. */
    asked: isPending ? variables.asked : undefined,
    error,
  };
}
