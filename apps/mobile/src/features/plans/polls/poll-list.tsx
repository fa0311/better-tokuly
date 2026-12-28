import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { NotRead, notRead } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useTheme } from "#/lib/theme";
import { usePlanZone, usePolls } from "../data";
import { PollCard } from "./poll-card";

/** The viewer's date polls, open ones first, and the way to a new one. */
export function PollList() {
  const { t } = useTranslation(["plans", "mobile"]);
  const { colors } = useTheme();
  const zone = usePlanZone();
  const list = usePolls();
  return (
    <View testID="poll-list" className="gap-3">
      <Button
        testID="polls-new"
        icon={<Plus size={18} color={colors["on-brand"]} />}
        onPress={() => router.push("/plans/polls/new")}
      >
        {t("plans:poll.new")}
      </Button>
      {notRead(list.paging) ? (
        <NotRead query={list.paging} compact />
      ) : list.polls?.length ? (
        <>
          {list.polls.map((poll) => (
            <PollCard key={poll.id} poll={poll} zone={zone} />
          ))}
          {list.paging.hasNextPage && (
            <Button
              variant="secondary"
              block
              loading={list.paging.isFetchingNextPage}
              onPress={() => void list.paging.fetchNextPage()}
            >
              {t("mobile:plans.more")}
            </Button>
          )}
        </>
      ) : (
        <Nothing of="datePolls" />
      )}
    </View>
  );
}
