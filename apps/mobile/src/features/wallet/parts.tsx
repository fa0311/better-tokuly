import { toDate, toMillis, type wallet } from "@tokuly/api";
import { compactAge, formatDate } from "@tokuly/core/format";
import { drawn } from "@tokuly/core/icons";
import {
  ENTRY_ICON_SHAPES,
  entryKindKey,
  entryLook,
  formatCoins,
  limitSummary,
  parseMemo,
} from "@tokuly/core/wallet";
import { router } from "expo-router";
import { createLucideIcon, ShieldCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Fact, Facts } from "#/components/facts";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { NotRead, Row, Section } from "#/components/page";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { useSpendingLimit } from "./data";

/** A coin amount as the app writes it: the coin, then the number (`signed`: with + or −). */
export function coinText(amount: bigint, signed = false): string {
  const sign = signed ? (amount > 0n ? "+" : amount < 0n ? "−" : "") : "";
  return `🪙 ${sign}${formatCoins(amount < 0n ? -amount : amount)}`;
}

const ENTRY_ICONS = drawn(createLucideIcon, ENTRY_ICON_SHAPES);

/** A signed change; gains sit on a lime pill so they stand out without relying on colour alone. */
function Delta({ amount, testID }: { amount: bigint; testID?: string }) {
  const gain = amount > 0n;
  return (
    <Text
      testID={testID}
      className={`text-sm font-black ${gain ? "overflow-hidden rounded-full bg-lime px-2 py-0.5" : "text-ink"}`}
      style={gain ? { color: INK_ON_BRIGHT } : undefined}
    >
      {coinText(amount, true)}
    </Text>
  );
}

/** One movement of a history list: what it was, with whom or what kind, when, and what it changed. */
export function EntryRow({
  entry,
  when,
  onPress,
}: {
  entry: wallet.LedgerEntry;
  /** The time of day (lists grouped by day) or how long ago. */
  when: "time" | "age";
  onPress(): void;
}) {
  const { t, i18n } = useTranslation("wallet");
  const { colors } = useTheme();
  const { icon, tint } = entryLook(entry);
  const Icon = ENTRY_ICONS[icon];
  const time =
    when === "age"
      ? compactAge(i18n, toMillis(entry.createdAt))
      : formatDate(i18n.language, toDate(entry.createdAt), "time");
  return (
    <Row
      testID={`wallet-entry-${entry.id}`}
      onPress={onPress}
      leads={false}
      leading={
        <View
          className="h-11 w-11 items-center justify-center rounded-2xl border-2 border-ink"
          style={{ backgroundColor: tint === "plain" ? colors["surface-3"] : colors[tint] }}
        >
          <Icon size={20} color={tint === "plain" ? colors.ink : INK_ON_BRIGHT} />
        </View>
      }
      title={
        <Text
          numberOfLines={2}
          className={`font-bold ${entry.refunded ? "text-ink-soft line-through" : "text-ink"}`}
        >
          {entry.description || t(entryKindKey(entry))}
        </Text>
      }
      below={
        <View className="flex-row items-center gap-1">
          {entry.counterpart ? (
            <UserName
              link={false}
              user={entry.counterpart}
              size="sm"
              className="font-normal text-ink-soft"
            />
          ) : (
            <Text numberOfLines={1} className="shrink text-sm text-ink-soft">
              {t(entryKindKey(entry))}
            </Text>
          )}
          <Text className="text-sm text-ink-soft">· {time}</Text>
        </View>
      }
      trailing={
        <View className="items-end gap-1">
          {entry.coinsDelta !== 0n && <Delta amount={entry.coinsDelta} />}
          {entry.earningsDelta !== 0n && (
            <>
              <Delta amount={entry.earningsDelta} />
              <Text className="text-[11px] font-black text-ink-soft">{t("ledger.earnings")}</Text>
            </>
          )}
          {entry.refunded && (
            <Text className="text-[11px] font-black text-ink-soft">{t("ledger.refunded")}</Text>
          )}
        </View>
      }
    />
  );
}

/** Memo fields holding an ID are for links, not for reading. */
const isReference = (key: string) => key === "id" || key.endsWith("_id");

/** Everything about one movement, rising from the bottom; the person it was with is one tap away. */
export function EntrySheet({
  entry,
  onClose,
}: {
  entry: wallet.LedgerEntry | null;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(["wallet", "common"]);
  if (!entry) return null;
  const created = toDate(entry.createdAt);
  const references = parseMemo(entry.memoJson);
  const memo = Object.entries(references).filter(([key]) => !isReference(key));
  // The platform fee comes out of what the recipient gets; the payer simply paid the amount.
  const showFee = entry.fee > 0n && entry.earningsDelta !== 0n;
  const counterpart = entry.counterpart;
  const facts: [string, string][] = [
    ...(entry.coinsDelta !== 0n
      ? [[t("entry.coins"), coinText(entry.coinsDelta, true)] as [string, string]]
      : []),
    ...(entry.earningsDelta !== 0n
      ? [[t("entry.earnings"), coinText(entry.earningsDelta, true)] as [string, string]]
      : []),
    ...(showFee
      ? [
          [t("entry.amount"), coinText(entry.amount)] as [string, string],
          [t("entry.fee"), coinText(-entry.fee, true)] as [string, string],
        ]
      : []),
    ...memo.map(([key, value]): [string, string] => [
      t(`memo.${key}`, { defaultValue: key }),
      value,
    ]),
    ...(created
      ? [
          [t("entry.when"), formatDate(i18n.language, created, "dateTimeSeconds")] as [
            string,
            string,
          ],
        ]
      : []),
    ...(entry.refunded ? [[t("entry.state"), t("ledger.refunded")] as [string, string]] : []),
    [t("entry.id"), entry.id],
  ];
  return (
    <ActionSheet
      visible
      title={entry.description || t(entryKindKey(entry))}
      onClose={onClose}
      actions={[
        ...(counterpart?.handle
          ? [
              {
                key: "wallet-entry-person",
                label: nameOf({ user: counterpart }),
                onPress: () => router.push(`/u/${counterpart.handle}`),
              },
            ]
          : []),
        ...(references.purchase_id
          ? [
              {
                key: "wallet-entry-purchase",
                label: t("entry.openPurchase"),
                onPress: () => router.push(`/wallet/purchases/${references.purchase_id}`),
              },
            ]
          : []),
        ...(references.payout_id
          ? [
              {
                key: "wallet-entry-payout",
                label: t("entry.openPayout"),
                onPress: () => router.push(`/wallet/payouts/${references.payout_id}`),
              },
            ]
          : []),
        ...(references.pack_id
          ? [
              {
                key: "wallet-entry-pack",
                label: t("entry.openPack"),
                onPress: () => router.push(`/stamps/${references.pack_id}`),
              },
            ]
          : []),
        ...(references.app_id
          ? [
              {
                key: "wallet-entry-app",
                label: t("entry.openApp"),
                onPress: () => router.push(`/miniapps/${references.app_id}/about`),
              },
            ]
          : []),
        { key: "wallet-entry-close", label: t("common:actions.close"), onPress: () => {} },
      ]}
    >
      <View testID="wallet-entry-sheet" className="mb-2 rounded-2xl bg-surface-2 px-4 py-1">
        {counterpart && (
          <View className="flex-row items-center gap-3 border-b border-line py-3">
            <UserFace link={false} user={counterpart} size="sm" />
            <Text className="flex-1 text-sm text-ink-soft">{t("entry.with")}</Text>
            <UserName link={false} user={counterpart} className="font-bold text-ink" />
          </View>
        )}
        <Facts>
          {facts.map(([label, value]) => (
            <Fact key={label} label={label} selectable>
              {value}
            </Fact>
          ))}
        </Facts>
      </View>
    </ActionSheet>
  );
}

/** What is left of the month's spending limit (「今月はあと ¥1,200 まで使えるよ」); the limit is set behind it. */
export function LimitRow() {
  const { t, i18n } = useTranslation("wallet");
  const { colors } = useTheme();
  const query = useSpendingLimit();
  const limit = query.data;
  if (query.isLoadingError) return <NotRead query={query} namespace="wallet" compact />;
  if (!limit) return null;
  const line = limitSummary(limit, i18n.language);
  return (
    <Section>
      <Row
        testID="wallet-limit"
        leading={<ShieldCheck size={20} color={colors.ink} />}
        title={t(line.key, line.values)}
        note={t("limit.change")}
        onPress={() => router.push("/wallet/limit")}
      />
    </Section>
  );
}
