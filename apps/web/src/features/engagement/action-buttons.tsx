import type { Slot } from "@tokuly/core/actions";
import { Button } from "#/components/ui/button";
import { Menu } from "#/components/ui/menu";
import { HeaderButton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { explain } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { ActionIcon } from "./action-icon";
import { type ActionRuns, namespacesOfSlots, useReason } from "./action-tiles";
import { useOpenPath } from "./open-path";

/*
 * Imported from this file, not through the feature's index: the map, the heaviest page, draws tiles.
 */

/**
 * What stands in front on a surface with room for icons only (the bar of a conversation, a row of
 * a list, beside a profile's main action): a round button each, named for a screen reader and
 * under the pointer. Refused for now, a button stays where it is, dimmed, and says why.
 */
export function ActionButtons({
  slots,
  runs,
  raised,
  hidden,
}: {
  slots: readonly Slot[];
  runs: ActionRuns;
  /** On the page beside other buttons, not in a bar. */
  raised?: boolean;
  /** Whether they are offered is not known yet: their room is kept. */
  hidden?: boolean;
}) {
  const { t } = useTranslation(namespacesOfSlots(slots));
  const reasonOf = useReason(slots);
  const openPath = useOpenPath();
  return slots.map((slot) => {
    const run = runs[slot.id];
    const reason = reasonOf(slot);
    const look = {
      label: t(slot.label),
      tone: "soft" as const,
      className: cn(raised && "pressable sticker-sm bg-surface", hidden && "invisible"),
      "data-testid": `action-${slot.id}`,
      children: <ActionIcon name={slot.icon} className="size-5" />,
    };
    if (reason)
      return (
        <HeaderButton
          key={slot.id}
          {...look}
          aria-disabled
          aria-description={reason}
          className={cn(look.className, "opacity-55")}
          onClick={() => explain(reason)}
        />
      );
    if (Array.isArray(run))
      return (
        <Menu key={slot.id} title={look.label} actions={run} trigger={<HeaderButton {...look} />} />
      );
    const { path } = slot;
    return <HeaderButton key={slot.id} {...look} onClick={path ? () => openPath(path) : run} />;
  });
}

/** The first action of a page about something, as its one main button: named, and as wide as its box. */
export function ActionMain({ slot, runs }: { slot: Slot; runs: ActionRuns }) {
  const { t } = useTranslation(namespacesOfSlots([slot]));
  const reason = useReason([slot])(slot);
  const openPath = useOpenPath();
  const run = runs[slot.id];
  return (
    <Button
      data-testid={`main-${slot.id}`}
      icon={<ActionIcon name={slot.icon} className="size-4" />}
      aria-disabled={reason ? true : undefined}
      aria-description={reason}
      className={reason && "opacity-55"}
      onClick={() => {
        if (reason) explain(reason);
        else if (slot.path) openPath(slot.path);
        else if (typeof run === "function") run();
      }}
    >
      {t(slot.label)}
    </Button>
  );
}
