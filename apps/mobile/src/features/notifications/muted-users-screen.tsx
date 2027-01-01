import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, type notify, toMillis } from "@tokuly/api";
import { ageOrDay } from "@tokuly/core/format";
import { NOTIFICATIONS_ANSWERS } from "@tokuly/core/notifications/answers";
import { UserPlus, VolumeX } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserRow, useNameOf } from "#/components/identity";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { PeoplePickerSheet } from "#/components/people-picker";
import { toast } from "#/components/toast";
import { useNow } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { usePullRefresh } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { muteUsers, unmuteUser, useMutedUsers } from "./preferences";

/** People whose notifications never arrive, each with a way back. */
export function MutedUsersScreen() {
  const { t } = useTranslation("notifications");
  const { colors } = useTheme();
  const query = useMutedUsers();
  const refresh = usePullRefresh(() => query.refetch());
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const mute = useMutation({
    mutationFn: (picked: common.UserSummary[]) => muteUsers(queryClient, picked),
    onSuccess: (done, picked) => {
      if (!done) return;
      say(NOTIFICATIONS_ANSWERS, "muted.toast.muted", { count: picked.length });
      setAdding(false);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notifications" })),
  });
  const users = query.data?.pages.flatMap((page) => page.users) ?? [];

  return (
    <View className="flex-1 bg-bg" testID="muted-users-screen">
      <View className="flex-row items-start gap-3 px-4 pt-3 pb-1">
        <Text className="min-w-0 flex-1 text-sm text-ink-soft">{t("muted.lead")}</Text>
        <Button
          testID="mute-add"
          size="sm"
          variant="secondary"
          icon={<UserPlus size={16} color={colors.ink} />}
          onPress={() => setAdding(true)}
        >
          {t("muted.add")}
        </Button>
      </View>
      {notRead(query) ? (
        <NotRead query={query} />
      ) : (
        <FlashList
          data={users}
          keyExtractor={(entry) => entry.user?.id ?? ""}
          renderItem={({ item }) => <MutedUserRow entry={item} />}
          onEndReached={() => loadMore(query)}
          onRefresh={refresh.onRefresh}
          refreshing={refresh.refreshing}
          ListFooterComponent={users.length ? <LoadMore query={query} /> : null}
          ListEmptyComponent={
            <View className="flex-row items-center gap-2 px-4 py-5">
              <VolumeX size={16} color={colors["ink-faint"]} />
              <Text className="text-sm text-ink-faint">{t("muted.empty")}</Text>
            </View>
          }
        />
      )}
      <PeoplePickerSheet
        visible={adding}
        onClose={() => setAdding(false)}
        testID="mute"
        title={t("muted.dialog.title")}
        description={t("muted.dialog.lead")}
        from="everybody"
        taken={users.map(({ user }) => user?.id ?? "")}
        confirmLabel={t("muted.mute")}
        loading={mute.isPending}
        onConfirm={(picked) => (picked.length > 0 ? mute.mutate(picked) : setAdding(false))}
      />
    </View>
  );
}

function MutedUserRow({ entry }: { entry: notify.MutedUser }) {
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const user = entry.user;
  if (!user) return null;

  const unmute = () => {
    setBusy(true);
    unmuteUser(queryClient, user.id)
      .then(
        (done) =>
          done && say(NOTIFICATIONS_ANSWERS, "muted.toast.unmuted", { name: nameOf({ user }) }),
      )
      .catch((error) => toast.error(errorMessage(error, { namespace: "notifications" })))
      .finally(() => setBusy(false));
  };

  return (
    <MutedUserRowBody user={user} mutedAt={toMillis(entry.mutedAt)} busy={busy} onUnmute={unmute} />
  );
}

function MutedUserRowBody({
  user,
  mutedAt,
  busy,
  onUnmute,
}: {
  user: common.UserSummary;
  mutedAt: number;
  busy: boolean;
  onUnmute(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("notifications");
  const now = useNow();
  return (
    <UserRow
      testID={`muted-user-${user.handle}`}
      user={user}
      outlined
      note={t("muted.since", { when: ageOrDay(i18n, mutedAt, now) })}
    >
      <Button
        testID={`unmute-${user.handle}`}
        size="sm"
        variant="secondary"
        loading={busy}
        accessibilityLabel={t("muted.unmuteOf", { name: nameOf({ user }) })}
        onPress={onUnmute}
      >
        {t("muted.unmute")}
      </Button>
    </UserRow>
  );
}
