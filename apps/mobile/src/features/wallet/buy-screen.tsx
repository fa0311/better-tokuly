import { errorReason, toMillis, wallet } from "@tokuly/api";
import { compactDuration } from "@tokuly/core/format";
import {
  coinPile,
  DEVELOPMENT_PROVIDER,
  fitsLimit,
  formatCoins,
  formatMoney,
  packageAgreed,
  packageBadge,
  packageYen,
  providerName,
  shopProvider,
} from "@tokuly/core/wallet";
import { randomUUID } from "expo-crypto";
import { router, Stack } from "expo-router";
import { ReceiptText } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { Fact, Facts } from "#/components/facts";
import { FitText } from "#/components/fit-text";
import { HeldBack, HeldScope, useHeld } from "#/components/held";
import { EmptyState, NotRead, notRead, Page, Row, Section } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { Tabs } from "#/components/tabs";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { useStartPurchase } from "./actions";
import { coinsInHeader } from "./balance-pill";
import { usePackages, usePurchase, useSpendingLimit } from "./data";
import { coinText, LimitRow } from "./parts";
import { DevelopmentNote, PurchaseProgress } from "./purchase-progress";

/**
 * `/wallet/buy`: the coin shop. The packages on sale as cards, the month's
 * spending limit (a package past what is left cannot be bought), the
 * provider to pay with when the server offers several, and the purchase
 * itself in a sheet.
 */
export function BuyScreen() {
  const packages = usePackages();
  return (
    <Page testID="wallet-buy-screen" refresh={() => packages.refetch()}>
      <Stack.Screen options={coinsInHeader} />
      <HeldScope>
        <Shop />
      </HeldScope>
    </Page>
  );
}

function Shop() {
  const { t } = useTranslation(["wallet", "common"]);
  const { colors } = useTheme();
  const packages = usePackages();
  useHeld(packages);
  // Unread is quiet: the row over the packages says it, and the server decides at the purchase.
  const { data: limit } = useSpendingLimit();
  /** The provider the buyer picked; the server's first one until they choose. */
  const [chosen, setChosen] = useState<string | null>(null);
  /** The package being bought, with a count that makes every attempt a new sheet (and key). */
  const [buying, setBuying] = useState<{ pkg: wallet.CoinPackage; attempt: number } | null>(null);

  const providers = packages.data?.providers ?? [];
  const provider = shopProvider(providers, chosen);
  const buy = (pkg: wallet.CoinPackage) =>
    setBuying((previous) => ({ pkg, attempt: (previous?.attempt ?? 0) + 1 }));

  return (
    <>
      {notRead(packages) ? (
        <NotRead query={packages} namespace="wallet" />
      ) : providers.length === 0 ? (
        <EmptyState emoji="🏪" title={t("shop.closed")} body={t("shop.closedBody")} />
      ) : (
        <>
          <Text className="px-1 text-sm font-bold text-ink-soft">{t("shop.lead")}</Text>
          <LimitRow />
          <HeldBack className="gap-4">
            {providers.length > 1 && (
              <View className="gap-2">
                <Text className="px-1 text-sm font-black text-ink-soft">{t("shop.payWith")}</Text>
                <Tabs
                  testID="wallet-buy-providers"
                  value={provider}
                  onChange={setChosen}
                  items={providers.map((name) => ({ value: name, label: providerName(name, t) }))}
                />
              </View>
            )}
            {provider === DEVELOPMENT_PROVIDER && <DevelopmentNote />}
            {packages.data.packages.length > 0 ? (
              <View className="-mx-1.5 flex-row flex-wrap pt-1.5">
                {packages.data.packages.map((pkg) => (
                  <View key={pkg.id} className="w-1/2 p-1.5">
                    <PackageCard
                      pkg={pkg}
                      overLimit={!fitsLimit(limit ?? undefined, packageYen(pkg))}
                      onBuy={() => buy(pkg)}
                    />
                  </View>
                ))}
              </View>
            ) : (
              <EmptyState emoji="📦" title={t("shop.empty")} body={t("shop.emptyBody")} />
            )}
          </HeldBack>
        </>
      )}

      <HeldBack>
        <Section>
          <Row
            testID="wallet-buy-purchases"
            leading={<ReceiptText size={20} color={colors.ink} />}
            title={t("shop.purchases")}
            onPress={() => router.push("/wallet/purchases")}
          />
        </Section>
      </HeldBack>

      {buying && (
        <PurchaseSheet
          key={`${buying.pkg.id}-${buying.attempt}`}
          pkg={buying.pkg}
          provider={provider}
          onClose={() => setBuying(null)}
          onRetry={buy}
        />
      )}
    </>
  );
}

/**
 * One package on the shelf; the whole card is the buy button. Past what is
 * left of the month's spending limit it cannot be bought (the server would
 * refuse it), and says so.
 */
function PackageCard({
  pkg,
  overLimit,
  onBuy,
}: {
  pkg: wallet.CoinPackage;
  overLimit: boolean;
  onBuy(): void;
}) {
  const { t, i18n } = useTranslation("wallet");
  const { colors } = useTheme();
  const badge = packageBadge(pkg);
  const endsAt = toMillis(pkg.availableUntil);
  const price = formatMoney(pkg.priceMinor, pkg.currency, i18n.language);
  return (
    <Pressable
      testID={`wallet-package-${pkg.id}`}
      accessibilityRole="button"
      accessibilityLabel={t("shop.packageLabel", {
        coins: formatCoins(pkg.coins + pkg.bonusCoins),
        price,
      })}
      disabled={overLimit}
      onPress={onBuy}
      className="min-h-52 grow items-center gap-2 rounded-card bg-surface px-3 pt-6 pb-3"
      style={[sticker(colors), overLimit && { opacity: 0.6 }]}
    >
      {badge && (
        // Drawn by hand: a sticker over the edge of the card.
        <Text
          className="absolute -top-3 overflow-hidden rounded-full px-3 py-0.5 text-xs font-black"
          style={[
            { backgroundColor: colors[badge.tint], color: INK_ON_BRIGHT },
            sticker(colors, "sm"),
          ]}
        >
          {t(badge.key)}
        </Text>
      )}
      <FitText className="text-3xl" accessibilityElementsHidden size={30} smallest={18}>
        {"🪙".repeat(coinPile(pkg.coins))}
      </FitText>
      <Text className="text-2xl font-black text-ink">{formatCoins(pkg.coins)}</Text>
      {pkg.bonusCoins > 0n ? (
        <Chip tone="lime">{t("shop.bonus", { coins: formatCoins(pkg.bonusCoins) })}</Chip>
      ) : (
        <View className="h-6" />
      )}
      {endsAt > 0 && (
        <Text className="text-xs font-bold text-ink-soft">
          {t("shop.endsIn", {
            time: compactDuration(i18n.language, Math.max(0, endsAt - Date.now())),
          })}
        </Text>
      )}
      <View
        className={`mt-auto h-10 w-full items-center justify-center rounded-full ${overLimit ? "bg-surface-2" : "bg-brand"}`}
      >
        <Text className={`font-black ${overLimit ? "text-ink-soft" : "text-on-brand"}`}>
          {overLimit ? t("limit.overLimit") : price}
        </Text>
      </View>
    </Pressable>
  );
}

/**
 * Buying one package: a confirmation, then the purchase wherever the
 * provider takes it. Mounted fresh for every attempt, which also gives each
 * attempt its own idempotency key (a retry after a lost answer returns the
 * same purchase instead of charging twice).
 */
function PurchaseSheet({
  pkg: opened,
  provider,
  onClose,
  onRetry,
}: {
  pkg: wallet.CoinPackage;
  provider: string;
  onClose(): void;
  onRetry(pkg: wallet.CoinPackage): void;
}) {
  const { t, i18n } = useTranslation(["wallet", "common"]);
  // What this confirmation is for, whatever the shop says since: a retried tap asks for the same purchase.
  const offerOf = (shown: wallet.CoinPackage) => ({ pkg: shown, key: randomUUID() });
  const [{ pkg, key }, setOffer] = useState(() => offerOf(opened));
  const [purchaseId, setPurchaseId] = useState("");
  // Set at the tap itself: two taps before the next render both see `isPending` false.
  const sending = useRef(false);
  const purchase = usePurchase(purchaseId).data;
  const start = useStartPurchase(
    (started) => setPurchaseId(started.id),
    // The package as it is now takes the old one's place, and is agreed to anew.
    (now) => setOffer(offerOf(now)),
    (message) => toast.error(message),
  );
  const development = provider === DEVELOPMENT_PROVIDER;
  const price = formatMoney(pkg.priceMinor, pkg.currency, i18n.language);
  const settled = purchase && purchase.status !== wallet.PurchaseStatus.PENDING;

  return (
    <Sheet visible onClose={onClose} dismissible={!start.isPending} testID="wallet-purchase-sheet">
      <View className="gap-4 px-3 pt-2 pb-4">
        <Heading centered>{t("shop.dialog.title")}</Heading>
        {purchase ? (
          <PurchaseProgress
            purchase={purchase}
            celebrate
            footer={
              purchase.status === wallet.PurchaseStatus.COMPLETED ? (
                <Button testID="wallet-purchase-done" block onPress={onClose}>
                  {t("common:actions.done")}
                </Button>
              ) : settled ? (
                <Button testID="wallet-purchase-retry" block onPress={() => onRetry(pkg)}>
                  {t("purchase.actions.retry")}
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            <Text className="text-center text-sm text-ink-soft">{t("shop.dialog.lead")}</Text>
            <View className="rounded-2xl bg-surface-2 px-4">
              <Facts>
                <Fact label={t("shop.dialog.coins")}>{coinText(pkg.coins)}</Fact>
                <Fact label={t("shop.dialog.bonus")}>{coinText(pkg.bonusCoins, true)}</Fact>
                <Fact label={t("shop.dialog.total")}>{coinText(pkg.coins + pkg.bonusCoins)}</Fact>
                <Fact label={t("shop.dialog.price")}>
                  {development ? (
                    <Text className="min-w-0 flex-1 text-right font-bold text-ink">
                      <Text className="text-ink-soft line-through">{price}</Text>
                      {`  ${t("shop.dialog.free")}`}
                    </Text>
                  ) : (
                    price
                  )}
                </Fact>
                <Fact label={t("shop.dialog.provider")}>{providerName(provider, t)}</Fact>
              </Facts>
            </View>
            {development && <DevelopmentNote />}
            <FormError testID="wallet-purchase-repriced">
              {errorReason(start.error) === "PRICE_CHANGED" ? t("errors:PRICE_CHANGED") : undefined}
            </FormError>
            <View className="flex-row gap-2">
              <View className="flex-1">
                <Button
                  testID="wallet-purchase-dismiss"
                  variant="ghost"
                  block
                  disabled={start.isPending}
                  onPress={onClose}
                >
                  {t("common:actions.cancel")}
                </Button>
              </View>
              <View className="flex-[2]">
                <Button
                  testID="wallet-purchase-confirm"
                  block
                  loading={start.isPending}
                  onPress={() => {
                    // One request at a time; a second tap while it is out would repeat it.
                    if (sending.current) return;
                    sending.current = true;
                    start.mutate(
                      { ...packageAgreed(pkg), provider, idempotencyKey: key },
                      { onSettled: () => (sending.current = false) },
                    );
                  }}
                >
                  {t(development ? "shop.dialog.confirmDevelopment" : "shop.dialog.confirm")}
                </Button>
              </View>
            </View>
          </>
        )}
      </View>
    </Sheet>
  );
}
