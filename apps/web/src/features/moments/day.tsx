import { Link } from "@tanstack/react-router";
import type { moments } from "@tokuly/api";
import { latenessText, momentDayLabel } from "@tokuly/core/moments";
import { Play } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import { DayVideoButton } from "./day-video";
import { VlogPlayer } from "./vlog-player";
import { TILES, VlogTile } from "./vlog-tile";

/** The caller's own moments as tiles that open them: there each is shared or deleted. */
export function OwnMoments({ days }: { days: moments.CalendarDay[] }) {
  return (
    <ul className={TILES} data-testid="own-moments">
      {days.map((day) => (
        <li key={day.date}>
          <DayMoment day={day} dated={days.length > 1} />
        </li>
      ))}
    </ul>
  );
}

function DayMoment({
  day,
  dated,
}: {
  day: moments.CalendarDay /** Among other days: it says which. */;
  dated: boolean;
}) {
  const { t, i18n } = useTranslation("moments");
  const late = latenessText(i18n, day.lateSeconds);
  const picture = pictureUrl(day.back, 200);
  return (
    <Link
      to="/moments/$momentId"
      params={{ momentId: day.momentId }}
      aria-label={`${t("calendar.day", { date: momentDayLabel(day.date, i18n.language) })} (${late})`}
      className="pressable relative block aspect-[3/4] overflow-hidden rounded-2xl bg-surface-3"
      style={{ background: day.back?.dominantColor || undefined }}
      data-testid="day-moment"
    >
      {picture && <img src={picture} alt="" className="absolute inset-0 size-full object-cover" />}
      <span className="absolute inset-x-0 bottom-0 bg-black/55 px-2 py-1.5 text-xs font-bold text-white">
        {dated && <span className="block truncate">{momentDayLabel(day.date, i18n.language)}</span>}
        <span className="block truncate">
          {Number(day.lateSeconds) <= 0 && "⚡ "}
          {late}
        </span>
      </span>
    </Link>
  );
}

/** The caller's own vlogs of a day: played through, made one video, each opened. */
export function DayVlogs({ date, vlogs }: { date: string; vlogs: moments.Vlog[] }) {
  const { t } = useTranslation("moments");
  const [playing, setPlaying] = useState<moments.Vlog[]>();
  return (
    <div className="flex flex-col gap-2" data-testid="day-vlogs">
      <ul className={TILES}>
        {vlogs.map((vlog) => (
          <li key={vlog.id}>
            <VlogTile vlog={vlog} />
          </li>
        ))}
      </ul>
      <Button
        variant="secondary"
        block
        icon={<Play className="size-4" />}
        onClick={() => setPlaying(vlogs)}
      >
        {t("vlog.playDay")}
      </Button>
      <DayVideoButton date={date} empty={false} />
      <VlogPlayer vlogs={playing} onClose={() => setPlaying(undefined)} />
    </div>
  );
}
