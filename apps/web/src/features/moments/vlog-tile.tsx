import { Link } from "@tanstack/react-router";
import type { moments } from "@tokuly/api";
import { type VlogHour, vlogHourLabel, vlogTime } from "@tokuly/core/moments";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { EmojiText } from "#/features/emoji";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";

/**
 * One hour's clips under its heading, each of which `onPlay` plays; with `today` the heading names the day too (others'
 * hours span two).
 */
export function Hour({
  hour,
  today,
  onPlay,
}: {
  hour: VlogHour;
  today?: string;
  onPlay(vlog: moments.Vlog): void;
}) {
  const { i18n } = useTranslation("moments");
  return (
    <section data-testid="vlog-hour">
      <Heading level={4} className="mb-2">
        {vlogHourLabel(i18n, hour, today)}
      </Heading>
      <ul className={TILES}>
        {hour.vlogs.map((vlog) => (
          <li key={vlog.id}>
            <VlogTile vlog={vlog} onPlay={() => onPlay(vlog)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export const TILES = "grid grid-cols-3 gap-2 sm:grid-cols-4";

/** A vlog of a list, with its time on it: a press plays it there (`onPlay`), or opens its page. */
export function VlogTile({ vlog, onPlay }: { vlog: moments.Vlog; onPlay?(): void }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("moments");
  const { id, author, caption, mine, video } = vlog;
  const time = vlogTime(vlog, i18n.language);
  const name = nameOf({ user: author }) || t("vlog.someone");
  const poster = pictureUrl(video?.poster, 200);
  const look = {
    "aria-label": mine ? t("vlog.ownCard", { time }) : t("vlog.openCard", { name, time }),
    className:
      "pressable relative block aspect-[3/4] w-full overflow-hidden rounded-2xl bg-surface-3 text-left",
    style: { background: video?.poster?.dominantColor || undefined },
    "data-testid": "vlog-tile",
  };
  const drawn = (
    <>
      {poster && (
        <img
          src={poster}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
      )}
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-black/55 px-2 py-1.5 text-white">
        <span className="text-lg leading-none font-black whitespace-nowrap tabular-nums">
          {time}
        </span>
        {!mine && (
          <span className="flex items-center gap-1 text-xs font-bold">
            <Avatar user={author} size="xs" />
            <span className="min-w-0 truncate">{name}</span>
          </span>
        )}
        {caption && (
          <span className="truncate text-[11px]">
            <EmojiText text={caption} />
          </span>
        )}
      </span>
    </>
  );
  return onPlay ? (
    <button type="button" onClick={onPlay} {...look}>
      {drawn}
    </button>
  ) : (
    <Link to="/vlog/$vlogId" params={{ vlogId: id }} {...look}>
      {drawn}
    </Link>
  );
}
