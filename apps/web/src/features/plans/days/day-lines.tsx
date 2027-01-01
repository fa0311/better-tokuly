import { Link } from "@tanstack/react-router";
import type { DayLine, DayMark } from "@tokuly/core/plans";
import { Pin, Repeat, Users } from "lucide-react";
import { Avatar } from "#/components/ui/avatar";
import { takesFocus } from "#/components/ui/focus-place";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

const MARKS = { yearly: Repeat, pinned: Pin, shared: Users } satisfies Record<DayMark, unknown>;

/**
 * あと◯日: the days that are counted to, one line each, in one card: the page's list and a
 * profile's card. Each line opens the thing itself.
 */
export function DayLines({ lines, testId }: { lines: readonly DayLine[]; testId: string }) {
  return (
    <ul ref={takesFocus} className="rounded-card bg-surface p-1.5" data-testid={testId}>
      {lines.map((line) => (
        <li key={line.key}>
          {line.path ? (
            <Link
              to={line.path}
              className={cn(LINE, "hover:bg-surface-2")}
              data-testid="day-line"
              data-kind={line.kind}
            >
              <DayLineBody line={line} />
            </Link>
          ) : (
            <div className={LINE} data-testid="day-line" data-kind={line.kind}>
              <DayLineBody line={line} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

const LINE = "flex min-h-16 items-center gap-3 rounded-2xl px-2.5 py-2";

function DayLineBody({ line }: { line: DayLine }) {
  const { t } = useTranslation("plans");
  const { count, state, person } = line;
  return (
    <>
      <span className="relative shrink-0">
        <span
          className={cn(
            "grid size-11 place-items-center rounded-2xl border-2 border-ink text-2xl",
            line.passed ? "bg-surface-2" : line.tint,
          )}
          aria-hidden
        >
          {line.emoji}
        </span>
        {person && <Avatar user={person} size="xs" className="absolute -right-1.5 -bottom-1.5" />}
      </span>
      <span className={cn("min-w-0 flex-1", line.passed && "text-ink-soft")}>
        <span className="flex items-center gap-1.5">
          <span className="line-clamp-2 font-black break-words">{line.title}</span>
          {line.marks.map((mark) => {
            const Icon = MARKS[mark];
            return (
              <Icon
                key={mark}
                className="size-3.5 shrink-0 text-ink-soft"
                aria-label={t(`countdown.${mark}`)}
              />
            );
          })}
        </span>
        <span className="line-clamp-2 text-sm break-words text-ink-soft">{line.detail}</span>
      </span>
      {count ? (
        <span
          className={cn(
            "flex shrink-0 items-baseline gap-1 font-black",
            line.passed && "text-ink-soft",
          )}
        >
          {count.lead && <span className="text-xs">{count.lead}</span>}
          <span className="text-2xl leading-none tabular-nums">{count.number}</span>
          {count.unit && <span className="text-xs">{count.unit}</span>}
        </span>
      ) : (
        state && <span className="max-w-32 shrink-0 text-end text-sm font-black">{state}</span>
      )}
    </>
  );
}
