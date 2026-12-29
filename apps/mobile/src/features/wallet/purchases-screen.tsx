import { FlashList } from "@shopify/flash-list";
import { toDate, wallet } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { formatMoney } from "@tokuly/core/wallet";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LoadMore, loadMore } from "#/components/load-more";
import { NotRead, notRead, Row } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useTheme } from "#/lib/theme";
import { usePurchases } from "./data";
import { coinText } from "./parts";

/** `wallet:` key of a purchase's state (its last segment names the state in test IDs). */
function statusKey(status: wallet.PurchaseStatus): string {
  switch (status) {
    case wallet.PurchaseStatus.COMPLETED:
      return "purchase.status.completed";
    case wallet.PurchaseStatus.FAILED:
      return "purchase.status.failed";
    case wallet.PurchaseStatus.CANCELLED:
      return "purchase.status.cancelled";
    case wallet.PurchaseStatus.EXPIRED:
      return "purchase.status.expired";
    default:
      return "purchase.status.pending";
  }
}

/**
 * `/wallet/purchases`: every attempt to buy coins, newest first, with its
 * state as the server has it. A purchase opens its own screen (paying,
 * checking, cancelling).
 */
export function PurchasesScreen() {
  const { t, i18n } = useTranslation("wallet");
  const { colors } = useTheme();
  const list = usePurchases();
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <FlashList
        testID="wallet-purchases-list"
        data={list.purchases}
        keyExtractor={(purchase) => purchase.id}
        contentContainerStyle={{ paddingBottom: 48 }}
        onEndReached={() => loadMore(list)}
        renderItem={({ item: purchase }) => {
          const pending = purchase.status === wallet.PurchaseStatus.PENDING;
          const done = purchase.status === wallet.PurchaseStatus.COMPLETED;
          return (
            <Row
              testID={`wallet-purchase-${purchase.id}`}
              link={`/wallet/purchases/${purchase.id}`}
              title={coinText(purchase.coins + purchase.bonusCoins)}
              note={`${formatMoney(purchase.priceMinor, purchase.currency, i18n.language)} · ${formatDate(i18n.language, toDate(purchase.createdAt), "dateTime")}`}
              trailing={
                <Text
                  testID={`wallet-purchase-${statusKey(purchase.status).split(".").pop()}`}
                  className="overflow-hidden rounded-full px-2.5 py-1 text-xs font-black"
                  style={{
                    backgroundColor: done
                      ? colors.lime
                      : pending
                        ? colors.sun
                        : colors["surface-2"],
                    color: done || pending ? "#17122b" : colors["ink-soft"],
                  }}
                >
                  {t(`wallet:${statusKey(purchase.status)}`)}
                </Text>
              }
            />
          );
        }}
        ListEmptyComponent={
          notRead(list) ? <NotRead query={list} namespace="wallet" /> : <Nothing of="purchases" />
        }
        ListFooterComponent={<LoadMore query={list} />}
      />
    </SafeAreaView>
  );
}
