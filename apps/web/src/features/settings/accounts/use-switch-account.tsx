import { useMutation } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { useHeldAccount, useNameOf } from "#/components/identity";
import { Dialog } from "#/components/ui/dialog";
import { authClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { enterAccount } from "./enter-account";
import { SwitchCodeForm } from "./switch-code-form";

/**
 * Switching to another account of this browser, with the code of its two-step verification when
 * it wants one (`question`, which the screen draws). The page then starts over at `to`.
 */
export function useSwitchAccount(to?: string): {
  switchTo(account: identity.DeviceAccount): void;
  isSwitching(account: identity.DeviceAccount): boolean;
  question: ReactNode;
} {
  const nameOf = useNameOf();
  const { t } = useTranslation("accounts");
  const [asking, setAsking] = useState<identity.DeviceAccount | null>(null);
  const asked = useHeldAccount(asking?.user);
  const enter = async (account: identity.DeviceAccount, totpCode: string) => {
    const response = await authClient().switchAccount({ sessionId: account.sessionId, totpCode });
    if (response.mfaRequired) {
      setAsking(account);
      return;
    }
    say(SETTINGS_ANSWERS, "accounts:switched", { name: nameOf({ user: response.me?.user }) });
    await enterAccount(to);
  };
  const change = useMutation({
    mutationFn: (account: identity.DeviceAccount) => enter(account, ""),
    onError: (error) => toast.error(errorMessage(error, { namespace: "accounts" })),
  });
  return {
    switchTo: (account) => change.mutate(account),
    isSwitching: (account) => change.isPending && change.variables.sessionId === account.sessionId,
    question: (
      <Dialog
        open={asking !== null}
        onOpenChange={(open) => !open && setAsking(null)}
        title={t("codeTitle", { handle: asked?.handle ?? "" })}
        description={t("codeLead")}
      >
        {asking && <SwitchCodeForm onCode={(code) => enter(asking, code)} />}
      </Dialog>
    ),
  };
}
