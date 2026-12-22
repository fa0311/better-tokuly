import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";
import { type ConfirmOptions, confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { type Account, currentAccount } from "./account";
import { asAccount } from "./as-account";

export interface WriteOptions<Asked, Answer> {
  /** Changes of one scope go out one after another, so two taps never write over each other. */
  scope: string;
  /** The namespace that holds the area's refusals. */
  namespace: string;
  send(account: Account, asked: Asked): Promise<Answer>;
  /** Only called for the account still here. */
  done(answer: Exclude<Answer, undefined>, asked: Asked): void;
  /** A tap while one is on its way does nothing: for what must not happen twice. */
  once?: boolean;
  /** What a refusal does; a toast unless given (one is drawn under an open sheet). */
  failed?(error: unknown, asked: Asked): void;
  /** The answer is not kept once the screen has let go of it. */
  forget?: boolean;
}

/**
 * One kind of change, as the account that tapped. It is sent now or refused: offline it fails and
 * says so, since a dismissal or a ban lifted that waits for the network would be sent whenever it
 * is back.
 */
export function useWrite<Asked, Answer>({
  scope,
  namespace,
  send,
  done,
  once = false,
  failed = (error) => {
    toast.error(errorMessage(error, { namespace }));
  },
  forget,
}: WriteOptions<Asked, Answer>) {
  // Not `isPending`: that is only known after the next redraw, and a second tap can come before it.
  const sending = useRef(false);
  // One question at a time: two taps before its sheet is up would ask, and then send, twice.
  const asking = useRef(false);
  const { mutate, isPending, variables, error, reset } = useMutation({
    scope: { id: scope },
    networkMode: "always",
    gcTime: forget ? 0 : undefined,
    mutationFn: ({ asked, owner }: { asked: Asked; owner: Account | null }) =>
      asAccount((account) => send(account, asked), owner),
    onSuccess: (answer, { asked }) => {
      if (answer !== undefined) done(answer as Exclude<Answer, undefined>, asked);
    },
    onError: (refused, { asked }) => failed(refused, asked),
    onSettled: () => {
      sending.current = false;
    },
  });
  const write = (asked: Asked, owner = currentAccount()) => {
    if (once && sending.current) return;
    sending.current = true;
    mutate({ asked, owner });
  };
  return {
    write: (asked: Asked) => write(asked),
    /** Writes once the person said yes, as the account that was asked, whoever answers. */
    ask: (question: Omit<ConfirmOptions, "onConfirm" | "onCancel">, asked: Asked) => {
      if (asking.current || (once && sending.current)) return;
      asking.current = true;
      const owner = currentAccount();
      void confirm(question).then((yes) => {
        asking.current = false;
        if (yes) write(asked, owner);
      });
    },
    isPending,
    /** What is being written now. */
    asked: isPending ? variables.asked : undefined,
    error,
    /** Forgets the last failure (a form opened again). */
    reset,
  };
}
