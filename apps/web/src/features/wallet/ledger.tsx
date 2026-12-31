import { Link, type LinkProps } from "@tanstack/react-router";
import { toDate, toMillis, type wallet } from "@tokuly/api";
import { dayHeading, formatDate, groupByDay } from "@tokuly/core/format";
import { drawn } from "@tokuly/core/icons";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import {
  ENTRY_ICON_SHAPES,
  type EntryLink,
  entryFacts,
  entryKindKey,
  entryLinks,
  entryLook,
  entryTitle,
} from "@tokuly/core/wallet";
import { createLucideIcon } from "lucide-react";
import { useState } from "react";
import { UserLink, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Coins } from "#/components/ui/coins";
import { Dialog } from "#/components/ui/dialog";
import { Fact, Facts } from "#/components/ui/facts";
import { Row } from "#/components/ui/row";
import { cn } from "#/lib/cn";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { StatusChip } from "./parts";

const ENTRY_ICONS = drawn(createLucideIcon, ENTRY_ICON_SHAPES);

/** A signed amount; gains sit on a lime pill so they stand out without relying on colour alone. */
function Delta({ amount }: { amount: bigint }) {
  return (
    <Coins
      amount={amount}
      signed
      className={cn(amount > 0n && "rounded-full bg-lime py-0.5 pr-2 pl-1 text-[#17122b]")}
    />
  );
}

/** One movement in a history list. */
export function LedgerRow({
  entry,
  when,
  onOpen,
}: {
  entry: wallet.LedgerEntry /** Show the time of day (lists grouped by day) or how long ago. */;
  when: "time" | "age";
  onOpen(): void;
}) {
  const { t, i18n } = useTranslation("wallet");
  const { icon, tint } = entryLook(entry);
  const Icon = ENTRY_ICONS[icon];
  const created = toDate(entry.createdAt);
  const time =
    when === "age"
      ? compactAge(i18n, toMillis(entry.createdAt))
      : formatDate(i18n.language, created, "time");

  return (
    <Row
      onClick={onOpen}
      leading={
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink ",
            tint === "plain" ? "bg-surface-3 text-ink" : `${TINT_CLASS[tint]} text-[#17122b]`,
          )}
        >
          <Icon className="size-5" />
        </span>
      }
      title={
        <span className={cn(entry.refunded && "text-ink-soft line-through")}>
          {entryTitle(entry, t)}
        </span>
      }
      twoLines
      below={
        // Who it was with when there is someone; otherwise what kind of movement it was, which is read whole.
        entry.counterpart ? (
          <span className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-soft">
            <Avatar user={entry.counterpart} size="xs" />
            <span className="truncate">
              <UserName user={entry.counterpart} link={false} />
            </span>
            <span aria-hidden>·</span>
            <span className="shrink-0">{time}</span>
          </span>
        ) : (
          <span className="mt-0.5 text-sm text-ink-soft">
            {t(entryKindKey(entry))} · <span className="whitespace-nowrap">{time}</span>
          </span>
        )
      }
      trailing={
        <span className="flex shrink-0 flex-col items-end gap-1">
          {entry.coinsDelta !== 0n && <Delta amount={entry.coinsDelta} />}
          {entry.earningsDelta !== 0n && (
            <>
              <Delta amount={entry.earningsDelta} />
              <span className="text-[11px] leading-none font-black text-ink-soft">
                {t("ledger.earnings")}
              </span>
            </>
          )}
          {entry.refunded && <StatusChip tone="neutral">{t("ledger.refunded")}</StatusChip>}
        </span>
      }
    />
  );
}

/** Where a movement leads (`entryLinks`). */
const LINK_TO: Record<EntryLink["to"], (id: string) => LinkProps> = {
  purchase: (purchaseId) => ({ to: "/wallet/purchases/$purchaseId", params: { purchaseId } }),
  payout: (payoutId) => ({ to: "/wallet/payouts/$payoutId", params: { payoutId } }),
  pack: (packId) => ({ to: "/stamps/$packId", params: { packId } }),
  app: (appId) => ({ to: "/miniapps/$appId/about", params: { appId } }),
};

/** Everything about one movement. */
function EntryDialog({
  entry,
  open,
  onOpenChange,
  links,
}: {
  entry: wallet.LedgerEntry;
  open: boolean;
  onOpenChange(open: boolean): void;
  links: boolean;
}) {
  const { t, i18n } = useTranslation("wallet");

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={entryTitle(entry, t)}
      description={t(entryKindKey(entry))}
    >
      <Facts>
        {entry.counterpart && (
          <Fact label={t("entry.with")}>
            <UserLink
              user={entry.counterpart}
              className="inline-flex max-w-full items-center gap-2 underline decoration-2 underline-offset-2"
            >
              <Avatar user={entry.counterpart} size="xs" />
              <span className="truncate">
                <UserName user={entry.counterpart} link={false} />
              </span>
            </UserLink>
          </Fact>
        )}
        {entryFacts(entry, { t, language: i18n.language }).map((fact) => (
          <Fact key={fact.label} label={fact.label} stack={fact.kind === "id"}>
            {fact.kind === "coins" ? (
              <Coins amount={fact.coins} signed={fact.signed} />
            ) : fact.kind === "time" ? (
              formatDate(i18n.language, toDate(fact.at), "dateTimeSeconds")
            ) : fact.kind === "id" ? (
              <span className="break-all font-mono text-xs font-normal text-ink-soft">
                {fact.text}
              </span>
            ) : (
              <span className="break-all">{fact.text}</span>
            )}
          </Fact>
        ))}
      </Facts>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 empty:hidden">
        {entryLinks(entry)
          .filter(({ to }) => links || (to !== "purchase" && to !== "payout"))
          .map(({ to, id, label }) => (
            <Link
              key={to}
              {...LINK_TO[to](id)}
              className="font-bold text-brand underline decoration-2 underline-offset-2"
            >
              {t(label)}
            </Link>
          ))}
      </div>
    </Dialog>
  );
}

/** "今日" / "昨日" / a date, for the headings of a history grouped by day. */
function dayLabel(date: Date | undefined, language: string, t: (key: string) => string): string {
  return date
    ? dayHeading(date, language, { today: t("ledger.today"), yesterday: t("ledger.yesterday") })
    : "";
}

/**
 * A list of movements, newest first; tapping one opens its details.
 * `grouped` adds day headings (full histories); without it rows carry their
 * own age (short "recent" lists).
 */
export function LedgerList({
  entries,
  grouped,
  links = true,
}: {
  entries: wallet.LedgerEntry[];
  grouped?: boolean /** Link to the viewer's own purchases and payouts (off in staff views of someone else). */;
  links?: boolean;
}) {
  const { t, i18n } = useTranslation("wallet");
  const [selected, setSelected] = useState<wallet.LedgerEntry | null>(null);
  const [open, setOpen] = useState(false);
  const show = (entry: wallet.LedgerEntry) => {
    setSelected(entry);
    setOpen(true);
  };

  return (
    <>
      {grouped ? (
        groupByDay(entries, (entry) => toDate(entry.createdAt)).map((group) => (
          <section key={group.day} aria-label={dayLabel(group.date, i18n.language, t)}>
            <Heading level={4} className="px-3 pt-4 pb-1">
              {dayLabel(group.date, i18n.language, t)}
            </Heading>
            <ul>
              {group.items.map((entry) => (
                <li key={entry.id}>
                  <LedgerRow entry={entry} when="time" onOpen={() => show(entry)} />
                </li>
              ))}
            </ul>
          </section>
        ))
      ) : (
        <ul>
          {entries.map((entry) => (
            <li key={entry.id}>
              <LedgerRow entry={entry} when="age" onOpen={() => show(entry)} />
            </li>
          ))}
        </ul>
      )}
      {selected && (
        <EntryDialog entry={selected} open={open} onOpenChange={setOpen} links={links} />
      )}
    </>
  );
}
