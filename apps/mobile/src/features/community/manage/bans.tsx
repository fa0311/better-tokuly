import { useQueryClient } from "@tanstack/react-query";
import { community, toMillis } from "@tokuly/api";
import { communityKeys, dropFromList } from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserRow, useNameOf } from "#/components/identity";
import { Notice } from "#/components/notice";
import { RowBlock } from "#/components/page";
import { say } from "#/lib/say";
import { itemsOf, NS, useBans } from "../data";
import { useWhen } from "../parts";
import { StaffList } from "./list";
import { useStaffWrite } from "./write";

/** Bans in force, newest first; lifting one lets the person join again. */
export function BansSection({ community: c }: { community: community.Community }) {
  const nameOf = useNameOf();
  const { t } = useTranslation(NS);
  const when = useWhen();
  const queryClient = useQueryClient();
  const bans = useBans(c.id);
  const lift = useStaffWrite(
    `bans-${c.id}`,
    (account, userId: string) =>
      account.api
        .service(community.CommunityModerationService)
        .unbanMember({ communityId: c.id, userId }),
    (_, userId) => {
      dropFromList<community.Ban>(
        queryClient,
        communityKeys.bans(c.id),
        (ban) => ban.user?.id === userId,
      );
      say(COMMUNITY_ANSWERS, "manage.bans.lifted");
    },
    { once: true },
  );
  return (
    <>
      <Notice>{t("manage.bans.hint")}</Notice>
      <StaffList
        testID="bans"
        query={bans}
        rows={itemsOf(bans.data)}
        empty={{ emoji: "🕊️", title: t("manage.bans.empty") }}
      >
        {(ban) => (
          <RowBlock card key={ban.user?.id} testID={`ban-${ban.user?.handle}`}>
            <UserRow user={ban.user}>
              <Button
                testID="ban-lift"
                size="sm"
                variant="secondary"
                loading={lift.isPending && lift.asked === ban.user?.id}
                disabled={lift.isPending}
                onPress={() => ban.user && lift.write(ban.user.id)}
              >
                {t("manage.bans.lift")}
              </Button>
            </UserRow>
            <View className="gap-1 px-4 pb-4">
              <Text className="text-sm text-ink">{ban.reason}</Text>
              <Text className="text-xs text-ink-faint">
                {[
                  ban.expiresAt
                    ? t("ban.until", { time: when(toMillis(ban.expiresAt)) })
                    : t("ban.forever"),
                  ban.bannedBy && t("manage.bans.by", { name: nameOf({ user: ban.bannedBy }) }),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            </View>
          </RowBlock>
        )}
      </StaffList>
    </>
  );
}
