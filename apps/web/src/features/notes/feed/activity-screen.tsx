import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { ReportsList } from "#/features/engagement";
import { useTranslation } from "#/lib/use-translation";
import { ActivityCardView } from "./activity-card";
import type { ActivityTab } from "./activity-search";
import { useFriendsActivity } from "./api";
import { RowsSkeleton } from "./my-log";

/**
 * What the viewer's friends have been doing, and the reports the viewer filed. Their own log is a
 * kind of ふりかえり (`#/features/lookback`).
 */
export function ActivityScreen({
  tab,
  onTabChange,
}: {
  tab: ActivityTab;
  onTabChange(tab: ActivityTab): void;
}) {
  const { t } = useTranslation("notes");
  return (
    <Page title={t("common:nav.notes")} section="notes" oneColumn>
      <Tabs<ActivityTab>
        className="mb-4"
        value={tab}
        onChange={onTabChange}
        items={[
          { value: "friends", label: t("activity.tabs.friends") },
          { value: "reports", label: t("activity.tabs.reports") },
        ]}
      />
      {tab === "friends" ? <FriendsLog /> : <ReportsList />}
    </Page>
  );
}

function FriendsLog() {
  const query = useFriendsActivity("");
  const cards = query.data?.pages.flatMap((page) => page.cards) ?? [];
  if (notRead(query))
    return (
      <NotRead
        query={query}
        loading={
          <Held>
            <RowsSkeleton />
          </Held>
        }
      />
    );
  if (cards.length === 0) return <Nothing of="friendsActivity" />;
  return (
    <div className="flex flex-col gap-2.5">
      {cards.map(
        (card) => card.activity && <ActivityCardView key={card.activity.id} card={card} />,
      )}
      <LoadMore query={query} showEnd />
    </div>
  );
}
