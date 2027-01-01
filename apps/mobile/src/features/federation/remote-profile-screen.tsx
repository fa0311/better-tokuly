import { useQuery } from "@tanstack/react-query";
import { errorReason, federation } from "@tokuly/api";
import { federationQueries, normalizeAddress } from "@tokuly/core/federation";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { EmptyState, NotRead, Page, Section } from "#/components/page";
import { api } from "#/lib/api";
import { RemoteAccountView } from "./remote-account";

/** `/fediverse/<address>`: an account on another server, to follow or block. */
export function RemoteProfileScreen() {
  const { t } = useTranslation("federation");
  const { address = "" } = useLocalSearchParams<{ address: string }>();
  const lookup = useQuery(
    federationQueries.account(
      () => api().service(federation.FederationService),
      normalizeAddress(decodeURIComponent(address)),
    ),
  );
  const account = lookup.data?.account;
  const off = errorReason(lookup.error) === "FEDERATION_OFF";
  if (!off && !account) return <NotRead query={lookup} namespace="federation" />;
  return (
    <Page testID="remote-profile-screen" refresh={() => lookup.refetch()}>
      {account ? (
        <Section>
          <RemoteAccountView account={account} />
        </Section>
      ) : (
        <EmptyState
          emoji="🌐"
          title={t("account.offHint")}
          action={
            <Button center variant="secondary" onPress={() => router.push("/settings/federation")}>
              {t("title")}
            </Button>
          }
        />
      )}
    </Page>
  );
}
