import { Link } from "@tanstack/react-router";
import type { moments } from "@tokuly/api";
import { type VlogHour, vlogHourLabel, vlogTime } from "@tokuly/core/moments";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { EmojiText } from "#/features/emoji";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";

/** One hour's clips under its heading; with `today` the heading names the day too (others' hours span two). */
export function Hour({ hour, today }: { hour: VlogHour; today?: string }) {
  const { i18n } = useTranslation("moments");
  return (
    <section data-testid="vlog-hour">
      <Heading level={4} className="mb-2">
        {vlogHourLabel(i18n, hour, today)}
      </Heading>
      <ul className={TILES}>
        {hour.vlogs.map((vlog) => (
          <li key={vlog.id}>
            <VlogTile vlog={vlog} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export const TILES = "grid grid-cols-3 gap-2 sm:grid-cols-4";

export function VlogTile({ vlog }: { vlog: moments.Vlog }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("moments");
  const { id, author, caption, mine, video } = vlog;
  const time = vlogTime(vlog, i18n.language);
  const name = nameOf({ user: author }) || t("vlog.someone");
  const poster = pictureUrl(video?.poster, 200);
  return (
    <Link
      to="/vlog/$vlogId"
      params={{ vlogId: id }}
      aria-label={mine ? t("vlog.ownCard", { time }) : t("vlog.openCard", { name })}
      className="pressable relative block aspect-[3/4] overflow-hidden rounded-2xl bg-surface-3"
      style={{ background: video?.poster?.dominantColor || undefined }}
      data-testid="vlog-tile"
    >
      {poster && (
        <img
          src={poster}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
      )}
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-black/50 px-2 py-1.5 text-white">
        <span className="flex items-center gap-1 text-xs font-bold">
          {!mine && <Avatar user={author} size="xs" />}
          <span className="min-w-0 truncate">{mine ? time : name}</span>
        </span>
        {caption && (
          <span className="truncate text-[11px]">
            <EmojiText text={caption} />
          </span>
        )}
      </span>
    </Link>
  );
}
