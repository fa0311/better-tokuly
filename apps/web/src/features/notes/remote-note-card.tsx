import { Link } from "@tanstack/react-router";
import { notes, toMillis } from "@tokuly/api";
import { ageOrDay } from "@tokuly/core/format";
import { shownAccount, shownName } from "@tokuly/core/hosts";
import { hostOf } from "@tokuly/core/links";
import { noteSubject } from "@tokuly/core/notes";
import { BarChart3, ExternalLink, EyeOff, Flag, Globe, ImageIcon } from "lucide-react";
import { useState } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { ReportDialog } from "#/features/engagement";
import { RemoteEmojiText } from "#/features/federation/remote-emoji-text";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

import { NotePoll } from "./poll";
import { NoteRichText } from "./rich-text";
import { noteDateTime, useClock } from "./time";
import { useRemoteFile } from "./use-remote-file";

/**
 * A post from another server in the following timeline: who wrote it there and
 * when, its text, and the ways out — to its own server, to its author's
 * profile here, a report. Read-only: no likes, renotes or replies, only votes in its poll. Its
 * pictures come through this server, its videos and recordings are streamed
 * by it, both once it has looked at them; anything more stays on its server (a link says so).
 */
export function RemoteNoteCard({ note, className }: { note: notes.Note; className?: string }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("federation");
  const [revealed, setRevealed] = useState(false);
  const [reporting, setReporting] = useState(false);
  useClock();
  const origin = note.remote;
  if (!origin) return null;
  const posted = toMillis(note.createdAt);
  const name = nameOf({ user: note.author }) || shownAccount(origin.address);

  return (
    <article
      data-testid="remote-note"
      className={cn(
        "rounded-[1.25rem] border-2 border-line bg-surface px-3.5 pt-3 pb-2",
        className,
      )}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        <Link to="/fediverse/$address" params={{ address: origin.address }} aria-label={name}>
          <Avatar user={note.author} size="md" />
        </Link>
        <div className="min-w-0">
          <header className="flex items-baseline gap-1.5">
            <Link
              to="/fediverse/$address"
              params={{ address: origin.address }}
              className="max-w-[55%] shrink-0 truncate font-black hover:underline"
            >
              <RemoteEmojiText text={name} emojis={origin.authorEmojis} />
            </Link>
            <span className="min-w-0 truncate text-sm text-ink-faint">
              {shownAccount(origin.address)}
            </span>
            <span aria-hidden className="text-ink-faint">
              ·
            </span>
            <a
              href={origin.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="shrink-0 text-sm text-ink-faint hover:underline"
              title={noteDateTime(posted, i18n.language)}
            >
              <time dateTime={new Date(posted).toISOString()}>{ageOrDay(i18n, posted)}</time>
            </a>
          </header>
          <p className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-sky/40 px-2 py-0.5 text-[11px] font-black text-ink-soft">
            <Globe className="size-3" aria-hidden />
            {t("remote.badge")}
          </p>
          {note.contentWarning && !revealed ? (
            <div className="mt-2 flex items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-surface-2 px-3 py-3">
              <EyeOff className="size-5 shrink-0 text-ink-soft" />
              <p className="min-w-0 flex-1 text-sm font-bold text-ink-soft">
                {note.contentWarningText || t("remote.sensitive")}
              </p>
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="sticker-sm pressable h-8 shrink-0 rounded-full bg-surface px-3 text-sm font-black"
              >
                {t("remote.reveal")}
              </button>
            </div>
          ) : (
            <>
              <NoteRichText note={note} className="mt-1 text-[15px] leading-relaxed" />
              {origin.images.length > 0 && <RemoteImages images={origin.images} />}
              {origin.media.length > 0 && <RemoteMediaList media={origin.media} />}
              {note.poll && (
                <div className="mt-2">
                  <NotePoll note={note} poll={note.poll} />
                </div>
              )}
              {origin.pollElsewhere && (
                <a
                  href={origin.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-2 flex items-center gap-2 rounded-2xl bg-surface-2 px-3 py-2.5 text-sm font-bold text-ink-soft hover:text-ink"
                >
                  <BarChart3 className="size-4 shrink-0" aria-hidden />
                  {t("remote.poll")}
                </a>
              )}
              {origin.hasMedia && (
                <a
                  href={origin.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-2 flex items-center gap-2 rounded-2xl bg-surface-2 px-3 py-2.5 text-sm font-bold text-ink-soft hover:text-ink"
                >
                  <ImageIcon className="size-4 shrink-0" aria-hidden />
                  {t("remote.media")}
                </a>
              )}
            </>
          )}
          <footer className="mt-1.5 -mx-1.5 flex items-center gap-1">
            <a
              href={origin.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full px-2 text-sm font-bold whitespace-nowrap text-ink-soft hover:bg-surface-2 hover:text-ink"
            >
              <ExternalLink className="size-4 shrink-0" aria-hidden />
              {t("remote.open")}
              <span className="truncate font-normal text-ink-faint">
                {shownName(hostOf(origin.url))}
              </span>
            </a>
            <span className="flex-1" />
            <button
              type="button"
              onClick={() => setReporting(true)}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2 text-sm font-bold whitespace-nowrap text-ink-faint hover:bg-surface-2 hover:text-danger"
            >
              <Flag className="size-4" aria-hidden />
              {t("remote.report")}
            </button>
          </footer>
        </div>
      </div>
      <ReportDialog
        subject={noteSubject(note.id)}
        open={reporting}
        onOpenChange={setReporting}
        label={t("remote.reportLabel", { address: shownAccount(origin.address) })}
        remote
      />
    </article>
  );
}

/**
 * A post's pictures, as this server serves them (fetched from the other
 * server, looked at and re-encoded, never loaded from there), with
 * their descriptions. A tap opens one full size in a new tab.
 */
function RemoteImages({ images }: { images: notes.RemoteImage[] }) {
  return (
    <div
      data-testid="remote-images"
      className={cn(
        "mt-2 grid gap-1.5 overflow-hidden rounded-2xl",
        images.length > 1 && "grid-cols-2",
      )}
    >
      {images.map((picture, index) =>
        picture.image?.url ? (
          <RemotePicture
            key={`${picture.image.url}-${index}`}
            picture={picture}
            index={index}
            count={images.length}
          />
        ) : null,
      )}
    </div>
  );
}

/**
 * One picture, named by its description or, without one, like the pictures
 * of our own notes. While this server still checks it, its box says so and it
 * appears there by itself; one that is not there (its server is down, or it
 * is withheld) leaves its description.
 */
function RemotePicture({
  picture,
  index,
  count,
}: {
  picture: notes.RemoteImage;
  index: number;
  count: number;
}) {
  const { t } = useTranslation("federation");
  const image = picture.image;
  const { state, attempt, failed } = useRemoteFile(image?.url ?? "");
  if (!image) return null;
  const square = count > 1;
  const label = picture.alt || t("notes:media.open", { index: index + 1, count });
  if (state !== "shown") {
    const checking = state === "checking";
    return (
      <div
        className={cn(
          "flex items-center justify-center gap-2 bg-surface-2 p-3 text-sm text-ink-faint",
          // One that is about to appear keeps its place.
          square ? "aspect-square" : checking && image.width && image.height ? "max-h-96" : "h-24",
        )}
        style={
          !square && checking && image.width && image.height
            ? { aspectRatio: `${image.width} / ${image.height}` }
            : undefined
        }
      >
        <ImageIcon className="size-4 shrink-0" aria-hidden />
        <span className="line-clamp-3">
          {checking && t("remote.checking")}
          {checking && picture.alt && " — "}
          {picture.alt}
        </span>
      </div>
    );
  }
  return (
    <a href={image.url} target="_blank" rel="noopener noreferrer" aria-label={label}>
      <img
        key={attempt}
        src={image.url}
        alt={label}
        title={picture.alt || undefined}
        loading="lazy"
        width={image.width || undefined}
        height={image.height || undefined}
        onError={failed}
        className={cn("w-full bg-surface-2 object-cover", square ? "aspect-square" : "max-h-96")}
      />
    </a>
  );
}

/**
 * A post's videos and recordings, streamed by this server (never loaded
 * from the other one), in the browser's own players. A video says while it is
 * still checked, and is there by itself afterwards; one that turns out not to play leaves its description and a word about the original.
 */
function RemoteMediaList({ media }: { media: notes.RemoteMedia[] }) {
  return (
    <div data-testid="remote-media" className="mt-2 flex flex-col gap-1.5">
      {media.map((item, index) => (
        <RemoteMediaItem key={`${item.url}-${index}`} item={item} />
      ))}
    </div>
  );
}

function RemoteMediaItem({ item }: { item: notes.RemoteMedia }) {
  const { t } = useTranslation("federation");
  const { state, attempt, failed } = useRemoteFile(item.url);
  const audio = item.kind === notes.RemoteMediaKind.AUDIO;
  const label = item.alt || t(audio ? "remote.audio" : "remote.video");
  const shape =
    item.width && item.height ? { aspectRatio: `${item.width} / ${item.height}` } : undefined;
  if (state !== "shown") {
    const checking = state === "checking";
    return (
      <div
        className={cn(
          "flex items-center gap-2 rounded-2xl bg-surface-2 p-3 text-sm text-ink-faint",
          checking && "max-h-96 w-full justify-center",
        )}
        style={checking && !audio ? shape : undefined}
      >
        <ImageIcon className="size-4 shrink-0" aria-hidden />
        <span className="line-clamp-3">
          {item.alt && `${item.alt} — `}
          {t(checking ? "remote.checking" : "remote.unplayable")}
        </span>
      </div>
    );
  }
  if (audio)
    return (
      <audio
        key={attempt}
        controls
        preload="none"
        src={item.url}
        aria-label={label}
        title={item.alt || undefined}
        onError={failed}
        className="w-full"
      />
    );
  return (
    <video
      key={attempt}
      controls
      playsInline
      preload="metadata"
      src={item.url}
      aria-label={label}
      title={item.alt || undefined}
      onError={failed}
      style={shape}
      className="max-h-96 w-full rounded-2xl bg-black object-contain"
    />
  );
}
