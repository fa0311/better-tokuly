import { FlashList } from "@shopify/flash-list";
import { toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { purchasePrice } from "@tokuly/core/wallet";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { LoadMore, loadMore } from "#/components/load-more";
import { NotRead, notRead, Row } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { usePurchases } from "./data";
import { coinText } from "./parts";
import { PurchaseStatusChip } from "./purchase-progress";

/**
 * `/wallet/purchases`: every attempt to buy coins, newest first, with its
 * state as the server has it. A purchase opens its own screen (paying,
 * checking, cancelling).
 */
export function PurchasesScreen() {
  const { t, i18n } = useTranslation("wallet");
  const list = usePurchases();
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <FlashList
        testID="wallet-purchases-list"
        data={list.purchases}
        keyExtractor={(purchase) => purchase.id}
        contentContainerStyle={{ paddingBottom: 48 }}
        onEndReached={() => loadMore(list)}
        renderItem={({ item: purchase }) => (
          <Row
            testID={`wallet-purchase-${purchase.id}`}
            link={`/wallet/purchases/${purchase.id}`}
            title={coinText(purchase.coins + purchase.bonusCoins)}
            note={`${formatDate(i18n.language, toDate(purchase.createdAt), "dateTime")} · ${purchasePrice(purchase, i18n.language, t)}`}
            trailing={<PurchaseStatusChip purchase={purchase} />}
          />
        )}
        ListEmptyComponent={
          notRead(list) ? <NotRead query={list} namespace="wallet" /> : <Nothing of="purchases" />
        }
        ListFooterComponent={<LoadMore query={list} />}
      />
    </SafeAreaView>
  );
}
