import type { video } from "@tokuly/api";
import { UserFace, UserName } from "#/components/identity";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { selectStudioChannel } from "./channel-selection";

/** Which of one's channels the page is about; nothing with only one. */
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
  /** With it the first choice is all of them, as `""`. */
  allLabel?: string;
  className?: string;
}) {
  const { t } = useTranslation("video");
  if (channels.length < 2) return null;
  return (
    <ChoiceChips<string>
      label={t("studio.channelPicker")}
      className={cn("-mx-4 min-w-0 px-4 pb-1", className)}
      value={selectedId}
      onChange={onSelect}
      options={[
        ...(allLabel ? [{ value: "", label: allLabel }] : []),
        ...channels.flatMap(({ summary }) =>
          summary
            ? [
                {
                  value: summary.id,
                  label: (
                    <>
                      {/* Own layout, not UserRow or UserByline: a chip in a row of channel choices, not a list row. */}
                      <UserFace channel={summary} link={false} size="xs" />
                      <UserName channel={summary} link={false} className="max-w-32" />
                    </>
                  ),
                },
              ]
            : [],
        ),
      ]}
    />
  );
}
