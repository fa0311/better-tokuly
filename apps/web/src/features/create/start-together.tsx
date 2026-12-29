import { FROM_GROUP, START_IDS, type StartKind, TOGETHER_KINDS } from "@tokuly/core/spaces";
import { Users } from "lucide-react";
import { useState } from "react";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { Dialog } from "#/components/ui/dialog";
import { Notice } from "#/components/ui/notice";
import { NewTogetherGroup } from "#/features/chat/group-form";
import { NewRoomFields } from "#/features/school/room-form";
import { SpaceFields } from "#/features/spaces/space-form";
import { NewPartyFields } from "#/features/video/party/party-form";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import type { Starting } from "./start";

const EMOJI = Object.fromEntries(TOGETHER_KINDS.map(({ id, emoji }) => [id, emoji]));

/**
 * The one form that starts being together: what to do first (talk, hang out, study or watch), then
 * what that kind needs. What was written for one kind stays when another is looked at.
 */
export function StartTogether({
  starting,
  onOpenChange,
}: {
  starting: Starting | undefined;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("spaces");
  return (
    <Dialog
      open={starting !== undefined}
      onOpenChange={onOpenChange}
      title={t("start.title")}
      // One height for every kind: the kinds stay where they are when another is chosen.
      className="h-[92dvh] sm:h-[min(46rem,92dvh)] sm:w-[min(34rem,calc(100vw-2rem))]"
    >
      {starting && <Kinds starting={starting} onDone={() => onOpenChange(false)} />}
    </Dialog>
  );
}

function Kinds({ starting, onDone }: { starting: Starting; onDone(): void }) {
  const { t } = useTranslation("spaces");
  const [kind, setKind] = useState(starting.kind);
  const [seen, setSeen] = useState([starting.kind]);
  const { invited, later, party, group } = starting;
  const kinds: readonly StartKind[] = group ? FROM_GROUP : START_IDS;
  const forms = {
    room: () => <SpaceFields schedule={later} invited={invited} onDone={onDone} />,
    hangout: () => <NewTogetherGroup invited={invited} onDone={onDone} />,
    study: () => <NewRoomFields invited={invited} group={group} onDone={onDone} />,
    party: () => <NewPartyFields of={party} group={group} onDone={onDone} />,
  } satisfies Record<StartKind, () => React.ReactNode>;
  return (
    <div className="flex flex-col gap-5" data-testid="start-together">
      <ChoiceGroup
        label={t("start.kind")}
        value={kind}
        onChange={(next: StartKind) => {
          setKind(next);
          setSeen((before) => (before.includes(next) ? before : [...before, next]));
        }}
        className={cn("grid gap-2", group ? "grid-cols-2" : "grid-cols-4")}
      >
        {kinds.map((id) => (
          <Choice
            key={id}
            value={id}
            data-testid={`start-${id}`}
            className={(checked) =>
              cn(
                "flex h-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 text-sm font-black",
                checked
                  ? "border-ink bg-brand text-on-brand"
                  : "border-line bg-surface text-ink-soft hover:border-ink-faint",
              )
            }
          >
            <span className="text-2xl leading-none" aria-hidden>
              {EMOJI[id]}
            </span>
            {t(`start.kinds.${id}`)}
          </Choice>
        ))}
      </ChoiceGroup>
      {group && (
        <Notice icon={<Users />} data-testid="start-from-group">
          {t("start.fromGroup", { name: group.name })}
        </Notice>
      )}
      {seen.map((id) => (
        <div key={id} hidden={id !== kind}>
          {forms[id]()}
        </div>
      ))}
    </div>
  );
}
