import { Link } from "@tanstack/react-router";
import type { ActionId, Offers, Slot } from "@tokuly/core/actions";
import { Ellipsis } from "lucide-react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { toast } from "sonner";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { useFormatDistance } from "#/features/settings/preferences";
import { cn } from "#/lib/cn";
import { namespacesOf } from "#/lib/i18n";
import { useTranslation } from "#/lib/use-translation";
import { ActionIcon } from "./action-icon";
import { useOpenPath } from "./open-path";

/** What an action without an address does here; a list is a choice first (the ways to share). */
export type ActionRuns = Partial<Record<ActionId, (() => void) | MenuAction[]>>;

/** The strings of the slots' names and reasons, which are other features' words. */
export const namespacesOfSlots = (slots: readonly Slot[]) => [
  "common",
  ...namespacesOf(slots.flatMap(({ label, dimmed }) => (dimmed ? [label, dimmed.key] : [label]))),
];

/** Why a slot is refused right now, in words. */
export function useReason(slots: readonly Slot[]): (slot: Slot) => string | undefined {
  const { t } = useTranslation(namespacesOfSlots(slots));
  const formatDistance = useFormatDistance();
  return ({ dimmed }) =>
    dimmed && t(dimmed.key, { distance: formatDistance(dimmed.distanceMeters ?? 0) });
}

/** What is behind a "more", as the entries of a `Menu`; a list of ways (to share) stands in it open. */
export function useSlotMenu(slots: readonly Slot[], runs: ActionRuns): MenuAction[] {
  const { t } = useTranslation(namespacesOfSlots(slots));
  const reasonOf = useReason(slots);
  const openPath = useOpenPath();
  return slots.flatMap((slot): MenuAction[] => {
    const run = runs[slot.id];
    const reason = reasonOf(slot);
    if (!reason && Array.isArray(run)) return run;
    return [
      {
        id: slot.id,
        label: t(slot.label),
        icon: <ActionIcon name={slot.icon} />,
        refused: reason,
        onSelect: () => {
          if (reason) toast(reason);
          else if (slot.path) openPath(slot.path);
          else if (typeof run === "function") run();
        },
      },
    ];
  });
}

const TILE =
  "pressable sticker-sm flex h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-center text-[11px] leading-tight font-black";

/**
 * What `offers` of `@tokuly/core/actions` gives a card: four tiles a row, the last one 「もっと」
 * when there are more than fit. A dimmed tile stays where it is and says why when it is pressed.
 */
export function ActionTiles({
  offers: { front, more },
  about,
  runs,
}: {
  offers: Offers;
  /** What they are done with, the heading of 「もっと」 on a phone. */
  about: string;
  runs: ActionRuns;
}) {
  const { t } = useTranslation(namespacesOfSlots([...front, ...more]));
  const reasonOf = useReason(front);

  const tile = (slot: Slot, index: number) => {
    const run = runs[slot.id];
    const reason = reasonOf(slot);
    const look = {
      icon: <ActionIcon name={slot.icon} className="size-5" />,
      label: t(slot.label),
      className: index === 0 ? "bg-brand text-on-brand" : "bg-surface",
    };
    if (reason)
      return (
        <Tile
          key={slot.id}
          {...look}
          aria-disabled
          aria-description={reason}
          className={cn(look.className, "opacity-55")}
          onClick={() => toast(reason)}
        />
      );
    if (slot.path)
      return (
        <Link key={slot.id} {...linkTo(slot.path)} className={cn(TILE, look.className)}>
          {look.icon}
          <TileLabel>{look.label}</TileLabel>
        </Link>
      );
    if (Array.isArray(run))
      return <Menu key={slot.id} title={look.label} actions={run} trigger={<Tile {...look} />} />;
    return <Tile key={slot.id} {...look} onClick={run} />;
  };

  return (
    <div className="grid grid-cols-4 gap-2" data-testid="action-tiles">
      {front.map(tile)}
      {more.length > 0 && (
        <MoreTile about={about} slots={more} runs={runs} label={t("common:actions.more")} />
      )}
    </div>
  );
}

function MoreTile({
  about,
  slots,
  runs,
  label,
}: {
  about: string;
  slots: Slot[];
  runs: ActionRuns;
  label: string;
}) {
  return (
    <Menu
      title={about}
      actions={useSlotMenu(slots, runs)}
      trigger={<Tile icon={<Ellipsis className="size-5" />} label={label} className="bg-surface" />}
    />
  );
}

function Tile({
  icon,
  label,
  className,
  ...button
}: { icon: ReactNode; label: string } & ComponentPropsWithRef<"button">) {
  return (
    <button type="button" {...button} className={cn(TILE, className)}>
      {icon}
      <TileLabel>{label}</TileLabel>
    </button>
  );
}

/** A line of its own even before its words are there: they are other features', and may load later. */
function TileLabel({ children }: { children: string }) {
  return <span className="min-h-[1lh] max-w-full truncate">{children}</span>;
}

/** A model's path for `Link`, which takes the query apart from the address. */
function linkTo(path: string) {
  const [to = "", query = ""] = path.split("?");
  return { to, search: Object.fromEntries(new URLSearchParams(query)) };
}
