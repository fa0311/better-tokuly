import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { type common, maxItems, social } from "@tokuly/api";
import { circleCandidatesToPick, circleKeys, inParts } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { Stack } from "expo-router";
import { BellOff, Pencil, Plus, UserPlus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { IconButton } from "#/components/icon-button";
import { UserRow, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, NotRead, notRead, Page, Spinner } from "#/components/page";
import { PeoplePickerSheet } from "#/components/people-picker";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { CircleEditor } from "./circle-editor";
import { CircleBadge, circleClient, useCircleName } from "./circles";

const ADDED_AT_ONCE = maxItems(social.AddCircleMembersRequestSchema, "userIds") ?? 1;
const NS = { namespace: "circles" };

/** Why someone can be in a circle: ともだち and/or フォロワー. */
function ties(t: (key: string) => string, friend: boolean, follower: boolean): string | undefined {
  const words = [friend && t("tie.friend"), follower && t("tie.follower")].filter(Boolean);
  return words.length ? words.join(" · ") : undefined;
}

/** `/circles/<id>`, as the web's: who is in it, adding from friends and followers, removing. */
export function CircleScreen({ circleId }: { circleId: string }) {
  const { t } = useTranslation("circles");
  const { colors } = useTheme();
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
      asAccount((account) =>
        inParts(users, ADDED_AT_ONCE, (userIds) =>
          account.api.service(social.CircleService).addCircleMembers({ circleId, userIds }),
        ),
      ),
    onSuccess: (response, users) => {
      if (response === undefined) return;
      say(FRIENDS_ANSWERS, "circles:toast.added", { count: users.length });
      setAdding(false);
    },
    onError: (error) => toast.error(errorMessage(error, NS)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: circleKeys.all }),
  });
  const remove = useMutation({
    mutationFn: (userId: string) =>
      asAccount((account) =>
        account.api
          .service(social.CircleService)
          .removeCircleMembers({ circleId, userIds: [userId] }),
      ),
    onSuccess: (response, userId) => {
      if (response === undefined) return;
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
    <Page testID="circle-screen" refresh={() => Promise.all([circle.refetch(), members.refetch()])}>
      <Stack.Screen
        options={{
          title: current ? circleName(current) : t("title"),
          headerRight: current
            ? () => (
                <IconButton
                  testID="circle-edit"
                  look="bar"
                  label={t("edit")}
                  icon={<Pencil size={22} color={colors.ink} />}
                  onPress={() => setEditing(true)}
                />
              )
            : undefined,
        }}
      />
      {circle.isLoadingError ? (
        <LoadFailed
          error={circle.error}
          namespace={NS.namespace}
          retry={() => void circle.refetch()}
        />
      ) : !current ? (
        <Spinner />
      ) : (
        <>
          <Card className="flex-row items-center gap-3 p-4">
            <CircleBadge circle={current} large />
            <View className="min-w-0 flex-1">
              <Text numberOfLines={1} className="text-lg font-black text-ink">
                {circleName(current)}
              </Text>
              <Text testID="circle-member-count" className="text-sm text-ink-soft">
                {t("members", { count: current.memberCount })}
              </Text>
            </View>
            <Button
              testID="circle-add"
              size="sm"
              icon={<UserPlus size={16} color={colors["on-brand"]} />}
              onPress={() => setAdding(true)}
            >
              {t("add")}
            </Button>
          </Card>
          <View className="flex-row items-center gap-2 px-1">
            <BellOff size={16} color={colors["ink-soft"]} />
            <Text className="flex-1 text-sm font-bold text-ink-soft">{t("silent")}</Text>
          </View>
          {notRead(members) ? (
            <NotRead query={members} loading={<Spinner />} compact namespace={NS.namespace} />
          ) : rows.length === 0 ? (
            <EmptyState
              emoji="🌟"
              title={t("noMembers.title")}
              body={t("noMembers.body")}
              action={
                <Button
                  testID="circle-add-first"
                  icon={<Plus size={16} color={colors["on-brand"]} />}
                  onPress={() => setAdding(true)}
                >
                  {t("add")}
                </Button>
              }
            />
          ) : (
            <View>
              {rows.map(
                (member) =>
                  member.user && (
                    <UserRow
                      key={member.user.id}
                      testID={`circle-member-${member.user.handle}`}
                      user={member.user}
                      note={ties(t, member.friend, member.follower)}
                    >
                      <IconButton
                        testID={`circle-remove-${member.user.handle}`}
                        label={t("removeMember", { name: nameOf({ user: member.user }) })}
                        icon={<X size={18} color={colors.ink} />}
                        disabled={remove.isPending}
                        onPress={() => remove.mutate(member.user!.id)}
                      />
                    </UserRow>
                  ),
              )}
              <LoadMore query={members} button />
            </View>
          )}
          <CircleEditor visible={editing} onClose={() => setEditing(false)} circle={current} />
          <PeoplePickerSheet
            visible={adding}
            onClose={() => setAdding(false)}
            testID="circle-candidate"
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
