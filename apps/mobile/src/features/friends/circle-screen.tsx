import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { circleKeys } from "@tokuly/core/friends";
import { Stack } from "expo-router";
import { BellOff, Check, Pencil, Plus, UserPlus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { Card, Chip } from "#/components/card";
import { IconButton } from "#/components/icon-button";
import { UserRow, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { CircleEditor } from "./circle-editor";
import { CircleBadge, circleClient, useCircleName } from "./circles";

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
      toast.success(t("toast.removedMember"));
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
          {members.isPending ? (
            <Spinner />
          ) : members.isLoadingError ? (
            <LoadFailed
              compact
              error={members.error}
              namespace={NS.namespace}
              retry={() => void members.refetch()}
            />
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
          <Sheet visible={adding} onClose={() => setAdding(false)} testID="circle-candidates">
            {adding && <Candidates circleId={circleId} />}
          </Sheet>
        </>
      )}
    </Page>
  );
}

/** The people who can be added: friends and followers, searchable; each added at a tap. */
function Candidates({ circleId }: { circleId: string }) {
  const { t } = useTranslation("circles");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("");
  const [query] = useDebounce(filter.trim(), 300);
  const key = circleKeys.candidates(circleId, query);
  const candidates = useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) =>
      circleClient().listCircleCandidates({
        circleId,
        query,
        page: { limit: 30, cursor: pageParam },
      }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });

  const add = useMutation({
    mutationFn: (userId: string) =>
      asAccount((account) =>
        account.api.service(social.CircleService).addCircleMembers({ circleId, userIds: [userId] }),
      ),
    onSuccess: (response, userId) => {
      if (response === undefined) return;
      queryClient.setQueryData<InfiniteData<social.ListCircleCandidatesResponse>>(
        key,
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              candidates: page.candidates.map((candidate) =>
                candidate.user?.id === userId ? { ...candidate, member: true } : candidate,
              ),
            })),
          },
      );
      if (response.circle) queryClient.setQueryData(circleKeys.circle(circleId), response.circle);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: circleKeys.members(circleId) }),
        queryClient.invalidateQueries({ queryKey: circleKeys.list }),
      ]);
    },
    onError: (error) => toast.error(errorMessage(error, NS)),
  });

  const rows = candidates.data?.pages.flatMap((page) => page.candidates) ?? [];
  return (
    <View className="max-h-[640px] flex-shrink gap-3 px-3 pt-1">
      <Text className="text-xl font-black text-ink">{t("add")}</Text>
      <Text className="-mt-2 text-sm text-ink-soft">{t("addLead")}</Text>
      <TextField
        passing
        testID="circle-candidates-search"
        label={t("searchPlaceholder")}
        value={filter}
        onChangeText={setFilter}
        autoCapitalize="none"
      />
      <ScrollView className="max-h-96" keyboardShouldPersistTaps="handled">
        {candidates.isPending ? (
          <Spinner />
        ) : candidates.isLoadingError ? (
          <LoadFailed
            compact
            error={candidates.error}
            namespace={NS.namespace}
            retry={() => void candidates.refetch()}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            emoji="🔍"
            title={query ? t("noCandidates.match") : t("noCandidates.title")}
            body={query ? undefined : t("noCandidates.body")}
          />
        ) : (
          <>
            {rows.map(
              (candidate) =>
                candidate.user && (
                  <UserRow
                    key={candidate.user.id}
                    testID={`circle-candidate-${candidate.user.handle}`}
                    user={candidate.user}
                    size="sm"
                    note={ties(t, candidate.friend, candidate.follower)}
                  >
                    {candidate.member ? (
                      <Chip testID={`circle-added-${candidate.user.handle}`}>{t("added")}</Chip>
                    ) : (
                      <Button
                        testID={`circle-add-${candidate.user.handle}`}
                        size="sm"
                        icon={<Check size={16} color={colors["on-brand"]} />}
                        disabled={add.isPending}
                        onPress={() => add.mutate(candidate.user!.id)}
                      >
                        {t("addOne")}
                      </Button>
                    )}
                  </UserRow>
                ),
            )}
            <LoadMore query={candidates} button />
          </>
        )}
      </ScrollView>
    </View>
  );
}
