import { FlashList } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { UserFace, UserHandle, UserName, useNameOf } from "#/components/identity";
import { loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { usePullRefresh } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { unblockUser, useBlockedUsers } from "./data";

/** The people you blocked, most recent first, each with "unblock". */
export function BlockedUsersScreen() {
  const { t } = useTranslation("settings");
  const query = useBlockedUsers();
  const refresh = usePullRefresh(() => query.refetch());
  const users = query.data?.pages.flatMap((page) => page.users) ?? [];

  return (
    <View className="flex-1 bg-bg" testID="blocked-users-screen">
      <Text className="px-4 pt-3 pb-1 text-sm text-ink-soft">{t("privacy.blocked.lead")}</Text>
      {notRead(query) ? (
        <NotRead query={query} />
      ) : (
        <FlashList
          data={users}
          keyExtractor={(user) => user.id}
          renderItem={({ item }) => <BlockedUserRow user={item} />}
          onEndReached={() => loadMore(query)}
          onRefresh={refresh.onRefresh}
          refreshing={refresh.refreshing}
          ListEmptyComponent={
            <EmptyState
              emoji="🕊️"
              title={t("privacy.blocked.empty")}
              body={t("privacy.blocked.emptyBody")}
            />
          }
        />
      )}
    </View>
  );
}

function BlockedUserRow({ user }: { user: common.UserSummary }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("settings");
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  const unblock = () => {
    void confirm({
      title: t("privacy.blocked.unblockTitle", { name: nameOf({ user }) }),
      description: t("privacy.blocked.unblockBody"),
      confirmLabel: t("privacy.blocked.unblock"),
      onConfirm: () => {
        setBusy(true);
        unblockUser(queryClient, user.id)
          .then(
            (done) =>
              done &&
              say(SETTINGS_ANSWERS, "privacy.blocked.unblocked", { name: nameOf({ user }) }),
          )
          .catch((error) => toast.error(errorMessage(error, { namespace: "settings" })))
          .finally(() => setBusy(false));
      },
    });
  };

  return (
    <View
      testID={`blocked-user-${user.handle}`}
      className="flex-row items-center gap-3 border-b border-line bg-surface px-4 py-3"
    >
      <UserFace link={false} user={user} size="md" />
      <View className="min-w-0 flex-1">
        <UserName link={false} user={user} />
        <UserHandle user={user} className="font-bold text-ink-soft" />
      </View>
      <Button
        testID={`unblock-${user.handle}`}
        size="sm"
        variant="secondary"
        loading={busy}
        onPress={unblock}
      >
        {t("privacy.blocked.unblock")}
      </Button>
    </View>
  );
}
