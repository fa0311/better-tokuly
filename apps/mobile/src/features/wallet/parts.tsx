import { toDate, toMillis, type wallet } from "@tokuly/api";
import { compactAge, formatDate } from "@tokuly/core/format";
import { drawn } from "@tokuly/core/icons";
import {
  ENTRY_ICON_SHAPES,
  type EntryLink,
  entryFacts,
  entryKindKey,
  entryLinks,
  entryLook,
  entryTitle,
  formatCoins,
  limitSummary,
  type StateTone,
} from "@tokuly/core/wallet";
import { type Href, router } from "expo-router";
import { createLucideIcon, ShieldCheck } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Chip, type ChipTone } from "#/components/card";
import { Fact, Facts } from "#/components/facts";
import { useHeld } from "#/components/held";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { NotRead, Row, Section } from "#/components/page";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { useSpendingLimit } from "./data";

/** A coin amount as the app writes it: the coin, then the number (`signed`: with + or −). */
export function coinText(amount: bigint, signed = false): string {
  return `🪙 ${formatCoins(amount, signed)}`;
}

const STATE_TONES = {
  neutral: "quiet",
  wait: "sun",
  good: "lime",
  info: "sky",
  bad: "danger",
} as const satisfies Record<StateTone, ChipTone>;

/** A state label (pending, paid, rejected…). The word carries the meaning; the colour only helps scanning. */
export function StatusChip({
  testID,
  tone,
  children,
}: {
  testID: string;
  tone: StateTone;
  children: string;
}) {
  return (
    <Chip testID={testID} tone={STATE_TONES[tone]}>
      {children}
    </Chip>
  );
}

/** What a row is about, drawn on a tile. */
export function Tile({ tint, children }: { tint: string; children: ReactNode }) {
  return (
    <View
      className="h-11 w-11 items-center justify-center rounded-2xl border-2 border-ink"
      style={{ backgroundColor: tint }}
    >
      {children}
    </View>
  );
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
        <Tile tint={tint === "plain" ? colors["surface-3"] : colors[tint]}>
          <Icon size={20} color={tint === "plain" ? colors.ink : INK_ON_BRIGHT} />
        </Tile>
      }
      title={
        <Text className={`font-bold ${entry.refunded ? "text-ink-soft line-through" : "text-ink"}`}>
          {entryTitle(entry, t)}
        </Text>
      }
      below={
        // Who it was with when there is someone; otherwise what kind of movement it was, which is read whole.
        entry.counterpart ? (
          <View className="flex-row items-center gap-1">
            <UserName
              link={false}
              user={entry.counterpart}
              size="sm"
              className="font-normal text-ink-soft"
            />
            <Text className="text-sm text-ink-soft">· {time}</Text>
          </View>
        ) : (
          <Text className="text-sm text-ink-soft">
            {t(entryKindKey(entry))} · {time}
          </Text>
        )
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
            <StatusChip testID="wallet-entry-refunded" tone="neutral">
              {t("ledger.refunded")}
            </StatusChip>
          )}
        </View>
      }
    />
  );
}

/** Where a movement leads (`entryLinks`). */
const LINK_TO: Record<EntryLink["to"], (id: string) => Href> = {
  purchase: (id) => `/wallet/purchases/${id}`,
  payout: (id) => `/wallet/payouts/${id}`,
  pack: (id) => `/stamps/${id}`,
  app: (id) => `/miniapps/${id}/about`,
};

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
  const counterpart = entry.counterpart;
  return (
    <ActionSheet
      visible
      title={entryTitle(entry, t)}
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
        ...entryLinks(entry).map(({ to, id, label }) => ({
          key: `wallet-entry-${to}`,
          label: t(label),
          onPress: () => router.push(LINK_TO[to](id)),
        })),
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
          {entryFacts(entry, { t, language: i18n.language }).map((fact) => (
            <Fact key={fact.label} label={fact.label} selectable>
              {fact.kind === "coins"
                ? coinText(fact.coins, fact.signed)
                : fact.kind === "time"
                  ? formatDate(i18n.language, toDate(fact.at), "dateTimeSeconds")
                  : fact.text}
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
  useHeld(query);
  const limit = query.data;
  if (query.isLoadingError) return <NotRead query={query} namespace="wallet" compact />;
  if (!limit) return null;
  const line = limitSummary(limit, i18n.language);
  const reached = line.key === "limit.reached";
  return (
    <Section>
      <View className={reached ? "bg-sun" : ""}>
        <Row
          testID="wallet-limit"
          leading={
            <Tile tint={colors.lime}>
              <ShieldCheck size={20} color={INK_ON_BRIGHT} />
            </Tile>
          }
          title={
            <Text
              className="text-base font-bold text-ink"
              style={reached && { color: INK_ON_BRIGHT }}
            >
              {t(line.key, line.values)}
            </Text>
          }
          note={<Text style={reached && { color: INK_ON_BRIGHT }}>{t("limit.change")}</Text>}
          onPress={() => router.push("/wallet/limit")}
        />
      </View>
    </Section>
  );
}
