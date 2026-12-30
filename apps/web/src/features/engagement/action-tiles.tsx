import { Link, type LinkProps } from "@tanstack/react-router";
import type { ActionId, Offers, Slot } from "@tokuly/core/actions";
import { Ellipsis } from "lucide-react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { FitText } from "#/components/ui/fit-text";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { useFormatDistance } from "#/features/settings/preferences";
import { cn } from "#/lib/cn";
import { namespacesOf } from "#/lib/i18n";
import { explain } from "#/lib/say";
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
        checked: slot.on,
        danger: slot.id === "delete",
        onSelect: () => {
          if (reason) explain(reason);
          else if (slot.path) openPath(slot.path);
          else if (typeof run === "function") run();
        },
      },
    ];
  });
}

const TILE =
  "pressable sticker-sm flex h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-0.5 text-center text-[11px] leading-tight font-black";

/**
 * What `offers` of `@tokuly/core/actions` gives a card: four tiles a row, the last one 「もっと」
 * when there are more than fit. One that is on (a saved place) is filled. A dimmed tile stays where it is and says why when it is pressed.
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
      className: slot.on
        ? "bg-lime text-[#17122b]"
        : index === 0
          ? "bg-brand text-on-brand"
          : "bg-surface",
    };
    if (reason)
      return (
        <Tile
          key={slot.id}
          {...look}
          aria-disabled
          aria-description={reason}
          className={cn(look.className, "opacity-55")}
          onClick={() => explain(reason)}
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
    return <Tile key={slot.id} {...look} aria-pressed={slot.on} onClick={run} />;
  };

  return (
    <div className="grid min-h-16 grid-cols-4 gap-2" data-testid="action-tiles">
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

// Its own ink: in a message of one's own the text around it is white.
const PILL =
  "flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-full border-2 border-line bg-surface px-4 text-sm text-ink font-black hover:bg-surface-2";

/**
 * The same slots at the foot of one line of a list: the first as a button with its name, the rest
 * behind 「もっと見る」. Without a slot in front the row still takes its height, so a list keeps its
 * shape.
 */
export function ActionRow({
  offers: { front, more },
  about,
  runs,
  className,
}: {
  offers: Offers;
  about: string;
  runs: ActionRuns;
  className?: string;
}) {
  const { t, ready } = useTranslation(namespacesOfSlots(front));
  const reasonOf = useReason(front);
  const rest = useSlotMenu(more, runs);
  const pill = (slot: Slot) => {
    const run = runs[slot.id];
    const reason = reasonOf(slot);
    const face = (
      <>
        <ActionIcon name={slot.icon} className="size-4 shrink-0" />
        <span className="min-h-[1lh] truncate">{t(slot.label)}</span>
      </>
    );
    if (reason)
      return (
        <button
          key={slot.id}
          type="button"
          aria-disabled
          aria-description={reason}
          onClick={() => explain(reason)}
          className={cn(PILL, "opacity-55")}
        >
          {face}
        </button>
      );
    if (slot.path)
      return (
        <Link key={slot.id} {...linkTo(slot.path)} className={PILL}>
          {face}
        </Link>
      );
    const button = (
      <button
        key={slot.id}
        type="button"
        onClick={typeof run === "function" ? run : undefined}
        className={PILL}
      >
        {face}
      </button>
    );
    return Array.isArray(run) ? (
      <Menu key={slot.id} title={t(slot.label)} actions={run} trigger={button} align="start" />
    ) : (
      button
    );
  };
  return (
    <div className={cn("flex h-11 items-center gap-2", className)} data-testid="action-row">
      {/* A button without its name yet would widen when the name comes. */}
      {ready && front.map(pill)}
      {rest.length > 0 && (
        <Menu
          title={about}
          actions={rest}
          trigger={
            <button
              type="button"
              aria-label={t("common:actions.more")}
              className={cn(PILL, "ml-auto w-11 shrink-0 px-0")}
            >
              <Ellipsis className="size-5" />
            </button>
          }
        />
      )}
    </div>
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
  return (
    <FitText as="span" wraps smallest={9} className="min-h-[1lh] w-full">
      {children}
    </FitText>
  );
}

/** A model's path for `Link`, which takes the query apart from the address. */
export function linkTo(path: string): LinkProps {
  const [to = "", query = ""] = path.split("?");
  return { to: to as LinkProps["to"], search: Object.fromEntries(new URLSearchParams(query)) };
}
