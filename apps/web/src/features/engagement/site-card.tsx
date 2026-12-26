import { useQuery } from "@tanstack/react-query";
import { media } from "@tokuly/api";
import {
  addressPreview,
  type SiteCard as Card,
  pendingPreviewQuery,
  siteCard,
} from "@tokuly/core/link-cards";
import { Link2, Play } from "lucide-react";
import { type ReactNode, useState } from "react";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { linkPreviewImage } from "#/lib/link-preview-image";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useOpenPath } from "./open-path";

const BOX =
  "relative block size-full overflow-hidden rounded-2xl border-2 border-line bg-surface text-left text-ink";
const ROW = "flex items-stretch transition-colors hover:border-ink-faint";

/**
 * What fills the room of a link to another site (`SiteCard` of `text-link-card.tsx`, which gives it
 * its size): the address at first, then what the server finds. YouTube and Spotify play in place
 * once pressed; nothing is loaded from them before.
 */
export function SiteCardContent({ preview }: { preview: media.LinkPreview }) {
  const card = siteCard(preview);
  if (card.player) return <PlayerCard key={card.url} card={card} />;
  return (
    <a
      href={card.url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className={cn(BOX, ROW)}
      data-testid="site-card"
      data-state={card.state}
    >
      <Row card={card} />
    </a>
  );
}

/**
 * `SiteCardContent` for a text whose changes nobody pushes: a preview that came before its site was
 * asked is read once, by whoever is signed in, and fills the card in place.
 */
export function ReadSiteCardContent({ preview }: { preview: media.LinkPreview }) {
  const signedIn = Boolean(useMe());
  const pending = preview.state === media.LinkPreviewState.PENDING;
  const { data } = useQuery({
    ...pendingPreviewQuery(() => api().service(media.MediaService), preview.url),
    enabled: pending && signedIn,
  });
  return <SiteCardContent preview={(pending && data) || preview} />;
}

/**
 * The card of an address of this app that names no thing (`LinkCard`): a page like the settings.
 * It opens inside the app, in the room the card of a thing would have.
 */
export function OwnPageCard({
  url,
  className,
  onOpen,
}: {
  url: string;
  className?: string;
  onOpen?(url: string): void;
}) {
  const openPath = useOpenPath();
  const preview = addressPreview(url, media.LinkPreviewState.NONE);
  if (!preview) return null;
  return (
    <button
      type="button"
      onClick={() => (onOpen ?? openPath)(url)}
      className={cn(BOX, ROW, "pressable h-28 w-80 max-w-full", className)}
      data-testid="own-page-card"
    >
      <Row card={siteCard(preview)} />
    </button>
  );
}

function Row({ card, children }: { card: Card; children?: ReactNode }) {
  return (
    <>
      <span className="relative grid aspect-square h-full shrink-0 place-items-center bg-surface-2 text-ink-faint">
        <Picture card={card} />
        {children}
      </span>
      <span className="flex min-w-0 flex-1 flex-col justify-center px-3">
        <Line className="h-4 text-[11px] leading-4 font-bold text-ink-faint">{card.site}</Line>
        <Line className="h-5 text-sm leading-5 font-black">{card.title}</Line>
        <Line className="h-4 text-xs leading-4 text-ink-soft">{card.detail}</Line>
      </span>
    </>
  );
}

/** One line of fixed height, whatever stands in it. */
const Line = ({ className, children }: { className: string; children: string }) => (
  <span dir="auto" className={cn("block truncate", className)}>
    {children}
  </span>
);

/** The page's picture, else its site's icon, else a mark: all in the same place, only through this instance. */
function Picture({ card }: { card: Card }) {
  const [failed, setFailed] = useState<string[]>([]);
  const usable = (url: string) => {
    const src = linkPreviewImage(url);
    return src && !failed.includes(src) ? src : undefined;
  };
  const picture = usable(card.imageUrl);
  const src = picture ?? usable(card.iconUrl);
  if (!src) return <Link2 className="size-6" aria-hidden />;
  return (
    <img
      key={src}
      src={src}
      alt=""
      loading="lazy"
      className={picture ? "absolute inset-0 size-full object-cover" : "size-6 rounded-sm"}
      onError={() => setFailed((before) => [...before, src])}
    />
  );
}

function PlayerCard({ card }: { card: Card }) {
  const { t } = useTranslation("engagement");
  const [playing, setPlaying] = useState(false);
  const { player } = card;
  if (!player) return null;
  const video = player.frame === "video";
  if (playing)
    return (
      <div className={cn(BOX, "bg-black")} data-testid="site-player">
        <iframe
          src={player.src}
          title={card.state === "card" ? card.title : card.site}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          // A player needs its own scripts and origin, and opens its site from its links.
          sandbox={cn(
            "allow-scripts allow-same-origin allow-popups",
            video && "allow-presentation",
          )}
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full"
        />
      </div>
    );
  const mark = (
    <span className="absolute inset-0 grid place-items-center bg-black/20">
      <span className="grid size-12 place-items-center rounded-full bg-black/60 text-white">
        <Play className="size-6 translate-x-0.5 fill-current" aria-hidden />
      </span>
    </span>
  );
  return (
    <button
      type="button"
      className={cn(BOX, "pressable", !video && "flex items-stretch")}
      onClick={() => setPlaying(true)}
      aria-label={t("link.play", { title: card.state === "card" ? card.title : card.site })}
      data-testid="site-card"
      data-state={card.state}
      data-player={player.provider}
    >
      {video ? (
        <>
          <span className="absolute inset-0 grid place-items-center bg-surface-2">
            <Picture card={card} />
          </span>
          {mark}
          <span className="absolute inset-x-0 bottom-0 block bg-black/60 px-3 py-1.5 text-white">
            <Line className="h-4 text-[11px] leading-4 font-bold">{card.site}</Line>
            <Line className="h-5 text-sm leading-5 font-black">{card.title}</Line>
          </span>
        </>
      ) : (
        <Row card={card}>{mark}</Row>
      )}
    </button>
  );
}
