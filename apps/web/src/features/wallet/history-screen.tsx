import { useInfiniteQuery } from "@tanstack/react-query";
import {
  LEDGER_ACCOUNTS,
  LEDGER_FILTERS,
  type LedgerFilter,
  uniqueById,
  walletQueries,
} from "@tokuly/core/wallet";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { PAGE_SIZE, walletClient } from "./api";
import { BalancePill } from "./balance-pill";
import { LedgerList } from "./ledger";

/** Every movement of the user's coins and earnings, newest first. */
export function HistoryScreen() {
  const { t } = useTranslation("wallet");
  const [filter, setFilter] = useVisitState<LedgerFilter>("wallet history", "all");
  const account = LEDGER_ACCOUNTS[filter];
  const query = useInfiniteQuery(walletQueries.ledger(walletClient, account, PAGE_SIZE));
  const entries = uniqueById(query.data?.pages.flatMap((page) => page.entries) ?? []);

  return (
    <Page title={t("history.title")} back="/wallet" actions={<BalancePill />}>
      <ChoiceChips<LedgerFilter>
        label={t("common:choose.show")}
        value={filter}
        onChange={setFilter}
        options={LEDGER_FILTERS.map((value) => ({
          value,
          label: t(`history.filters.${value}`),
        }))}
      />
      {notRead(query) ? (
        <NotRead
          query={query}
          namespace="wallet"
          loading={
            <div className="mt-4 flex flex-col gap-2">
              {[0, 1, 2, 3, 4].map((row) => (
                <Skeleton key={row} className="h-16" />
              ))}
            </div>
          }
        />
      ) : entries.length > 0 ? (
        <>
          <LedgerList entries={entries} grouped />
          <LoadMore query={query} showEnd />
        </>
      ) : filter === "earnings" ? (
        <Nothing of="earnings" />
      ) : (
        <Nothing of="coinHistory" />
      )}
    </Page>
  );
}
