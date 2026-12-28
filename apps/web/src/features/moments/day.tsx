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

/** The caller's own moment of a day as a tile that opens it: there it is shared or deleted. */
export function DayMoment({ day }: { day: moments.CalendarDay }) {
  const { t, i18n } = useTranslation("moments");
  const late = latenessText(i18n, day.lateSeconds);
  const picture = pictureUrl(day.back, 200);
  return (
    <div className={TILES}>
      <Link
        to="/moments/$momentId"
        params={{ momentId: day.momentId }}
        aria-label={`${t("calendar.day", { date: momentDayLabel(day.date, i18n.language) })} (${late})`}
        className="pressable relative block aspect-[3/4] overflow-hidden rounded-2xl bg-surface-3"
        style={{ background: day.back?.dominantColor || undefined }}
        data-testid="day-moment"
      >
        {picture && (
          <img src={picture} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        <span className="absolute inset-x-0 bottom-0 truncate bg-black/50 px-2 py-1.5 text-xs font-bold text-white">
          {Number(day.lateSeconds) <= 0 && "⚡ "}
          {late}
        </span>
      </Link>
    </div>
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
