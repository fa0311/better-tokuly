import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { errorReason } from "@tokuly/api";
import { deviceAccountsQuery } from "@tokuly/core/session";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { useEffect } from "react";
import { Button } from "#/components/ui/button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Spinner } from "#/components/ui/spinner";
import { accountClient, authClient } from "#/lib/api";
import { useErrorWords } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useSwitchAccount } from "../accounts/use-switch-account";
import { keys } from "../data";
import { SettingsPage } from "../shell/settings-page";
import { PROVIDERS, type Provider } from "./connections-section";

/**
 * `/settings/connections/callback/:provider`: where a provider (Spotify)
 * sends the person back with `code` and `state`, or with `error` when they
 * declined. Finishes the connection and returns to the list. Another account may be in use by
 * now: the server refuses that one, and keeps the request for the account that began it.
 */
export function ConnectionCallbackScreen({
  provider,
  code,
  state,
  error,
}: {
  provider: string;
  code: string | undefined;
  state: string | undefined;
  error: string | undefined;
}) {
  const { t } = useTranslation("settings");
  const errorWords = useErrorWords();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const known = (PROVIDERS as readonly string[]).includes(provider);
  const complete = known && Boolean(code) && Boolean(state) && !error;

  const signedIn = useMe()?.user !== undefined;

  // A query, so the one-time code is spent exactly once however often this renders.
  const finish = useQuery({
    queryKey: ["identity", "connection-finish", provider, state],
    queryFn: () =>
      accountClient().finishConnection({ provider, code: code ?? "", state: state ?? "" }),
    enabled: complete && signedIn,
    retry: false,
    staleTime: Number.POSITIVE_INFINITY,
  });

  const connected = finish.data?.connection;
  useEffect(() => {
    if (!connected) return;
    const t = i18n.getFixedT(null, "settings");
    say(SETTINGS_ANSWERS, "connections.connectedToast", {
      provider: t(`connections.providers.${provider as Provider}.name`),
    });
    void queryClient.invalidateQueries({ queryKey: keys.connections });
    void navigate({ to: "/settings/connections", replace: true });
  }, [connected, provider, navigate, queryClient]);

  const back = (
    <Link
      to="/settings/connections"
      className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
    >
      {t("connections.callback.back")}
    </Link>
  );

  return (
    <SettingsPage title={t("sections.connections.title")} back="/settings/connections">
      {!known ? (
        <EmptyState emoji="🤔" title={t("connections.callback.unknown")} action={back} />
      ) : !complete ? (
        <EmptyState
          emoji="🙅"
          title={t("connections.callback.cancelled")}
          body={t("connections.callback.cancelledBody")}
          action={back}
        />
      ) : state && errorReason(finish.error) === "CONNECTION_OF_ANOTHER_ACCOUNT" ? (
        <OthersConnection state={state} />
      ) : finish.isLoadingError ? (
        <EmptyState
          emoji="😢"
          title={t("connections.callback.failed")}
          body={errorWords.message(finish.error, { namespace: "settings" })}
          action={back}
        />
      ) : (
        <div className="flex flex-col items-center gap-3 py-14 text-center">
          <Spinner className="size-8 text-brand" />
          <p className="font-bold text-ink-soft">{t("connections.callback.working")}</p>
        </div>
      )}
    </SettingsPage>
  );
}

/**
 * The connection was begun with another account. It is named when it is signed in on this browser,
 * and switching to it comes back here; otherwise signing in to it does.
 */
function OthersConnection({ state }: { state: string }) {
  const { t } = useTranslation("settings");
  // Without a `#` the provider may have added: with one, going to the same address loads nothing.
  const here = useLocation({ select: ({ pathname, searchStr }) => pathname + searchStr });
  const { switchTo, isSwitching, question } = useSwitchAccount(here);
  const accounts = useQuery(deviceAccountsQuery(authClient, state));
  // Not known is not "not signed in here".
  if (notRead(accounts))
    return <NotRead query={accounts} loading={<Skeleton className="h-72" />} />;
  const account = accounts.data.accounts.find(({ beganConnection }) => beganConnection);
  const handle = account?.user?.handle ?? "";
  return (
    <>
      <EmptyState
        emoji="👥"
        title={t("connections.callback.others")}
        body={
          account
            ? t("connections.callback.othersBody", { handle })
            : t("connections.callback.othersAwayBody")
        }
        action={
          account ? (
            <Button loading={isSwitching(account)} onClick={() => switchTo(account)}>
              {t("connections.callback.othersSwitch", { handle })}
            </Button>
          ) : (
            <Link
              to="/login"
              search={{ add: true, redirect: here }}
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              {t("connections.callback.othersSignIn")}
            </Link>
          )
        }
      />
      {question}
    </>
  );
}
