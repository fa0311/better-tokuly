import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { errorReason } from "@tokuly/api";
import { normalizeAddress } from "@tokuly/core/federation";
import { Card } from "#/components/ui/card";
import { NotRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { federationClient, federationQueries } from "./data";
import { RemoteAccountCard } from "./remote-account";

/** `/fediverse/$address`: an account on another server, to follow or block. */
export function RemoteProfileScreen({ address }: { address: string }) {
  const { t } = useTranslation("federation");
  const lookup = useQuery(federationQueries.account(federationClient, normalizeAddress(address)));
  const off = errorReason(lookup.error) === "FEDERATION_OFF";
  return (
    <Page title={t("account.title")} back={{ fallback: "/settings/federation" }}>
      {lookup.data?.account ? (
        <Card className="p-4">
          <RemoteAccountCard account={lookup.data.account} />
        </Card>
      ) : off ? (
        <EmptyState
          emoji="🌐"
          title={t("account.offHint")}
          action={
            <Link to="/settings/federation" className="font-bold text-brand hover:underline">
              {t("title")}
            </Link>
          }
        />
      ) : (
        <NotRead query={lookup} namespace="federation" loading={<Skeleton className="h-40" />} />
      )}
    </Page>
  );
}
