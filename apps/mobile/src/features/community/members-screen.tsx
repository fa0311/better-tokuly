import { community, toMillis } from "@tokuly/api";
import { isMember, isSiteModerator } from "@tokuly/core/community";
import { Search } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Text, TextInput, View } from "react-native";
import { UserRow } from "#/components/identity";
import { EmptyState, ErrorNote, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { itemsOf, NS, useCommunity, useMembers } from "./data";
import { RoleChip } from "./parts";

const R = community.MemberRole;

type Filter = "everyone" | "admin" | "moderator";

/** The roles the list can be narrowed to (the server filters by one role). */
const FILTERS: Record<Filter, community.MemberRole> = {
  everyone: R.UNSPECIFIED,
  admin: R.ADMIN,
  moderator: R.MODERATOR,
};

/**
 * `/g/<handle>/members`: who is in, with the roles the server names. Giving
 * roles, timeouts and bans stay on the web's member list for the staff.
 * The list is its members' (and site moderation's), in a public community too.
 */
export function MembersScreen({ handle }: { handle: string }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const query = useCommunity(handle);
  const c = query.data;
  const roles = useMe()?.roles;
  const allowed = isMember(c ?? undefined) || isSiteModerator(roles);
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("everyone");
  useEffect(() => {
    const timer = setTimeout(() => setSearch(typed.trim()), 300);
    return () => clearTimeout(timer);
  }, [typed]);
  const list = useMembers(allowed ? (c?.id ?? "") : "", search, FILTERS[filter]);
  const members = itemsOf(list.data);

  if (query.isPending) return <Spinner />;
  if (!c || !allowed)
    return (
      <View className="flex-1 bg-bg" testID={c ? "members-members-only" : "community-not-found"}>
        {c ? (
          <EmptyState emoji="🔒" title={t("errors:NOT_A_MEMBER")} />
        ) : (
          <EmptyState emoji="🫥" title={t("notFound.title")} body={t("notFound.body")} />
        )}
      </View>
    );
  return (
    <View className="flex-1 bg-bg" testID="community-members-screen">
      <FlatList
        data={members}
        keyExtractor={(member) => member.user?.id ?? ""}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <MemberRow member={item} />}
        onEndReached={() => {
          if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage();
        }}
        ListHeaderComponent={
          <View className="gap-3 px-4 pt-3 pb-3">
            <View className="h-11 flex-row items-center gap-2 rounded-control border-2 border-line bg-surface px-3">
              <Search size={18} color={colors["ink-soft"]} />
              <TextInput
                testID="member-search"
                accessibilityLabel={t("members.search")}
                placeholder={t("members.search")}
                placeholderTextColor={colors["ink-faint"]}
                autoCapitalize="none"
                value={typed}
                onChangeText={setTyped}
                className="flex-1 text-base text-ink"
              />
            </View>
            <Tabs
              testID="member-filter"
              items={[
                { value: "everyone", label: t("members.everyone") },
                { value: "admin", label: t("role.admin") },
                { value: "moderator", label: t("role.moderator") },
              ]}
              value={filter}
              onChange={setFilter}
            />
          </View>
        }
        ListEmptyComponent={
          list.isPending ? (
            <Spinner />
          ) : list.error ? (
            <View className="px-4">
              <ErrorNote>{errorMessage(list.error, { namespace: NS })}</ErrorNote>
            </View>
          ) : (
            <EmptyState emoji="🔍" title={t("members.none")} />
          )
        }
        ListFooterComponent={<View className="h-12">{list.isFetchingNextPage && <Spinner />}</View>}
      />
    </View>
  );
}

function MemberRow({ member }: { member: community.Member }) {
  const { t, i18n } = useTranslation(NS);
  const user = member.user;
  const timedOut = member.timeoutUntil && toMillis(member.timeoutUntil) > Date.now();
  return (
    <UserRow
      testID={`member-${user?.handle ?? ""}`}
      user={user}
      note={
        timedOut && member.timeoutUntil ? (
          <Text className="text-xs font-bold text-danger">
            {`${t("members.timedOut")} · ${t("members.timedOutUntil", {
              time: new Date(toMillis(member.timeoutUntil)).toLocaleString(i18n.language),
            })}`}
          </Text>
        ) : undefined
      }
    >
      <RoleChip role={member.role} />
    </UserRow>
  );
}
