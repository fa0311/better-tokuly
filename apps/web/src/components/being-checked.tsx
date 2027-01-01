import type { common } from "@tokuly/api";
import type { UploadStage } from "@tokuly/core/media";
import { Clock3 } from "lucide-react";
import { Fragment, type ImgHTMLAttributes, type ReactNode, useState } from "react";
import { MissingPicture } from "#/components/missing-picture";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useOwnPicture, useTakesLong } from "#/lib/withheld";
import { Spinner } from "./ui/spinner";

/** How far an upload is: its bytes, its processing, and the check before others may see it. */

/**
 * Stands in the box of the viewer's own picture while the server withholds it
 * (`useOwnPicture`). It says the same whatever the reason. The box has a
 * position; what fits depends on its width.
 */
export function BeingChecked({ className }: { className?: string }) {
  const { t } = useTranslation("media");
  return (
    <span
      role="status"
      data-testid="being-checked"
      className={cn(
        "@container absolute inset-0 grid place-items-center overflow-hidden bg-surface-3 text-center text-ink-soft",
        className,
      )}
    >
      <span className="flex flex-col items-center gap-1 p-1">
        <Clock3 className="size-4 @min-[10rem]:size-6" aria-hidden />
        <span className="text-xs leading-tight font-black @min-[10rem]:text-sm">
          {t("check.short")}
        </span>
        <span className="hidden max-w-64 text-xs leading-snug font-bold @min-[14rem]:block">
          {t("check.hidden")}
        </span>
      </span>
    </span>
  );
}

interface Owned {
  image: common.Image | undefined;
  /** The viewer uploaded it. Nobody else is told that it is withheld. */
  mine: boolean;
  /** Of what stands in for it: `BeingChecked`, and `MissingPicture`. */
  checkedClassName?: string;
}

/**
 * An `<img>` of an upload. In its box stands `BeingChecked` while the server withholds it from its owner, and
 * `MissingPicture` where it does not load: whoever did not upload it is told no more than that.
 */
export function OwnPicture({
  image,
  mine,
  checkedClassName,
  ...props
}: Owned & ImgHTMLAttributes<HTMLImageElement>) {
  const { withheld, asking, onError } = useOwnPicture(image, mine);
  const [failed, setFailed] = useState<string>();
  // Shown again, it is read again.
  if (withheld && failed !== undefined) setFailed(undefined);
  if (withheld) return <BeingChecked className={checkedClassName} />;
  if (failed !== undefined && failed === props.src)
    return asking ? null : (
      <MissingPicture
        label={props.alt || undefined}
        className={cn("absolute inset-0 bg-surface-3", checkedClassName)}
      />
    );
  return (
    <img
      draggable={false}
      {...props}
      onError={() => {
        setFailed(props.src);
        onError();
      }}
      alt={props.alt}
    />
  );
}

/** For the words on the banner of a `ProfileLayout`: clear of the face, which covers its foot on a phone. */
export const ABOVE_FACE = "pb-12 md:pb-0";

/** The same over a picture that is a background (a banner): it lies in the box that has it. */
export function OwnBackdrop({
  image,
  mine,
  url = image?.url,
  checkedClassName,
}: Owned & { url?: string }) {
  const { withheld } = useOwnPicture(image, mine, url);
  return withheld && <BeingChecked className={checkedClassName} />;
}

/**
 * The same around a face or an icon where it is looked at closely, which otherwise falls back to
 * the initial. `checkedClassName` gives the corners of the face.
 */
export function OwnFace({
  image,
  mine,
  url = image?.url,
  checkedClassName,
  children,
}: Owned & { url?: string; children: ReactNode }) {
  const { withheld } = useOwnPicture(image, mine, url);
  return (
    <span className="relative block w-fit">
      {/* Shown again, its picture is read again. */}
      <Fragment key={String(withheld)}>{children}</Fragment>
      {withheld && <BeingChecked className={cn("border-2 border-ink", checkedClassName)} />}
    </span>
  );
}

/**
 * Lies over the preview of a picked picture or video until it can be used:
 * how much is up, then that it is processed, then that it is being checked,
 * and after a while that this takes longer than usual.
 */
export function UploadVeil({
  stage,
  progress = 0,
  className,
}: {
  stage: UploadStage;
  /** 0..1 while the bytes go up. */
  progress?: number;
  className?: string;
}) {
  const { t } = useTranslation("media");
  const long = useTakesLong(stage === "checking");
  const words =
    stage === "uploading"
      ? `${Math.round(progress * 100)}%`
      : stage === "processing"
        ? t("check.processing")
        : t(long ? "check.long" : "check.short");
  return (
    <span
      className={cn(
        "@container absolute inset-0 grid place-items-center bg-black/55 text-white",
        className,
      )}
      role="status"
      aria-label={stage === "uploading" ? t("check.uploading", { percent: words }) : words}
      data-testid="upload-veil"
      data-stage={stage}
    >
      <span className="flex flex-col items-center gap-1 text-center">
        <Spinner className="size-5 @min-[7rem]:size-6" />
        <span
          className={cn(
            "leading-tight font-black tabular-nums @min-[7rem]:text-xs",
            long ? "text-[10px]" : "text-xs",
          )}
        >
          {words}
        </span>
      </span>
    </span>
  );
}

/**
 * Whom the post being written is for, where that is people its author did not
 * choose: "fixed" where it always is (a channel, a community), "chosen" where
 * the author may pick friends instead.
 */
export type ForEveryone = "fixed" | "chosen";

/**
 * Lies over the foot of a picked picture that can only go to chosen people
 * (`chosenPeopleOnly`), while the post is for everyone.
 */
export function NotForEveryone({
  everyone,
  className,
}: {
  everyone: ForEveryone;
  className?: string;
}) {
  const { t } = useTranslation("media");
  return (
    <span
      role="status"
      data-testid="not-for-everyone"
      className={cn(
        "absolute inset-x-0 bottom-0 bg-black/70 px-2 py-1.5 text-xs leading-snug font-bold text-white",
        className,
      )}
    >
      {t(everyone === "chosen" ? "check.everyoneOrFriends" : "check.everyone")}
    </span>
  );
}
