import { useQueries } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { monthOf } from "@tokuly/core/format";
import {
  LOOKBACK_COLOR,
  LOOKBACK_KINDS,
  type LookbackKind,
  type LookbackSearch,
  type PastDay,
  pastCorner,
  pastDays,
  pastLabel,
  pastMonth,
  pastPicture,
  pastQueries,
} from "@tokuly/core/lookback";
import { ChevronRight, EllipsisVertical, EyeOff, ListX, Trash2 } from "lucide-react";
import { useState } from "react";
import { onDemand } from "#/components/on-demand";
import { Button } from "#/components/ui/button";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Menu } from "#/components/ui/menu";
import { MonthGrid } from "#/components/ui/month-grid";
import { NewButton, NewLink } from "#/components/ui/new-button";
import { Page } from "#/components/ui/page";
import { historyClient } from "#/features/history/api";
import { momentClient, vlogClient } from "#/features/moments/api";
import { recapClient } from "#/features/notes/feed/api";
import { ClearLogDialog, LogVisibilityDialog, MyLog } from "#/features/notes/feed/my-log";
import { calendarClient } from "#/features/plans/api";
import { storyClient } from "#/features/stories/api";
import { useAccountTimeZone, useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { pictureUrl } from "#/lib/picture";
import { hasShared } from "#/lib/shared-in";
import { useTranslation } from "#/lib/use-translation";
import { KeptStories, OwnVisits, PastDays } from "./month-lists";

const CreateStoryDialog = onDemand(
  () => import("#/features/stories/create").then((module) => module.CreateStoryDialog),
  "toast",
  "nothing",
);
const DeleteHistoryDialog = onDemand(
  () => import("#/features/history/delete-history").then((module) => module.DeleteHistoryDialog),
  "toast",
  "nothing",
);

const CLIENTS = {
  stories: storyClient,
  moments: momentClient,
  vlogs: vlogClient,
  history: historyClient,
  plans: calendarClient,
  recaps: recapClient,
};

/**
 * `/lookback`: the caller's own past, a month at a time. The grid marks what each day holds and a
 * day opens to all of it; the chips leave one kind, with the list and the actions it has.
 */
export function LookbackScreen({ kind, month: asked, nights }: LookbackSearch) {
  const { t } = useTranslation("lookback");
  const navigate = useNavigate();
  const today = useAccountToday();
  const zone = useAccountTimeZone();
  // Never a month to come, whatever the address says.
  const month = asked && asked < monthOf(today) ? asked : monthOf(today);
  const show = (next: LookbackSearch) =>
    void navigate({
      to: "/lookback",
      search: {
        ...(next.kind && { kind: next.kind }),
        ...(next.month && next.month !== monthOf(today) && { month: next.month }),
        ...(next.nights && { nights: next.nights }),
      },
      replace: true,
      resetScroll: false,
    });

  const queries = pastQueries(CLIENTS, month, zone, kind);
  const answers = useQueries({ queries });
  const reads = answers.filter((_, index) => queries[index]!.enabled);
  const read = pastMonth(answers);
  const days = pastDays(month, today, read, kind);
  // Opened from the share page with what another app shared: the new story starts with it.
  const [creating, setCreating] = useState(() => kind === "story" && hasShared("story"));

  return (
    <Page
      title={t("title")}
      section="lookback"
      actions={
        <>
          {kind === "story" && (
            <NewButton onClick={() => setCreating(true)}>{t("stories:archive.add")}</NewButton>
          )}
          {kind === "vlog" && <NewLink to="/vlog/new">{t("film")}</NewLink>}
          <PastMenu />
        </>
      }
    >
      <ChoiceChips<LookbackKind | "">
        rail
        label={t("filter")}
        value={kind ?? ""}
        onChange={(next) => show({ month, ...(next && { kind: next }) })}
        className="-mx-4 mb-4 gap-1.5 px-4"
        options={[
          { value: "", label: t("all") },
          ...LOOKBACK_KINDS.map((one) => ({
            value: one,
            label: (
              <>
                <Dot kind={one} className="size-2.5" />
                {t(`kind.${one}`)}
              </>
            ),
          })),
        ]}
      />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
        <section className="sticker rounded-card bg-surface p-4 lg:sticky lg:top-20">
          <Month
            month={month}
            today={today}
            days={days}
            kind={kind}
            busy={reads.some((one) => one.isPending)}
            onMonthChange={(next) => show({ kind, month: next, nights })}
          />
        </section>
        <div className="min-w-0">
          {kind === "story" ? (
            <KeptStories />
          ) : kind === "visit" ? (
            <OwnVisits
              nights={Boolean(nights)}
              onNightsChange={(next) => show({ kind, month, ...(next && { nights: true }) })}
            />
          ) : kind === "log" ? (
            <OwnLog />
          ) : (
            <PastDays month={month} kind={kind} days={days} read={read} reads={reads} />
          )}
        </div>
      </div>
      {creating && <CreateStoryDialog onClose={() => setCreating(false)} />}
    </Page>
  );
}

function Month({
  month,
  today,
  days,
  kind,
  busy,
  onMonthChange,
}: {
  month: string;
  today: string;
  days: PastDay[];
  kind: LookbackKind | undefined;
  busy: boolean;
  onMonthChange(month: string): void;
}) {
  const { i18n } = useTranslation("lookback");
  const byDate = new Map(days.map((day) => [day.date, day]));
  return (
    <MonthGrid
      month={month}
      onMonthChange={onMonthChange}
      today={today}
      lastMonth={monthOf(today)}
      busy={busy}
      testId="lookback-month"
      day={(date, inMonth) => {
        // The neighbouring months are not read here: their days say nothing.
        if (!inMonth || date > today) return undefined;
        const day = byDate.get(date);
        const picture = day && pastPicture(day, kind);
        const fresh = Boolean(day?.outing?.newCellCount);
        return {
          link: { to: "/lookback/$date", params: { date } },
          label: pastLabel(i18n, date, day),
          active: Boolean(day),
          picture: pictureUrl(picture, 64),
          color: picture?.dominantColor,
          className: cn(
            day &&
              (kind === "route" && fresh
                ? "bg-lime text-[#17122b]"
                : "bg-brand-soft text-brand-strong"),
          ),
          corner: <Corner day={day} kind={kind} />,
          mark: !kind && day && (
            <span className="flex flex-wrap justify-center gap-0.5">
              {day.kinds.map((one) => (
                <Dot key={one} kind={one} className={cn("size-1", picture && "size-1.5")} />
              ))}
            </span>
          ),
        };
      }}
    />
  );
}

/** What the corner of a day says: of one kind how many or that it was on time, of all of them the memo. */
function Corner({ day, kind }: { day: PastDay | undefined; kind: LookbackKind | undefined }) {
  const said = day && pastCorner(day, kind);
  if (!said) return null;
  return typeof said === "number" ? (
    <span className="rounded-full bg-pink px-1 text-[10px] leading-4 text-white">{said}</span>
  ) : (
    <span className="text-[9px]">{said}</span>
  );
}

function Dot({ kind, className }: { kind: LookbackKind; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("shrink-0 rounded-full border border-ink/30", className)}
      style={{ backgroundColor: `var(--${LOOKBACK_COLOR[kind]})` }}
    />
  );
}

/** What can be done to the whole of one's past, whatever kind is shown. */
function PastMenu() {
  const { t } = useTranslation("lookback");
  const [open, setOpen] = useState<"history" | "visibility" | "log">();
  const close = () => setOpen(undefined);
  return (
    <>
      <Menu
        title={t("menu")}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={t("menu")}>
            <EllipsisVertical className="size-5" />
          </Button>
        }
        actions={[
          {
            label: t("notes:activity.preferences.open"),
            icon: <EyeOff className="size-4" />,
            onSelect: () => setOpen("visibility"),
          },
          {
            label: t("notes:activity.clear.open"),
            icon: <ListX className="size-4" />,
            danger: true,
            onSelect: () => setOpen("log"),
          },
          {
            label: t("history:delete.action"),
            icon: <Trash2 className="size-4" />,
            danger: true,
            onSelect: () => setOpen("history"),
          },
        ]}
      />
      {open === "history" && <DeleteHistoryDialog open onOpenChange={(next) => !next && close()} />}
      {open === "visibility" && <LogVisibilityDialog onClose={close} />}
      {open === "log" && <ClearLogDialog onClose={close} />}
    </>
  );
}

/** One's own log; that of friends and one's reports are the notes'. */
function OwnLog() {
  const { t } = useTranslation("lookback");
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-x-4">
        {(["friends", "reports"] as const).map((tab) => (
          <Link
            key={tab}
            to="/activity"
            search={{ tab }}
            className="flex min-h-11 items-center gap-0.5 font-bold text-brand-strong"
          >
            {t(tab === "friends" ? "friendsLog" : "reports")}
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        ))}
      </div>
      <MyLog />
    </>
  );
}
