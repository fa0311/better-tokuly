import type { video } from "@tokuly/api";
import { UserFace, UserName } from "#/components/identity";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { selectStudioChannel } from "./channel-selection";

function optionStyle(active: boolean) {
  return cn(
    "flex h-11 shrink-0 items-center gap-2 rounded-full border-2 text-sm font-bold",
    active
      ? "border-ink bg-surface shadow-pop-sm"
      : "border-line bg-surface text-ink-soft hover:text-ink",
  );
}

export function ChannelPicker({
  channels,
  selectedId,
  onSelect = selectStudioChannel,
  allLabel,
  className,
}: {
  channels: readonly Pick<video.Channel, "summary">[];
  selectedId: string | undefined;
  onSelect?(channelId: string): void;
  allLabel?: string;
  className?: string;
}) {
  const { t } = useTranslation("video");
  if (channels.length < 2) return null;
  return (
    <fieldset
      className={cn("scrollbar-none -mx-4 flex min-w-0 gap-2 overflow-x-auto px-4 pb-1", className)}
    >
      <legend className="sr-only">{t("studio.channelPicker")}</legend>
      {allLabel && (
        <button
          type="button"
          aria-pressed={selectedId === ""}
          onClick={() => onSelect("")}
          className={cn(optionStyle(selectedId === ""), "px-4")}
        >
          {allLabel}
        </button>
      )}
      {channels.map(({ summary }) => {
        if (!summary) return null;
        const active = summary.id === selectedId;
        return (
          <button
            key={summary.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(summary.id)}
            className={cn(optionStyle(active), "py-1 pr-4 pl-1.5")}
          >
            {/* Own layout, not UserRow or UserByline: a pill in a row of channel choices, not a list row. */}
            <UserFace channel={summary} link={false} size="sm" />
            <UserName channel={summary} link={false} className="max-w-32" />
          </button>
        );
      })}
    </fieldset>
  );
}
