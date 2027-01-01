import { useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { refusedBy } from "@tokuly/core/actions";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { UserRow, useNameOf } from "#/components/identity";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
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
          ListFooterComponent={users.length ? <LoadMore query={query} /> : null}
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
      send: () => {
        setBusy(true);
        return unblockUser(queryClient, user.id)
          .then(
            (done) =>
              done &&
              say(SETTINGS_ANSWERS, "privacy.blocked.unblocked", { name: nameOf({ user }) }),
          )
          .catch(refusedBy((error) => toast.error(errorMessage(error, { namespace: "settings" }))))
          .finally(() => setBusy(false));
      },
    });
  };

  return (
    <UserRow testID={`blocked-user-${user.handle}`} user={user} outlined link={false}>
      <Button
        testID={`unblock-${user.handle}`}
        size="sm"
        variant="secondary"
        loading={busy}
        onPress={unblock}
      >
        {t("privacy.blocked.unblock")}
      </Button>
    </UserRow>
  );
}
