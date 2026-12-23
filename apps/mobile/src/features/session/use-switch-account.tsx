import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { accountKeys } from "@tokuly/core/session";
import { type ReactNode, useState } from "react";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { CodePrompt } from "./code-prompt";
import { switchAccount } from "./session";

/**
 * Switching to another account of this device, asking for its second factor when it needs one
 * (`question`, which the screen draws). The app then starts over, at `next` when given.
 */
export function useSwitchAccount(next?: string): {
  switchTo(account: identity.DeviceAccount): void;
  isSwitching(account: identity.DeviceAccount): boolean;
  question: ReactNode;
} {
  const queryClient = useQueryClient();
  const [asking, setAsking] = useState<identity.DeviceAccount | null>(null);
  const change = useMutation({
    mutationFn: ({ account, code }: { account: identity.DeviceAccount; code?: string }) =>
      switchAccount(account.sessionId, code, next),
    onSuccess: (result, { account }) => setAsking(result === "needsCode" ? account : null),
    onError: (error) => {
      if (!asking) toast.error(errorMessage(error, { namespace: "accounts" }));
      void queryClient.invalidateQueries({ queryKey: accountKeys.deviceAccounts });
    },
  });
  return {
    switchTo: (account) => (account.mfaRequired ? setAsking(account) : change.mutate({ account })),
    isSwitching: (account) =>
      change.isPending && change.variables.account.sessionId === account.sessionId,
    question: (
      <CodePrompt
        handle={asking?.user?.handle ?? null}
        busy={change.isPending}
        error={
          change.error && asking ? errorMessage(change.error, { namespace: "accounts" }) : null
        }
        onCancel={() => {
          setAsking(null);
          change.reset();
        }}
        onSubmit={(code) => asking && change.mutate({ account: asking, code })}
      />
    ),
  };
}
