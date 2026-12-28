import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { errorReason, type stamp } from "@tokuly/api";
import { unreadBecause } from "@tokuly/core/query";
import { patchPack, refreshHoldings, stampKeys, stampQueries } from "@tokuly/core/stamps";
import { STAMPS_ANSWERS } from "@tokuly/core/stamps/answers";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Coins } from "#/components/ui/coins";
import { Dialog } from "#/components/ui/dialog";
import { FormError } from "#/components/ui/form";
import { NotRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { useBalance } from "#/features/wallet";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { libraryClient, storeClient } from "./api";
import { PackCover, PackMaker } from "./parts";

/**
 * Asks before spending coins on a paid pack: shows the price next to the
 * balance and what will be left, and sends people who are short to the
 * wallet instead. Mount it fresh each time it is opened: it keeps the price it opened with until the
 * server says another one.
 */
export function PurchaseDialog({
  pack,
  open,
  onOpenChange,
}: {
  pack: stamp.PackSummary;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("stamps");
  const queryClient = useQueryClient();
  // Kept current by the wallet: coins bought in another tab show up here on their own.
  const { coins, read: balance, refresh: refreshBalance } = useBalance();
  const balanceFailed = unreadBecause(balance) === "failed";
  const navigate = useNavigate();
  // The price this confirmation is for, whatever the store says since.
  const [offered, setOffered] = useState(pack.price);
  const price = BigInt(offered);
  const short = coins !== undefined && coins < price ? price - coins : 0n;

  const purchase = useMutation({
    mutationFn: () => libraryClient().purchasePack({ packId: pack.id, expectedPrice: offered }),
    onSuccess: (response) => {
      const bought = response.pack;
      if (bought) patchPack(queryClient, bought.id, () => bought);
      say(STAMPS_ANSWERS, "toast.purchased", { name: pack.name });
      onOpenChange(false);
      return Promise.all([refreshHoldings(queryClient), refreshBalance()]);
    },
    onError: async (error) => {
      void refreshBalance();
      if (errorReason(error) !== "PRICE_CHANGED")
        return void toast.error(errorMessage(error, { namespace: "stamps" }));
      // The new price takes the old one's place, and is agreed to anew.
      const now = await queryClient
        .fetchQuery({ ...stampQueries.pack(storeClient, pack.id), staleTime: 0 })
        .catch(() => undefined);
      if (now?.summary) setOffered(now.summary.price);
      void queryClient.invalidateQueries({ queryKey: stampKeys.all });
    },
  });
  const wrong =
    short > 0n
      ? t("purchase.short", { count: Number(short) })
      : errorReason(purchase.error) === "PRICE_CHANGED"
        ? t("errors:PRICE_CHANGED")
        : undefined;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !purchase.isPending && onOpenChange(next)}
      title={t("purchase.title")}
      description={t("purchase.lead")}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={purchase.isPending}>
            {t("purchase.cancel")}
          </Button>
          <Button
            onClick={() => (short > 0n ? void navigate({ to: "/wallet/buy" }) : purchase.mutate())}
            loading={purchase.isPending}
            disabled={coins === undefined}
            labels={[t("purchase.confirm"), t("purchase.topUp")]}
          >
            {t(short > 0n ? "purchase.topUp" : "purchase.confirm")}
          </Button>
        </>
      }
    >
      <div className="flex items-center gap-3">
        <PackCover pack={pack} className="size-16 shrink-0" />
        <div className="min-w-0">
          <p className="truncate text-lg font-black">{pack.name}</p>
          <PackMaker pack={pack} className="text-sm" />
        </div>
      </div>

      <dl className="mt-5 flex flex-col gap-2.5 rounded-2xl bg-surface-2 p-4 font-bold">
        <div className="flex items-center justify-between">
          <dt className="text-ink-soft">{t("purchase.price")}</dt>
          <dd data-testid="purchase-price">
            <Coins amount={price} />
          </dd>
        </div>
        {!balanceFailed && (
          <>
            <div className="flex items-center justify-between">
              <dt className="text-ink-soft">{t("purchase.balance")}</dt>
              <dd data-testid="purchase-balance" className="flex h-6.5 items-center">
                {coins === undefined ? (
                  <Skeleton className="h-6.5 w-16" />
                ) : (
                  <Coins amount={coins} />
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t-2 border-line pt-2.5">
              <dt className="text-ink-soft">{t("purchase.after")}</dt>
              <dd data-testid="purchase-after" className="flex h-6.5 items-center">
                {coins === undefined ? (
                  <Skeleton className="h-6.5 w-16" />
                ) : short > 0n ? (
                  "－"
                ) : (
                  <Coins amount={coins - price} />
                )}
              </dd>
            </div>
          </>
        )}
      </dl>
      {balanceFailed && <NotRead compact query={balance} />}

      <div className="mt-4">
        <FormError data-testid="purchase-wrong" error={wrong} />
      </div>
    </Dialog>
  );
}
