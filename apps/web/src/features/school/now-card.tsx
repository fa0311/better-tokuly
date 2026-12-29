import { Link } from "@tanstack/react-router";
import { toMillis } from "@tokuly/api";
import { formatMinute, rangeMark } from "@tokuly/core/format";
import { classWhen, currentClass, inkOn, untilText } from "@tokuly/core/school";
import { CalendarDays } from "lucide-react";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { useAccountNow } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useClassNow } from "./api";

/**
 * The class in progress and the next one, like a home-screen widget: the
 * subject in its colour, the room, and how long until the bell.
 */
export function ClassNowCard({ className }: { className?: string }) {
  const { t, i18n } = useTranslation("school");
  const read = useClassNow();
  const { data } = read;
  // The account's clock: "today" is theirs, wherever the device is.
  const { ms: now, date: today } = useAccountNow(15_000);
  const until = (ms: number) => untilText(i18n, ms);

  if (notRead(read))
    return (
      <NotRead
        query={read}
        namespace="school"
        loading={
          <Held>
            <Skeleton className={cn("h-36", className)} />
          </Held>
        }
        compact
      />
    );
  const current = currentClass(data, now);
  const next = data?.next;
  const color = current ? current.color || current.subject?.color || "#c6f24e" : undefined;

  return (
    <section
      aria-label={t("now.title")}
      className={cn("sticker overflow-hidden rounded-card bg-surface", className)}
    >
      {current ? (
        <div className="p-4" style={{ background: color, color: inkOn(color ?? "") }}>
          <p className="flex items-center gap-2 text-xs font-black">
            <span className="rounded-full bg-live px-2 py-0.5 text-white">{t("now.current")}</span>
            <span>
              {t("day.period", { period: current.period })} · {rangeMark(i18n.language)}
              {formatMinute(i18n.language, current.endMinute)}
            </span>
          </p>
          <p className="mt-1.5 truncate text-3xl font-black">
            {current.subject?.emoji} {current.subject?.name}
          </p>
          <p className="mt-0.5 flex items-center gap-2 text-sm font-bold">
            <span className="min-w-0 truncate">
              {[current.room, current.teacher].filter(Boolean).join(" · ") || " "}
            </span>
            <span className="ml-auto shrink-0">{until(toMillis(current.endsAt) - now)}</span>
          </p>
          <Progress from={toMillis(current.startsAt)} to={toMillis(current.endsAt)} now={now} />
        </div>
      ) : (
        <div className="p-4">
          <p className="text-xs font-black text-ink-soft">{t("now.title")}</p>
          <p className="mt-1 text-2xl font-black">
            {next ? (next.date === today ? t("now.break") : t("now.doneToday")) : t("now.nothing")}
          </p>
        </div>
      )}
      {next ? (
        // Drawn by hand: the next class, the foot of the card of the class that is on
        <div className="flex items-center gap-3 border-t-2 border-ink px-4 py-3">
          <span
            className="size-3 shrink-0 rounded-full border-2 border-ink"
            style={{ background: next.color || next.subject?.color }}
          />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-black text-ink-soft">{t("now.next")}</span>
            <span className="block truncate font-black">
              {next.subject?.emoji} {next.subject?.name}
              {next.room && (
                <span className="ml-2 text-sm font-bold text-ink-soft">{next.room}</span>
              )}
            </span>
          </span>
          <span className="shrink-0 text-right text-sm font-bold">
            <span className="block">{classWhen(i18n, next, today)}</span>
            {next.date === today && (
              <span className="block text-xs text-ink-soft">
                {until(toMillis(next.startsAt) - now)}
              </span>
            )}
          </span>
        </div>
      ) : (
        !current && (
          <Link
            to="/school/timetable"
            className="flex items-center gap-2 border-t-2 border-line px-4 py-3 text-sm font-bold text-brand"
          >
            <CalendarDays className="size-4" />
            {t("now.openTimetable")}
          </Link>
        )
      )}
    </section>
  );
}

function Progress({ from, to, now }: { from: number; to: number; now: number }) {
  const done = Math.min(1, Math.max(0, (now - from) / Math.max(1, to - from)));
  return (
    <div className="mt-3 h-2.5 overflow-hidden rounded-full border-2 border-current bg-white/40">
      <div className="h-full bg-current" style={{ width: `${done * 100}%` }} />
    </div>
  );
}
