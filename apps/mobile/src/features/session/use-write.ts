import { useMutation } from "@tanstack/react-query";
import { refusedBy } from "@tokuly/core/actions";
import { useRef } from "react";
import { type ConfirmOptions, confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import type { Account } from "./account";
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
  /** What a refusal of `write` does; a toast unless given. */
  failed?(error: unknown, asked: Asked): void;
  /** The answer is not kept once the screen has let go of it. */
  forget?: boolean;
}

/**
 * One kind of change: a write like every other (sent now or refused, as the account that tapped:
 * `WriteClient`, README "Writes"), with what screens of many writes share: one after another, one
 * at a time, a question first, a refusal said in a toast.
 */
export function useWrite<Asked, Answer>({
  scope,
  namespace,
  send: request,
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
  const { mutateAsync, isPending, variables, error, reset } = useMutation({
    scope: { id: scope },
    gcTime: forget ? 0 : undefined,
    mutationFn: (asked: Asked) => asAccount((account) => request(account, asked)),
    onSuccess: (answer, asked) => {
      if (answer !== undefined) done(answer as Exclude<Answer, undefined>, asked);
    },
    onSettled: () => {
      sending.current = false;
    },
  });
  const send = (asked: Asked) => {
    sending.current = true;
    return mutateAsync(asked);
  };
  const write = (asked: Asked) => {
    if (once && sending.current) return;
    send(asked).catch((refused: unknown) => failed(refused, asked));
  };
  return {
    write,
    /**
     * The same write for a form, which sends one at a time by itself and says a refusal at its
     * fields: rejects with the refusal.
     */
    send,
    /** Writes once the person said yes, as the account that was asked: nothing once it has left. */
    ask: (question: Omit<ConfirmOptions, "send" | "onConfirm" | "onCancel">, asked: Asked) => {
      if (asking.current || (once && sending.current)) return;
      asking.current = true;
      void confirm({
        ...question,
        send: () => send(asked).catch(refusedBy((refused) => failed(refused, asked))),
      }).then(() => {
        asking.current = false;
      });
    },
    isPending,
    /** What is being written now. */
    asked: isPending ? variables : undefined,
    error,
    /** Forgets the last failure (a form opened again). */
    reset,
  };
}
