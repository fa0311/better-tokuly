import { FlashList } from "@shopify/flash-list";
import { toDate, type wallet } from "@tokuly/api";
import { dayHeading, groupByDay } from "@tokuly/core/format";
import { LEDGER_ACCOUNTS, LEDGER_FILTERS, type LedgerFilter } from "@tokuly/core/wallet";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChoiceChips } from "#/components/choice-chips";
import { LoadMore, loadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useLedger } from "./data";
import { EntryRow, EntrySheet } from "./parts";

/** `/wallet/history`: every movement of the coins and earnings, newest first, by day. */
export function HistoryScreen() {
  const { t, i18n } = useTranslation("wallet");
  const [filter, setFilter] = useState<LedgerFilter>("all");
  const ledger = useLedger(LEDGER_ACCOUNTS[filter]);
  const [open, setOpen] = useState<wallet.LedgerEntry | null>(null);
  const now = new Date();
  const days = groupByDay(ledger.entries, (entry) => toDate(entry.createdAt));

  const dayLabel = (date: Date | undefined) =>
    date
      ? dayHeading(
          date,
          i18n.language,
          { today: t("ledger.today"), yesterday: t("ledger.yesterday") },
          now,
        )
      : "";

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <View className="px-4 pt-4 pb-2">
        <ChoiceChips
          label={t("common:choose.show")}
          testID="wallet-history-filter"
          value={filter}
          onChange={setFilter}
          options={LEDGER_FILTERS.map((value) => ({
            value,
            label: t(`history.filters.${value}`),
          }))}
        />
      </View>
      <FlashList
        testID="wallet-history-list"
        data={days}
        keyExtractor={(day) => day.day}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 48 }}
        ItemSeparatorComponent={() => <View className="h-4" />}
        onEndReached={() => loadMore(ledger)}
        renderItem={({ item: day }) => (
          <View className="gap-2">
            <Text testID="wallet-history-day" className="px-1 text-xs font-black text-ink-soft">
              {dayLabel(day.date)}
            </Text>
            <View className="overflow-hidden rounded-card bg-surface">
              {day.items.map((entry) => (
                <EntryRow key={entry.id} entry={entry} when="time" onPress={() => setOpen(entry)} />
              ))}
            </View>
          </View>
        )}
        ListEmptyComponent={
          notRead(ledger) ? (
            <NotRead query={ledger} namespace="wallet" />
          ) : filter === "earnings" ? (
            <Nothing of="earnings" />
          ) : (
            <Nothing of="coinHistory" runs={{ bonus: router.back }} />
          )
        }
        ListFooterComponent={<LoadMore query={ledger} />}
      />
      <EntrySheet entry={open} onClose={() => setOpen(null)} />
    </SafeAreaView>
  );
}
