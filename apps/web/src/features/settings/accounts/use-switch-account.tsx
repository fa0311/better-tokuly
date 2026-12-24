import { useMutation } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { type FormEvent, type ReactNode, useState } from "react";
import { toast } from "sonner";
import { nameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { TextField } from "#/components/ui/field";
import { authClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { enterAccount } from "./enter-account";

/**
 * Switching to another account of this browser, with the code of its two-step verification when
 * it wants one (`question`, which the screen draws). The page then starts over at `to`.
 */
export function useSwitchAccount(to?: string): {
  switchTo(account: identity.DeviceAccount): void;
  isSwitching(account: identity.DeviceAccount): boolean;
  question: ReactNode;
} {
  const { t } = useTranslation("accounts");
  const [asking, setAsking] = useState<identity.DeviceAccount | null>(null);
  const [code, setCode] = useState("");
  const change = useMutation({
    mutationFn: ({ account, totpCode }: { account: identity.DeviceAccount; totpCode: string }) =>
      authClient().switchAccount({ sessionId: account.sessionId, totpCode }),
    onSuccess: (response, { account }) => {
      if (response.mfaRequired) {
        setAsking(account);
        return;
      }
      toast.success(t("switched", { name: nameOf({ user: response.me?.user }) }));
      return enterAccount(to);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "accounts" })),
  });
  const confirmCode = (event: FormEvent) => {
    event.preventDefault();
    if (asking) change.mutate({ account: asking, totpCode: code });
  };
  return {
    switchTo: (account) => change.mutate({ account, totpCode: "" }),
    isSwitching: (account) =>
      change.isPending && change.variables.account.sessionId === account.sessionId,
    question: (
      <Dialog
        open={asking !== null}
        onOpenChange={(open) => {
          if (open) return;
          setAsking(null);
          setCode("");
        }}
        title={t("codeTitle", { handle: asking?.user?.handle ?? "" })}
        description={t("codeLead")}
      >
        <form method="post" onSubmit={confirmCode} className="flex flex-col gap-4">
          <TextField
            label={t("code")}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            required
          />
          <Button type="submit" block loading={change.isPending}>
            {t("codeSubmit")}
          </Button>
        </form>
      </Dialog>
    ),
  };
}
