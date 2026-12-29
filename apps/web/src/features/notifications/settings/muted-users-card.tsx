import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, toMillis } from "@tokuly/api";
import { ageOrDay } from "@tokuly/core/format";
import { inParts } from "@tokuly/core/friends";
import { NOTIFICATIONS_ANSWERS } from "@tokuly/core/notifications/answers";
import { UserPlus, VolumeX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRow, useNameOf } from "#/components/identity";
import { PeoplePickerDialog } from "#/components/people-picker";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { notifyKeys, preferencesClient } from "../api";

function useMutedUsers() {
  return useInfiniteQuery({
    queryKey: notifyKeys.muted,
    queryFn: ({ pageParam }) =>
      preferencesClient().listMutedUsers({ page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
}

/** People whose notifications never arrive, with a way to add and remove them. */
export function MutedUsersCard() {
  const nameOf = useNameOf();
  const { t } = useTranslation("notifications");
  const queryClient = useQueryClient();
  const now = useNow();
  const muted = useMutedUsers();
  const [adding, setAdding] = useState(false);
  const users = muted.data?.pages.flatMap((page) => page.users) ?? [];

  const unmute = useMutation({
    mutationFn: (user: common.UserSummary) => preferencesClient().unmuteUser({ userId: user.id }),
    onSuccess: (_, user) => {
      say(NOTIFICATIONS_ANSWERS, "muted.toast.unmuted", { name: nameOf({ user }) });
      return queryClient.invalidateQueries({ queryKey: notifyKeys.muted });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const mute = useMutation({
    mutationFn: (picked: common.UserSummary[]) =>
      inParts(picked, 1, ([userId]) => preferencesClient().muteUser({ userId })),
    onSuccess: (_, picked) => {
      say(NOTIFICATIONS_ANSWERS, "muted.toast.muted", { count: picked.length });
      setAdding(false);
    },
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: notifyKeys.muted }),
  });

  return (
    <Card className="px-3 sm:px-5">
      <div className="flex items-start gap-3 px-2 sm:px-0">
        <div className="min-w-0 flex-1">
          <Heading>{t("muted.title")}</Heading>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{t("muted.lead")}</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="shrink-0"
          icon={<UserPlus className="size-4" />}
          onClick={() => setAdding(true)}
        >
          {t("muted.add")}
        </Button>
      </div>

      <div className="mt-3">
        {notRead(muted) ? (
          <NotRead compact query={muted} loading={<Skeleton className="h-14" />} />
        ) : users.length === 0 ? (
          <p className="flex items-center gap-2 px-2 py-3 text-sm text-ink-faint sm:px-0">
            <VolumeX className="size-4 shrink-0" />
            {t("muted.empty")}
          </p>
        ) : (
          <ul className="sm:-mx-3">
            {users.map(
              ({ user, mutedAt }) =>
                user && (
                  <li key={user.id}>
                    <UserRow
                      user={user}
                      detail={t("muted.since", { when: ageOrDay(i18n, toMillis(mutedAt), now) })}
                      outlined
                    >
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={unmute.isPending}
                        onClick={() => unmute.mutate(user)}
                        aria-label={t("muted.unmuteOf", { name: nameOf({ user }) })}
                      >
                        {t("muted.unmute")}
                      </Button>
                    </UserRow>
                  </li>
                ),
            )}
          </ul>
        )}
        <LoadMore query={muted} />
      </div>

      <PeoplePickerDialog
        open={adding}
        onOpenChange={setAdding}
        title={t("muted.dialog.title")}
        description={t("muted.dialog.lead")}
        from="everybody"
        taken={users.map(({ user }) => user?.id ?? "")}
        confirmLabel={t("muted.mute")}
        loading={mute.isPending}
        onConfirm={(picked) => (picked.length > 0 ? mute.mutate(picked) : setAdding(false))}
      />
    </Card>
  );
}
