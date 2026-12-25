import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import { communityKeys } from "@tokuly/core/community";
import { toast } from "sonner";
import { UserRow, useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { moderationClient, NS, useBans } from "../api";
import { Notice, useWhen } from "../parts";

/** Bans in force, newest first; lifting one lets the person join again. */
export function BansSection({ community: c }: { community: community.Community }) {
  const nameOf = useNameOf();
  const { t } = useTranslation(NS);
  const when = useWhen();
  const queryClient = useQueryClient();
  const bans = useBans(c.id);
  const unban = useMutation({
    mutationFn: (userId: string) => moderationClient().unbanMember({ communityId: c.id, userId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: communityKeys.bans(c.id) });
      toast(t("manage.bans.lifted"));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  if (bans.isPending) return <Skeleton className="h-24" />;
  if (bans.isLoadingError)
    return <LoadFailed error={bans.error} retry={() => void bans.refetch()} namespace={NS} />;
  return (
    <div className="flex flex-col gap-3">
      <Notice>{t("manage.bans.hint")}</Notice>
      {bans.items?.length === 0 ? (
        <EmptyState emoji="🕊️" title={t("manage.bans.empty")} />
      ) : (
        <>
          {bans.items?.map((ban) => (
            <article key={ban.user?.id} className="rounded-card bg-surface p-4">
              <UserRow user={ban.user}>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={unban.isPending}
                  onClick={() => ban.user && unban.mutate(ban.user.id)}
                >
                  {t("manage.bans.lift")}
                </Button>
              </UserRow>
              <p className="mt-2 break-words text-sm">{ban.reason}</p>
              <p className="mt-1 text-xs text-ink-faint">
                {ban.expiresAt
                  ? t("ban.until", { time: when(Number(ban.expiresAt.seconds) * 1000) })
                  : t("ban.forever")}
                {ban.bannedBy &&
                  ` · ${t("manage.bans.by", { name: nameOf({ user: ban.bannedBy }) })}`}
              </p>
            </article>
          ))}
          <LoadMore query={bans} />
        </>
      )}
    </div>
  );
}
