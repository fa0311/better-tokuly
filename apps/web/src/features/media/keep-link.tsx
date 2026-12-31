import type { media } from "@tokuly/api";
import { offers, type Said } from "@tokuly/core/actions";
import { Download } from "lucide-react";
import { cn } from "#/lib/cn";
import { isVideo, pictureOf } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";

/** A round button over a picture. */
export const OVER_PICTURE =
  "grid size-11 shrink-0 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition-colors hover:bg-black/75";

/** Whether the address is a stream's, which plays but is no file to save. */
export const isStream = (url: string): boolean => url.includes(".m3u8");

/** The address it is saved from: the largest picture, a film's MP4, which comes when it is made; a stream is no file. */
function fileOf(attachment: media.Attachment): string | undefined {
  if (!isVideo(attachment)) return attachment.url || pictureOf(attachment)?.url || undefined;
  return (
    attachment.video?.mp4Url || (isStream(attachment.url) ? undefined : attachment.url) || undefined
  );
}

/**
 * Saving the photo or film on the screen, in every full-screen viewer (`ViewerActions` of the app). Nothing where it
 * may not be kept; the place of a film's is kept until its file is made, so that nothing moves when it comes. Sending
 * it to another app is left to the browser.
 */
export function KeepLink({ shown, said }: { shown: media.Attachment; said: Said["media"] }) {
  // `media` holds what is said when the server is away: it is here before that.
  const { t } = useTranslation("media");
  const file = fileOf(shown);
  const save = offers("media", { file: file ?? (isVideo(shown) ? "coming" : undefined) }, said, {
    surface: "viewer",
    client: "web",
  }).front.find(({ id }) => id === "keep");
  if (!save) return null;
  if (!file)
    return (
      <span aria-hidden className={cn(OVER_PICTURE, "invisible")}>
        <Download className="size-5" />
      </span>
    );
  return (
    <a
      href={file}
      download={shown.fileName || true}
      target="_blank"
      rel="noreferrer"
      aria-label={t(save.label)}
      title={t(save.label)}
      className={OVER_PICTURE}
    >
      <Download className="size-5" />
    </a>
  );
}
