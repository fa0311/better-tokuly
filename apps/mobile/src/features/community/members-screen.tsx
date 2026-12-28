import { FlashList } from "@shopify/flash-list";
import { community } from "@tokuly/api";
import { isMember, isSiteModerator, memberTimeoutMs, ROLE_KEYS } from "@tokuly/core/community";
import { MoreHorizontal } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { ChoiceChips } from "#/components/choice-chips";
import { IconButton } from "#/components/icon-button";
import { UserRow, useNameOf } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { itemsOf, NS, useCommunity, useMembers } from "./data";
import { MemberMenu } from "./member-menu";
import { CommunityMissing, RoleChip, useWhen } from "./parts";
import { useCommunitySubject } from "./subject";

const R = community.MemberRole;

/** The roles the list can be narrowed to (the server filters by one role). */
const FILTERS = [R.UNSPECIFIED, R.OWNER, R.ADMIN, R.MODERATOR, R.MEMBER] as const;

/**
 * `/g/<handle>/members`: who is in, with the roles the server names, and each member's
 * menu: their profile, a message, and what the staff may do to them.
 * The list is its members' (and site moderation's), in a public community too.
 */
export function MembersScreen({ handle }: { handle: string }) {
  const { t } = useTranslation(NS);
  const query = useCommunity(handle);
  const c = query.data;
  useCommunitySubject(c);
  const roles = useMe()?.roles;
  const allowed = isMember(c ?? undefined) || isSiteModerator(roles);
  const [typed, setTyped] = useState("");
  const [filter, setFilter] = useState<community.MemberRole>(R.UNSPECIFIED);
  // The request follows the typing a moment later.
  const [search] = useDebounce(typed.trim(), 300);
  const list = useMembers(allowed ? (c?.id ?? "") : "", search, filter);
  const members = itemsOf(list.data);
  // The menu is the screen's, not the row's: a list draws other members in the same row.
  const [opened, setOpened] = useState<{ member: community.Member; at: number }>();

  if (!c) return <CommunityMissing query={query} />;
  if (!allowed)
    return (
      <View className="flex-1 bg-bg" testID="members-members-only">
        <EmptyState emoji="🔒" title={t("errors:NOT_A_MEMBER")} />
      </View>
    );
  return (
    <View className="flex-1 bg-bg" testID="community-members-screen">
      <FlashList
        data={members}
        keyExtractor={(member) => member.user?.id ?? ""}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <MemberRow
            member={item}
            onMore={() => setOpened((last) => ({ member: item, at: (last?.at ?? 0) + 1 }))}
          />
        )}
        onEndReached={() => loadMore(list)}
        ListHeaderComponent={
          <View className="gap-3 px-4 pt-3 pb-3">
            <SearchField
              testID="member-search"
              value={typed}
              onChange={setTyped}
              placeholder={t("members.search")}
            />
            <ChoiceChips
              testID="member-filter"
              label={t("about.members")}
              options={FILTERS.map((role) => ({
                value: role,
                label:
                  role === R.UNSPECIFIED ? t("members.everyone") : t(`role.${ROLE_KEYS[role]}`),
              }))}
              value={filter}
              onChange={setFilter}
            />
          </View>
        }
        ListEmptyComponent={
          list.isPending ? (
            <Spinner />
          ) : list.isLoadingError ? (
            <View className="px-4">
              <LoadFailed error={list.error} namespace={NS} retry={() => void list.refetch()} />
            </View>
          ) : (
            <EmptyState emoji="🔍" title={t("members.none")} />
          )
        }
        ListFooterComponent={
          <View className="pb-12">
            <LoadMore query={list} />
          </View>
        }
      />
      {opened && <MemberMenu key={opened.at} community={c} member={opened.member} />}
    </View>
  );
}

function MemberRow({ member, onMore }: { member: community.Member; onMore(): void }) {
  const nameOf = useNameOf();
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const when = useWhen();
  const user = member.user;
  const timeout = memberTimeoutMs(member, Date.now());
  return (
    <UserRow
      testID={`member-${user?.handle ?? ""}`}
      user={user}
      onLongPress={onMore}
      note={
        timeout > 0 ? (
          <Text className="text-xs font-bold text-danger">
            {[
              t("members.timedOut"),
              t("members.timedOutUntil", { time: when(timeout) }),
              member.timeoutReason,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
        ) : undefined
      }
    >
      <RoleChip role={member.role} />
      <IconButton
        testID={`member-more-${user?.handle ?? ""}`}
        look="bar"
        icon={<MoreHorizontal size={20} color={colors["ink-soft"]} />}
        label={t("members.more", { name: nameOf({ user }) })}
        onPress={onMore}
      />
    </UserRow>
  );
}
