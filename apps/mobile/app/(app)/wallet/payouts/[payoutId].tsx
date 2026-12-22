import { useLocalSearchParams } from "expo-router";
import { PayoutScreen } from "#/features/wallet/payout-screen";

export default function WalletPayout() {
  const { payoutId } = useLocalSearchParams<{ payoutId: string }>();
  return <PayoutScreen payoutId={payoutId} />;
}
