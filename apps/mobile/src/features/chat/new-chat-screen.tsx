import { useQuery } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { router } from "expo-router";
import { ChevronRight, Lock, type LucideIcon, UsersRound, VenetianMask } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { UserRow } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { useFriends } from "#/features/friends/data";
import { useMe } from "#/features/session/store";
import { profileClient } from "#/lib/api";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { TalkToBotCard } from "./bot";
import { useFeature } from "./data";
import { Heading } from "./heading";
import { useOpenDirect } from "./open-direct";

/** People are searched for once the typing pauses, by at least this many characters. */
const SEARCH_AFTER_MS = 250;
const SEARCH_FROM = 2;

/** Anyone found by name or handle; whether they can be written to is up to their settings. */
function usePeople(query: string) {
  return useQuery({
    queryKey: ["identity", "search", query],
    queryFn: () => profileClient().searchUsers({ query }),
    enabled: query.length >= SEARCH_FROM,
  });
}

/**
 * A new chat: a tap on a friend, or on anyone found by their handle, opens the direct conversation
 * with them at once. A group is a step of its own (`/new-group`,
 * `/new-anonymous-group`, `/new-secret-group`).
 */
export function NewChatScreen() {
  const { t } = useTranslation("chat");
  const myId = useMe()?.user?.id;
  const { has: secretTalks, reading } = useFeature("secretTalkEnabled");
  const [typed, setTyped] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(typed.trim().replace(/^@/, "")), SEARCH_AFTER_MS);
    return () => clearTimeout(timer);
  }, [typed]);
  const direct = useOpenDirect((id) => router.replace({ pathname: "/chat/[id]", params: { id } }));
  const friends = useFriends(query);
  const people = usePeople(query);
  const friendsFound = friends.data?.friends ?? [];
  // Who takes no message from the viewer is not somebody to start a chat with.
  const friendUsers = friendsFound.filter(({ user, reach }) => messageTo(user, reach, "app"));
  const others = (people.data?.results ?? []).flatMap(({ user, reach }) =>
    user &&
    user.id !== myId &&
    messageTo(user, reach, "app") &&
    !friendUsers.some((friend) => friend.user?.id === user.id)
      ? [user]
      : [],
  );
  const row = (user: common.UserSummary | undefined, online?: boolean, detail?: string) =>
    user && (
      <UserRow
        key={user.id}
        testID={`pick-${user.handle}`}
        user={user}
        online={online}
        detail={detail || undefined}
        disabled={direct.opening}
        onPress={() => direct.open(user.id)}
      />
    );
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="new-chat-screen">
      <KeyboardAvoidingView className="flex-1">
        <View className="flex-row px-4 pt-3 pb-2">
          <SearchField
            testID="new-chat-search"
            value={typed}
            onChange={setTyped}
            placeholder={t("new.search")}
          />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="pb-12">
          {!query && (
            <>
              <KindCard
                testID="new-group-open"
                icon={UsersRound}
                tint="bg-lime"
                title={t("group.createTitle")}
                lead={t("group.createLead")}
                onPress={() => router.push("/new-group")}
              />
              <KindCard
                testID="new-anonymous-group-open"
                icon={VenetianMask}
                tint="bg-sky"
                title={t("anonymous.createTitle")}
                lead={t("anonymous.createLead")}
                onPress={() => router.push("/new-anonymous-group")}
              />
              {secretTalks && (
                <KindCard
                  testID="new-secret-group-open"
                  icon={Lock}
                  tint="bg-sun"
                  title={t("secret.group.createTitle")}
                  lead={t("secret.group.createLead")}
                  reading={reading}
                  refused={secretTalks === "unknown" ? t("toast.featureUnknown") : undefined}
                  onPress={() => router.push("/new-secret-group")}
                />
              )}
              <TalkToBotCard />
            </>
          )}
          {notRead(friends) ? (
            <NotRead query={friends} namespace="friends" />
          ) : (
            <>
              {friendUsers.length > 0 && <Heading>{t("new.friends")}</Heading>}
              {friendUsers.map((friend) => row(friend.user, friend.online, friend.nickname))}
              {others.length > 0 && <Heading>{t("new.others")}</Heading>}
              {others.map((user) => row(user))}
              {/* With friends of whom none takes messages, "no friends yet" would be wrong. */}
              {friendUsers.length === 0 &&
                others.length === 0 &&
                !people.isFetching &&
                (query || friendsFound.length === 0) &&
                (query ? (
                  <EmptyState emoji="🔍" title={t("new.noMatch")} body={t("new.noMatchBody")} />
                ) : (
                  <Nothing of="chatPeople" />
                ))}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** The way to making a kind of group. */
function KindCard({
  icon: Icon,
  tint,
  title,
  lead,
  reading = false,
  refused,
  onPress,
  testID,
}: {
  icon: LucideIcon;
  tint: string;
  title: string;
  lead: string;
  /** The server has not said yet whether it has them: the room is kept, unseen. */
  reading?: boolean;
  /** Why it cannot be made now, said when it is tapped. */
  refused?: string;
  onPress(): void;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: refused !== undefined }}
      accessibilityHint={refused}
      accessibilityElementsHidden={reading}
      importantForAccessibility={reading ? "no-hide-descendants" : "auto"}
      pointerEvents={reading ? "none" : "auto"}
      onPress={() => (refused ? toast(refused) : onPress())}
      className={`mx-4 my-2 flex-row items-center gap-3 rounded-2xl border-2 border-ink bg-surface px-4 py-3 active:bg-surface-2 ${reading ? "opacity-0" : refused ? "opacity-55" : ""}`}
    >
      <View className={`size-11 items-center justify-center rounded-2xl ${tint}`}>
        <Icon size={22} color={INK_ON_BRIGHT} />
      </View>
      <View className="min-w-0 flex-1">
        <Text className="font-black text-ink">{title}</Text>
        <Text numberOfLines={1} className="text-sm font-bold text-ink-soft">
          {lead}
        </Text>
      </View>
      <ChevronRight size={20} color={colors["ink-faint"]} />
    </Pressable>
  );
}
