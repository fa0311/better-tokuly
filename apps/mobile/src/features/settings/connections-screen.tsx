import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { errorReason, identity, toDate } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import { formatDate } from "@tokuly/core/format";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Music } from "lucide-react-native";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card, Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { EmptyState, NotRead, notRead, Page, Skeleton, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useDeviceAccounts } from "#/features/session/device-accounts";
import { useSwitchAccount } from "#/features/session/use-switch-account";
import { api } from "#/lib/api";
import { useOnAppActive } from "#/lib/app-state";
import { WEB_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT } from "#/lib/theme";

/** Services Tokuly can connect to; names and blurbs are `connections.providers.<id>`. */
const PROVIDERS = ["spotify"] as const;
type Provider = (typeof PROVIDERS)[number];

const connectionsKey = ["identity", "connections"] as const;

/**
 * Where a provider sends the person back to: the web's page, the only address it is registered
 * with. On a phone whose app is proven for this server the page opens in the app
 * (`ConnectionCallbackScreen`); elsewhere the web page itself finishes the connection.
 */
const callbackUrl = (provider: Provider) => `${WEB_URL}/settings/connections/callback/${provider}`;

/** `/settings/connections`: third-party services linked to the account (Spotify for "now playing"). */
export function ConnectionsScreen() {
  const { t } = useTranslation("settings");
  const connections = useQuery({
    queryKey: connectionsKey,
    queryFn: () => api().service(identity.AccountService).listConnections({}),
  });
  // The provider's page is outside the app: whoever comes back may have finished on the web.
  useOnAppActive(() => void connections.refetch());
  return (
    <Page testID="connections">
      <Text className="px-1 text-sm leading-relaxed text-ink-soft">{t("connections.lead")}</Text>
      {notRead(connections) ? (
        <NotRead
          query={connections}
          loading={<Skeleton className="h-36 w-full" />}
          testID="connections-failed"
          namespace="settings"
        />
      ) : (
        PROVIDERS.map((provider) => (
          <ProviderCard
            key={provider}
            provider={provider}
            connection={connections.data?.connections.find((each) => each.provider === provider)}
            available={connections.data?.availableProviders.includes(provider) ?? false}
          />
        ))
      )}
    </Page>
  );
}

function ProviderCard({
  provider,
  connection,
  available,
}: {
  provider: Provider;
  connection: identity.Connection | undefined;
  /** The server has credentials for this provider. */
  available: boolean;
}) {
  const { t, i18n } = useTranslation("settings");
  const queryClient = useQueryClient();
  const name = t(`connections.providers.${provider}.name`);
  const refused = (error: unknown) => toast.error(errorMessage(error, { namespace: "settings" }));

  const connect = useMutation({
    mutationFn: () =>
      asAccount((account) =>
        account.api
          .service(identity.AccountService)
          .beginConnection({ provider, redirectUri: callbackUrl(provider) }),
      ),
    onSuccess: async (begun) => {
      if (begun) await WebBrowser.openBrowserAsync(begun.authorizationUrl);
    },
    onError: refused,
  });
  const disconnect = () =>
    void confirm({
      title: t("connections.disconnectTitle", { provider: name }),
      description: t("connections.disconnectBody"),
      confirmLabel: t("connections.disconnect"),
      danger: true,
      send: async () => {
        try {
          const done = await asAccount((account) =>
            account.api.service(identity.AccountService).deleteConnection({ provider }),
          );
          if (!done) return;
          say(SETTINGS_ANSWERS, "connections.disconnected", { provider: name });
          await queryClient.invalidateQueries({ queryKey: connectionsKey });
        } catch (error) {
          refused(error);
          return REFUSED;
        }
      },
    });

  return (
    <Card testID={`connection-${provider}`} className="gap-3 p-4">
      <View className="flex-row items-center gap-3">
        <View className="size-12 items-center justify-center rounded-2xl border-2 border-ink bg-mint">
          <Music size={24} color={INK_ON_BRIGHT} />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-lg font-black text-ink">{name}</Text>
          {connection && (
            <Text className="text-sm font-bold text-ink-soft">
              {t("connections.connectedAs", {
                account: connection.accountName,
                date: formatDate(i18n.language, toDate(connection.connectedAt), "date"),
              })}
            </Text>
          )}
        </View>
        {connection ? (
          <Chip>{t("connections.connected")}</Chip>
        ) : (
          !available && <Chip>{t("connections.unavailable")}</Chip>
        )}
      </View>
      <Text className="text-sm leading-relaxed text-ink-soft">
        {t(`connections.providers.${provider}.${connection ? "connectedHint" : "blurb"}`)}
      </Text>
      {connection ? (
        <View className="flex-row flex-wrap gap-2">
          <Button
            testID={`connection-${provider}-disconnect`}
            size="sm"
            variant="secondary"
            onPress={disconnect}
          >
            {t("connections.disconnect")}
          </Button>
          <Button size="sm" variant="ghost" onPress={() => router.push("/settings/privacy")}>
            {t("connections.toPrivacy")}
          </Button>
        </View>
      ) : available ? (
        <Button
          testID={`connection-${provider}-connect`}
          size="sm"
          loading={connect.isPending}
          onPress={() => connect.mutate()}
        >
          {t("connections.connect", { provider: name })}
        </Button>
      ) : (
        <Text className="rounded-2xl bg-surface-2 px-4 py-3 text-sm leading-relaxed text-ink-soft">
          {t("connections.unavailableBody", { provider: name })}
        </Text>
      )}
    </Card>
  );
}

/**
 * `/settings/connections/callback/:provider`: a provider's way back into the app, with `code` and
 * `state`, or without them when the person declined. The server finishes only a connection this
 * account began (`state`), so a link made by someone else connects nothing. Begun with another
 * account, it waits for that one.
 */
export function ConnectionCallbackScreen({
  provider,
  code,
  state,
  error,
}: {
  provider: string;
  code: string;
  state: string;
  error: string;
}) {
  const { t } = useTranslation("settings");
  const queryClient = useQueryClient();
  const known = PROVIDERS.find((each) => each === provider);
  const complete = Boolean(known && code && state && !error);
  // A query, so the one-time code is spent exactly once however often this renders.
  const finish = useQuery({
    queryKey: ["identity", "connection-finish", provider, state],
    queryFn: async () =>
      (await asAccount((account) =>
        account.api.service(identity.AccountService).finishConnection({ provider, code, state }),
      )) ?? null,
    enabled: complete,
    retry: false,
    staleTime: Number.POSITIVE_INFINITY,
  });
  // On iOS the provider's page stays presented over the app it led back to. Android's custom tab
  // is a task of its own and has nothing to dismiss (`undefined`).
  useEffect(() => {
    void Promise.resolve(WebBrowser.dismissBrowser()).catch(() => {});
  }, []);
  const connected = Boolean(finish.data?.connection);
  useEffect(() => {
    if (!connected || !known) return;
    say(SETTINGS_ANSWERS, "connections.connectedToast", {
      provider: t(`connections.providers.${known}.name`),
    });
    void queryClient.invalidateQueries({ queryKey: connectionsKey });
    router.replace("/settings/connections");
  }, [connected, known, queryClient, t]);

  const back = (
    <Button testID="connection-back" onPress={() => router.replace("/settings/connections")}>
      {t("connections.callback.back")}
    </Button>
  );
  return (
    <Page testID="connection-callback">
      {!known ? (
        <EmptyState emoji="🤔" title={t("connections.callback.unknown")} action={back} />
      ) : !complete ? (
        <EmptyState
          emoji="🙅"
          title={t("connections.callback.cancelled")}
          body={t("connections.callback.cancelledBody")}
          action={back}
        />
      ) : errorReason(finish.error) === "CONNECTION_OF_ANOTHER_ACCOUNT" ? (
        <OthersConnection
          state={state}
          here={`/settings/connection-callback?${new URLSearchParams({ provider, code, state })}`}
        />
      ) : finish.isError ? (
        <EmptyState
          emoji="😢"
          title={t("connections.callback.failed")}
          body={errorMessage(finish.error, { namespace: "settings" })}
          action={back}
        />
      ) : (
        <View className="items-center gap-3 py-14">
          <Spinner />
          <Text className="font-bold text-ink-soft">{t("connections.callback.working")}</Text>
        </View>
      )}
    </Page>
  );
}

/**
 * The connection was begun with another account. It is named when it is signed in on this device,
 * and switching to it comes back `here`; otherwise signing in to it does.
 */
function OthersConnection({ state, here }: { state: string; here: string }) {
  const { t } = useTranslation("settings");
  const { switchTo, isSwitching, question } = useSwitchAccount(here);
  const accounts = useDeviceAccounts(state);
  // Not known is not "not signed in here".
  if (notRead(accounts))
    return (
      <NotRead
        testID="connection-accounts-failed"
        namespace="settings"
        query={accounts}
        loading={<Skeleton className="h-72 w-full" />}
      />
    );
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
            <Button
              testID="connection-switch"
              loading={isSwitching(account)}
              onPress={() => switchTo(account)}
            >
              {t("connections.callback.othersSwitch", { handle })}
            </Button>
          ) : (
            <Button
              testID="connection-sign-in"
              onPress={() => router.push({ pathname: "/add-account", params: { next: here } })}
            >
              {t("connections.callback.othersSignIn")}
            </Button>
          )
        }
      />
      {question}
    </>
  );
}
