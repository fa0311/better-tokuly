import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import { communityKeys } from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { toast } from "sonner";
import { DecisionPlace, useDecided } from "#/components/decided";
import { UserRow, useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { moderationClient, NS, useBans } from "../api";
import { useWhen } from "../parts";

/** A ban as it is now: someone banned again is banned anew. */
const banOf = ({ user, createdAt }: community.Ban) => `${user?.id}:${createdAt?.seconds}`;

/** Bans in force, newest first; lifting one lets the person join again. */
export function BansSection({ community: c }: { community: community.Community }) {
  const nameOf = useNameOf();
  const { t } = useTranslation(NS);
  const when = useWhen();
  const queryClient = useQueryClient();
  const bans = useBans(c.id);
  const rows = useDecided(bans.items ?? [], banOf);
  const unban = useMutation({
    mutationFn: (ban: community.Ban) =>
      rows.hold(
        moderationClient().unbanMember({ communityId: c.id, userId: ban.user?.id ?? "" }),
        ban,
      ),
    onSuccess: (_, ban) => {
      rows.decide(ban, t("manage.bans.lifted"));
      void queryClient.invalidateQueries({ queryKey: communityKeys.bans(c.id) });
      say(COMMUNITY_ANSWERS, "manage.bans.lifted");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  if (notRead(bans))
    return <NotRead query={bans} loading={<Skeleton className="h-24" />} namespace={NS} />;
  return (
    <div className="flex flex-col gap-3">
      <Notice>{t("manage.bans.hint")}</Notice>
      {rows.rows.length === 0 ? (
        <EmptyState emoji="🕊️" title={t("manage.bans.empty")} />
      ) : (
        <>
          {rows.rows.map((ban) => (
            <article key={banOf(ban)} className="rounded-card bg-surface p-4">
              <UserRow user={ban.user}>
                <DecisionPlace said={rows.saidOf(ban)}>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={unban.isPending}
                    onClick={() => unban.mutate(ban)}
                  >
                    {t("manage.bans.lift")}
                  </Button>
                </DecisionPlace>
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
