import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { identity } from "@tokuly/api";
import { accountKeys, canAddAccount, deviceAccountsQuery } from "@tokuly/core/session";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { Check, LogOut, Plus, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRow, useHeldAccount, useNewest } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { authClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { Group, SettingsPage, StateChip } from "../shell/settings-page";
import { useSwitchAccount } from "./use-switch-account";

/**
 * The accounts on this browser (a main one, a 裏垢, a creator account) and
 * switching between them. Each keeps its own sign-in: removing one here signs
 * only that one out of this browser, and none of them can see the others.
 */
export function AccountsSection() {
  const newest = useNewest();
  const { t } = useTranslation("accounts");
  const queryClient = useQueryClient();
  const read = useQuery(deviceAccountsQuery(authClient));
  const { data } = read;
  const [removing, setRemoving] = useState<identity.DeviceAccount | null>(null);
  const removed = useHeldAccount(removing?.user);

  const { switchTo, isSwitching, question } = useSwitchAccount();
  const remove = useMutation({
    mutationFn: (sessionId: string) => authClient().removeDeviceAccount({ sessionId }),
    onSuccess: () => {
      setRemoving(null);
      say(SETTINGS_ANSWERS, "accounts:removed");
      return queryClient.invalidateQueries({ queryKey: accountKeys.deviceAccounts });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "accounts" })),
  });

  const accounts = data?.accounts ?? [];
  const full = !canAddAccount(data);

  return (
    <SettingsPage title={t("title")}>
      <Group title={t("listTitle")} lead={t("lead")} flush>
        {notRead(read) ? (
          <NotRead
            compact
            query={read}
            loading={
              <Held>
                <Skeleton className="h-20" />
              </Held>
            }
          />
        ) : (
          <ul className="flex flex-col" aria-label={t("listTitle")}>
            {accounts.map((account) => (
              <li
                key={account.sessionId}
                className="flex items-center gap-3 rounded-2xl px-3 py-3"
                data-testid="device-account"
              >
                <UserRow user={account.user} link={false} className="flex-1" />
                {account.active ? (
                  <StateChip tone="good" icon={<Check />}>
                    {t("active")}
                  </StateChip>
                ) : (
                  <>
                    {account.mfaRequired && (
                      <ShieldCheck className="size-4 text-ink-soft" aria-label={t("needsCode")} />
                    )}
                    <Button
                      size="sm"
                      loading={isSwitching(account)}
                      onClick={() => switchTo(account)}
                    >
                      {t("switch")}
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={t("remove", {
                        handle: newest({ user: account.user }).user?.handle ?? "",
                      })}
                      onClick={() => setRemoving(account)}
                    >
                      <LogOut className="size-4" />
                    </Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </Group>

      {full ? (
        <p className="mt-5 px-1 text-sm font-bold text-ink-soft">
          {t("full", { count: data?.limit ?? 0 })}
        </p>
      ) : (
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to="/login"
            search={{ add: true }}
            className="pressable sticker inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 font-bold text-on-brand"
          >
            <Plus className="size-4" />
            {t("add")}
          </Link>
          <Link
            to="/signup"
            search={{ add: true }}
            className="pressable sticker inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 font-bold"
          >
            {t("create")}
          </Link>
        </div>
      )}
      <p className="mt-4 px-1 text-sm leading-relaxed text-ink-soft">{t("privacyNote")}</p>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={t("remove", { handle: removed?.handle ?? "" })}
        description={t("removeConfirm", { handle: removed?.handle ?? "" })}
        confirmLabel={t("removeAction")}
        danger
        loading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing.sessionId)}
      />

      {question}
    </SettingsPage>
  );
}
