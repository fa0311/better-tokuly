import { community } from "@tokuly/api";
import { isMember, isSiteModerator, memberTimeoutMs, ROLE_KEYS } from "@tokuly/core/community";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { ChoiceChips } from "#/components/choice-chips";
import { UserRow } from "#/components/identity";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { useMe } from "#/features/session/store";
import { itemsOf, NS, useCommunity, useMembers } from "./data";
import { MemberMenu } from "./member-menu";
import { CommunityMissing, useWhen } from "./parts";
import { useCommunitySubject } from "./subject";

const R = community.MemberRole;

/** The roles the list can be narrowed to (the server filters by one role). */
const FILTERS = [R.UNSPECIFIED, R.OWNER, R.ADMIN, R.MODERATOR, R.MEMBER] as const;

/** The list of members is theirs, and site moderation's, in a public community too. */
export function useSeesMembers(c: community.Community | null | undefined): boolean {
  const roles = useMe()?.roles;
  return isMember(c ?? undefined) || isSiteModerator(roles);
}

/**
 * `/g/<handle>/members`: who is in, with the roles the server names, and each member's
 * menu: their profile, a message, and what the staff may do to them.
 */
export function MembersScreen({ handle }: { handle: string }) {
  const { t } = useTranslation(NS);
  const query = useCommunity(handle);
  const c = query.data;
  useCommunitySubject(c);
  const allowed = useSeesMembers(c);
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
                  role === R.UNSPECIFIED
                    ? t("members.everyone")
                    : t(`common:people.role.${ROLE_KEYS[role]}`),
              }))}
              value={filter}
              onChange={setFilter}
            />
          </View>
        }
        ListEmptyComponent={
          notRead(list) ? (
            <View className="px-4">
              <NotRead query={list} namespace={NS} />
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
  const { t } = useTranslation(NS);
  const when = useWhen();
  const me = useMe();
  const user = member.user;
  const timeout = memberTimeoutMs(member, Date.now());
  return (
    <UserRow
      testID={`member-${user?.handle ?? ""}`}
      user={user}
      you={user?.id === me?.user?.id}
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
      personRole={ROLE_KEYS[member.role]}
      menu={onMore}
    />
  );
}
