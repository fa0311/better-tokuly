import { useMutation, useQuery } from "@tanstack/react-query";
import { deviceAccountsQuery } from "@tokuly/core/session";
import { useState } from "react";
import { UserRow } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { FormError } from "#/components/ui/form";
import { authClient } from "#/lib/api";
import { useErrorWords } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { enterAccount } from "./enter-account";
import { SwitchCodeForm } from "./switch-code-form";

/**
 * On the sign-in screen: the accounts still signed in on this browser after
 * one of them signed out. One tap continues as one of them, at `to` (a path of this app).
 * They stand at the end of the page: they are known only after it is shown.
 */
export function DeviceAccountsOnLogin({ to }: { to?: string }) {
  const { t } = useTranslation("accounts");
  const errorWords = useErrorWords();
  // Unread is quiet: it is a shortcut under the sign-in form, which works without it.
  const onDevice = useQuery({ ...deviceAccountsQuery(authClient), retry: false });
  const [asking, setAsking] = useState<string | null>(null);
  const switchTo = useMutation({
    mutationFn: (sessionId: string) => authClient().switchAccount({ sessionId }),
    onSuccess: (response, sessionId) => {
      if (response.mfaRequired) setAsking(sessionId);
      else return enterAccount(to);
    },
  });
  const accounts = onDevice.data?.accounts ?? [];
  if (accounts.length === 0) return null;

  return (
    <section className="mt-6" aria-label={t("onDevice")}>
      <Heading level={4} className="px-1">
        {t("onDevice")}
      </Heading>
      <ul className="mt-2 flex flex-col gap-2">
        {accounts.map((account) => (
          <li key={account.sessionId}>
            <UserRow
              user={account.user}
              size="sm"
              onClick={() => switchTo.mutate(account.sessionId)}
              disabled={switchTo.isPending}
              className="pressable sticker-sm bg-surface p-3"
            />
            {asking === account.sessionId && (
              <SwitchCodeForm
                inline
                onCode={async (totpCode) => {
                  await authClient().switchAccount({ sessionId: account.sessionId, totpCode });
                  await enterAccount(to);
                }}
              />
            )}
          </li>
        ))}
      </ul>
      <div className="mt-2">
        <FormError
          error={switchTo.error && errorWords.message(switchTo.error, { namespace: "accounts" })}
        />
      </div>
    </section>
  );
}
