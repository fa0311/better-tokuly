import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { useState } from "react";
import { toast } from "sonner";
import { useHandleOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { EmojiText } from "#/features/emoji";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { authorizationClient, type dev, keys, nextCursorOf, PAGE_SIZE } from "./api";
import { HeldWebhooks } from "./held-webhooks";
import { SquareImage } from "./image-field";
import { Ago, When } from "./parts";
import { ScopeMeanings } from "./scope-picker";

/** `/developers/authorized`: the applications that have access to the caller's account. */
export function AuthorizedAppsScreen() {
  const handleOf = useHandleOf();
  const { t } = useTranslation("connectedApps");
  const queryClient = useQueryClient();
  const [revoking, setRevoking] = useState<dev.AuthorizedApp>();

  const apps = useInfiniteQuery({
    queryKey: keys.authorized,
    queryFn: ({ pageParam }) =>
      authorizationClient().listAuthorizedApps({ page: { cursor: pageParam, limit: PAGE_SIZE } }),
    initialPageParam: "",
    getNextPageParam: nextCursorOf,
  });

  const revoke = useMutation({
    mutationFn: (appId: string) => authorizationClient().revokeAuthorizedApp({ appId }),
    onSuccess: async () => {
      setRevoking(undefined);
      say(SETTINGS_ANSWERS, "connectedApps:revoked");
      await queryClient.invalidateQueries({ queryKey: keys.authorized });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "dev" })),
  });

  const rows = apps.data?.pages.flatMap((page) => page.apps) ?? [];
  return (
    <Page title={t("title")} back="/developers">
      <p className="mb-4 px-1 text-sm leading-relaxed text-ink-soft">{t("lead")}</p>
      {notRead(apps) ? (
        <NotRead
          query={apps}
          namespace="dev"
          loading={
            <Held>
              <Skeleton className="h-48" />
            </Held>
          }
        />
      ) : rows.length === 0 ? (
        <EmptyState emoji="🔐" title={t("empty")} body={t("emptyBody")} />
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((row) => (
            <li key={row.app?.id}>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <SquareImage image={row.app?.icon} name={row.app?.name ?? ""} />
                  <div className="min-w-0 flex-1">
                    <p className="font-black break-words">
                      <EmojiText text={row.app?.name ?? ""} />
                    </p>
                    <p className="truncate text-sm text-ink-soft">
                      {t("madeBy")} {handleOf({ user: row.app?.owner })}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs font-bold text-ink-soft">
                  {t("since")} <When at={row.authorizedAt} />
                  {row.lastUsedAt && (
                    <>
                      {" · "}
                      {t("lastUsed")} <Ago at={row.lastUsedAt} />
                    </>
                  )}
                </p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm font-bold text-brand">
                    {t("what", { count: row.scopes.length })}
                  </summary>
                  <div className="mt-2">
                    <ScopeMeanings scopes={row.scopes} />
                  </div>
                </details>
                <HeldWebhooks webhooks={row.webhooks} />
                <div className="mt-3 flex justify-end">
                  <Button variant="danger" size="sm" onClick={() => setRevoking(row)}>
                    {t("revoke")}
                  </Button>
                </div>
              </Card>
            </li>
          ))}
          <LoadMore query={apps} />
        </ul>
      )}
      <ConfirmDialog
        open={revoking !== undefined}
        onOpenChange={(open) => !open && setRevoking(undefined)}
        title={t("revokeTitle", { name: revoking?.app?.name })}
        description={t("revokeBody")}
        confirmLabel={t("revoke")}
        danger
        loading={revoke.isPending}
        onConfirm={() => revoking?.app && revoke.mutate(revoking.app.id)}
      />
    </Page>
  );
}
