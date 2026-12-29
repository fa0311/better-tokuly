import { useQuery } from "@tanstack/react-query";
import { friendQueries } from "@tokuly/core/friends";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { UserRow } from "#/components/identity";
import { NotRead, notRead, Spinner } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { FriendRowActions } from "./actions";
import { friendClient } from "./data";

/** 親友 on the page of groups, as the web's: the friends the server ranks, closest first, then the starred ones. */
export function BestFriendsPart() {
  const { t } = useTranslation("circles");
  const best = useQuery(friendQueries.best(friendClient));
  return (
    <>
      <Text className="px-1 text-sm leading-5 text-ink-soft">{t("best.lead")}</Text>
      {notRead(best) ? (
        <NotRead query={best} loading={<Spinner />} />
      ) : best.data.length === 0 ? (
        <Nothing of="bestFriends" />
      ) : (
        <View testID="best-friends" className="overflow-hidden rounded-card bg-surface">
          {best.data.map((friend) => (
            <UserRow key={friend.user?.id} user={friend.user} nickname={friend.nickname}>
              {friend.favorite && <Text>⭐</Text>}
              {friend.user && <FriendRowActions friend={friend} user={friend.user} />}
            </UserRow>
          ))}
        </View>
      )}
    </>
  );
}
