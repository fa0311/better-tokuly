import { formatCoins } from "@tokuly/core/wallet";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text } from "react-native";
import { useBalance } from "./data";
import { coinText } from "./parts";

/** To the finger it is 44 high. */
const REACH = { top: 4, bottom: 4, left: 4, right: 4 };

/**
 * The coins at hand in the header of a page where they are earned or spent, as on the web: a tap opens the wallet.
 * It stays current on its own, and has its place before they are read.
 *
 *   <Stack.Screen options={coinsInHeader} />
 */
function BalancePill() {
  const { t } = useTranslation("wallet");
  // Unread is quiet: the pill is a way to the wallet, which says it and has the other try.
  const coins = useBalance().data?.coins;
  return (
    <Pressable
      testID="balance-pill"
      accessibilityRole="link"
      accessibilityLabel={
        coins === undefined
          ? t("pill.open")
          : t("pill.label", { count: Number(coins), coins: formatCoins(coins) })
      }
      hitSlop={REACH}
      onPress={() => router.push("/wallet")}
      className="h-[36px] min-w-[72px] items-center justify-center rounded-full bg-surface-2 px-3 active:bg-surface-3"
    >
      <Text className="text-sm font-black text-ink">
        {coins === undefined ? "🪙 –" : coinText(coins)}
      </Text>
    </Pressable>
  );
}

/** A page with the coins in its header. */
export const coinsInHeader = { headerRight: () => <BalancePill /> };
