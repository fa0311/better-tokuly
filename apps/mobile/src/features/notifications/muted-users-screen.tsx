import { FlashList } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import type { common, notify } from "@tokuly/api";
import { VolumeX } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserRow, useNameOf } from "#/components/identity";
import { loadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { unmuteUser, useMutedUsers } from "./preferences";

/** People whose notifications never arrive, each with a way back. */
export function MutedUsersScreen() {
  const { t } = useTranslation("notifications");
  const { colors } = useTheme();
  const query = useMutedUsers();
  const refresh = usePullRefresh(() => query.refetch());
  const users = query.data?.pages.flatMap((page) => page.users) ?? [];

  return (
    <View className="flex-1 bg-bg" testID="muted-users-screen">
      <Text className="px-4 pt-3 pb-1 text-sm text-ink-soft">{t("muted.lead")}</Text>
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
          ListEmptyComponent={
            <View className="flex-row items-center gap-2 px-4 py-5">
              <VolumeX size={16} color={colors["ink-faint"]} />
              <Text className="text-sm text-ink-faint">{t("muted.empty")}</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

function MutedUserRow({ entry }: { entry: notify.MutedUser }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("notifications");
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const user = entry.user;
  if (!user) return null;

  const unmute = () => {
    setBusy(true);
    unmuteUser(queryClient, user.id)
      .then((done) => done && toast(t("muted.toast.unmuted", { name: nameOf({ user }) })))
      .catch((error) => toast.error(errorMessage(error, { namespace: "notifications" })))
      .finally(() => setBusy(false));
  };

  return <MutedUserRowBody user={user} busy={busy} onUnmute={unmute} />;
}

function MutedUserRowBody({
  user,
  busy,
  onUnmute,
}: {
  user: common.UserSummary;
  busy: boolean;
  onUnmute(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("notifications");
  return (
    <UserRow testID={`muted-user-${user.handle}`} user={user}>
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
