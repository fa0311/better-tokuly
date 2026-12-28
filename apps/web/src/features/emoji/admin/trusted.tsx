import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { toDate } from "@tokuly/api";
import { emojiKeys } from "@tokuly/core/emoji";
import { formatterLocale } from "@tokuly/i18n/language";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserHandle, UserName, useHandleOf, useNameOf } from "#/components/identity";
import { PeoplePickerDialog } from "#/components/people-picker";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { emojiAdminClient, useAdminRefresh } from "./shared";

/** Trusted submitters: people whose emoji join the catalogue without review. */
export function TrustedSubmitters() {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("emoji");
  const refresh = useAdminRefresh();
  const [adding, setAdding] = useState(false);
  const list = useInfiniteQuery({
    queryKey: emojiKeys.adminTrusted,
    queryFn: ({ pageParam }) =>
      emojiAdminClient().listTrustedSubmitters({ page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const setTrusted = useMutation({
    mutationFn: (input: { userId: string; trusted: boolean; name: string }) =>
      emojiAdminClient().setSubmitterTrusted({ userId: input.userId, trusted: input.trusted }),
    onSuccess: async (_, input) => {
      toast.success(
        t(input.trusted ? "admin.trustedDone" : "admin.untrustedDone", { name: input.name }),
      );
      setAdding(false);
      await refresh();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "emoji" })),
  });
  const submitters = list.data?.pages.flatMap((page) => page.submitters) ?? [];
  const format = new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="max-w-2xl">
      <p className="text-sm leading-relaxed text-ink-soft">{t("admin.trustedLead")}</p>
      <div className="mt-3">
        <Button icon={<UserPlus className="size-4" />} onClick={() => setAdding(true)}>
          {t("admin.trustSomeone")}
        </Button>
        <PeoplePickerDialog
          open={adding}
          onOpenChange={setAdding}
          title={t("admin.trustSomeone")}
          from="everybody"
          withMe
          single
          taken={submitters.map((entry) => entry.user?.id ?? "")}
          loading={setTrusted.isPending}
          onConfirm={([user]) =>
            user && setTrusted.mutate({ userId: user.id, trusted: true, name: nameOf({ user }) })
          }
        />
      </div>
      <div className="mt-4 rounded-2xl border-2 border-line bg-surface">
        {notRead(list) ? (
          <NotRead query={list} namespace="emoji" loading={<Skeleton className="m-3 h-24" />} />
        ) : submitters.length === 0 ? (
          <EmptyState emoji="🤝" title={t("admin.trustedEmpty")} />
        ) : (
          <ul className="divide-y-2 divide-line">
            {submitters.map((entry) => {
              const at = toDate(entry.trustedAt);
              return (
                entry.user && (
                  <li
                    key={entry.user.id}
                    data-testid="trusted-row"
                    className="flex items-center gap-3 px-3 py-2.5"
                  >
                    <Avatar user={entry.user} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">
                        <UserName user={entry.user} link={false} />{" "}
                        <UserHandle user={entry.user} className="font-normal text-ink-faint" />
                      </p>
                      <p className="truncate text-xs text-ink-soft">
                        {t("admin.trustedMeta", { count: entry.approvedCount })}
                        {at && ` · ${format.format(at)}`}
                        {entry.trustedBy && ` · ${handleOf({ user: entry.trustedBy })}`}
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setTrusted.mutate({
                          userId: entry.user?.id ?? "",
                          trusted: false,
                          name: nameOf({ user: entry.user }),
                        })
                      }
                    >
                      {t("admin.untrust")}
                    </Button>
                  </li>
                )
              );
            })}
          </ul>
        )}
      </div>
      <LoadMore query={list} />
    </div>
  );
}
