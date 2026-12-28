import type { common } from "@tokuly/api";
import { Check, ChevronDown } from "lucide-react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Menu } from "#/components/ui/menu";

/** Someone the next message can be from: oneself, a channel of one's own, the group one manages. */
export interface Speaker {
  id: string;
  user?: common.UserSummary;
  channel?: common.ChannelSummary;
  /** How it is offered; its name, unless said otherwise. */
  label?: string;
}

/** The line above the field where the room lets one choose who the next message is from. */
export function SpeakerChoice({
  title,
  speakers,
  value,
  onChange,
}: {
  title: string;
  speakers: Speaker[];
  value: string;
  onChange(id: string): void;
}) {
  const nameOf = useNameOf();
  const labelOf = (speaker: Speaker) => speaker.label ?? nameOf(speaker);
  const chosen = speakers.find(({ id }) => id === value) ?? speakers[0];
  if (!chosen) return null;
  return (
    <div className="flex px-3 pt-2">
      <Menu
        title={title}
        align="start"
        actions={speakers.map((speaker) => ({
          id: speaker.id,
          label: labelOf(speaker),
          icon:
            speaker === chosen ? (
              <Check />
            ) : (
              <Avatar user={speaker.user} channel={speaker.channel} size="xs" />
            ),
          onSelect: () => onChange(speaker.id),
        }))}
        trigger={
          <button
            type="button"
            aria-label={title}
            title={title}
            className="flex min-h-9 max-w-full items-center gap-1.5 rounded-full bg-surface-2 py-1 pr-2.5 pl-1.5 text-xs font-bold hover:bg-surface-3"
            data-testid="post-as"
          >
            <Avatar user={chosen.user} channel={chosen.channel} size="xs" />
            <span className="truncate">{labelOf(chosen)}</span>
            <ChevronDown className="size-3.5 shrink-0" />
          </button>
        }
      />
    </div>
  );
}
