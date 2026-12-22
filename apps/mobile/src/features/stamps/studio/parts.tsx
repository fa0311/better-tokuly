import type { stamp } from "@tokuly/api";
import { statusKey } from "@tokuly/core/stamps";
import { formatCoins } from "@tokuly/core/wallet";
import { useTranslation } from "react-i18next";
import { Chip } from "#/components/card";
import { NS } from "../data";

/** Where a pack is on its way to the store. */
export function StatusChip({ status }: { status: stamp.PackStatus }) {
  const { t } = useTranslation(NS);
  return <Chip testID="pack-status-chip">{t(statusKey(status))}</Chip>;
}

/** An amount of coins inside a line. */
export const coins = (amount: bigint | number) => `🪙 ${formatCoins(BigInt(amount))}`;
