import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { type common, maxItems, social } from "@tokuly/api";
import { circleCandidatesToPick, inParts } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { BellOff, Pencil, Plus, UserPlus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRow, useNameOf } from "#/components/identity";
import { PeoplePickerDialog } from "#/components/people-picker";
import { Button } from "#/components/ui/button";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page } from "#/components/ui/page";
import { errorMessage } from "#/lib/errors";
import { readFailed } from "#/lib/read-failed";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { CircleEditor } from "./circle-editor";
import { CircleBadge, useCircleName } from "./circles-screen";
import { circleClient, circleKeys } from "./follow-data";
import { RowsSkeleton, TieTags } from "./parts";

const ADDED_AT_ONCE = maxItems(social.AddCircleMembersRequestSchema, "userIds") ?? 1;
const NS = { namespace: "circles" };

/** `/circles/<id>`: who is in it, adding from friends and followers, removing. */
export function CircleScreen({ circleId }: { circleId: string }) {
  const { t } = useTranslation("circles");
  const queryClient = useQueryClient();
  const circleName = useCircleName();
  const nameOf = useNameOf();
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const circle = useQuery({
    queryKey: circleKeys.circle(circleId),
    queryFn: async () => (await circleClient().getCircle({ circleId })).circle ?? null,
  });
  const members = useInfiniteQuery({
    queryKey: circleKeys.members(circleId),
    queryFn: ({ pageParam }) =>
      circleClient().listCircleMembers({ circleId, page: { limit: 50, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });

  const add = useMutation({
    mutationFn: (users: common.UserSummary[]) =>
      inParts(users, ADDED_AT_ONCE, (userIds) =>
        circleClient().addCircleMembers({ circleId, userIds }),
      ),
    onSuccess: (_, users) => {
      say(FRIENDS_ANSWERS, "circles:toast.added", { count: users.length });
      setAdding(false);
    },
    onError: (error) => toast.error(errorMessage(error, NS)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: circleKeys.all }),
  });
  const remove = useMutation({
    mutationFn: (userId: string) =>
      circleClient().removeCircleMembers({ circleId, userIds: [userId] }),
    onSuccess: (response, userId) => {
      queryClient.setQueryData<InfiniteData<social.ListCircleMembersResponse>>(
        circleKeys.members(circleId),
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              total: Math.max(0, page.total - 1),
              members: page.members.filter((member) => member.user?.id !== userId),
            })),
          },
      );
      if (response.circle) queryClient.setQueryData(circleKeys.circle(circleId), response.circle);
      say(FRIENDS_ANSWERS, "circles:toast.removedMember");
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: circleKeys.list }),
        queryClient.invalidateQueries({ queryKey: ["social", "circles", "candidates", circleId] }),
      ]);
    },
    onError: (error) => toast.error(errorMessage(error, NS)),
  });

  const rows = members.data?.pages.flatMap((page) => page.members) ?? [];
  const current = circle.data;

  return (
    <Page
      title={current ? circleName(current) : t("title")}
      back={{ fallback: "/circles" }}
      actions={
        current && (
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t("edit")}
            onClick={() => setEditing(true)}
          >
            <Pencil className="size-4" />
          </Button>
        )
      }
    >
      {readFailed(circle) ? (
        <LoadFailed
          error={circle.error}
          retry={() => void circle.refetch()}
          namespace={NS.namespace}
        />
      ) : !current ? (
        <RowsSkeleton />
      ) : (
        <>
          <div className="sticker flex items-center gap-3 rounded-card bg-surface p-4">
            <CircleBadge circle={current} className="size-14" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-black">{circleName(current)}</p>
              <p className="text-sm text-ink-soft" data-testid="circle-member-count">
                {t("members", { count: current.memberCount })}
              </p>
            </div>
            <Button icon={<UserPlus className="size-4" />} onClick={() => setAdding(true)}>
              {t("add")}
            </Button>
          </div>
          <p className="mt-3 flex items-center gap-2 px-1 text-sm font-bold text-ink-soft">
            <BellOff className="size-4 shrink-0" aria-hidden />
            {t("silent")}
          </p>

          <div className="mt-5 flex flex-col gap-1">
            {notRead(members) ? (
              <NotRead query={members} loading={<RowsSkeleton />} />
            ) : rows.length === 0 ? (
              <EmptyState
                emoji="🌟"
                title={t("noMembers.title")}
                body={t("noMembers.body")}
                action={
                  <Button icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>
                    {t("add")}
                  </Button>
                }
              />
            ) : (
              <>
                {rows.map(
                  (member) =>
                    member.user && (
                      <UserRow
                        key={member.user.id}
                        data-testid="circle-member"
                        user={member.user}
                        note={
                          (member.friend || member.follower) && (
                            <span className="flex items-center gap-1.5">
                              <TieTags friend={member.friend} follower={member.follower} />
                            </span>
                          )
                        }
                        className="rounded-2xl px-3 py-2.5"
                      >
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          aria-label={t("removeMember", {
                            name: nameOf({ user: member.user }),
                          })}
                          disabled={remove.isPending}
                          onClick={() => remove.mutate(member.user!.id)}
                        >
                          <X className="size-4" />
                        </Button>
                      </UserRow>
                    ),
                )}
                <LoadMore query={members} />
              </>
            )}
          </div>
          <CircleEditor open={editing} onOpenChange={setEditing} circle={current} />
          <PeoplePickerDialog
            open={adding}
            onOpenChange={setAdding}
            title={t("add")}
            description={t("addLead")}
            from={circleCandidatesToPick(circleClient, circleId)}
            loading={add.isPending}
            onConfirm={(users) => (users.length > 0 ? add.mutate(users) : setAdding(false))}
          />
        </>
      )}
    </Page>
  );
}
