import { ask, type common } from "@tokuly/api";
import { ASK_PICTURE, ASK_PICTURE_PURPOSE, charCount } from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { beingChecked } from "@tokuly/core/media";
import { ImagePlus, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { OwnPicture, UploadVeil } from "#/components/being-checked";
import { UserLink, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Segmented as PillChoice } from "#/components/ui/choice-chips";
import { TextLinkCard } from "#/features/engagement";
import { pictureItems, useAddMedia, useMediaViewer } from "#/features/media";
import { StampImage } from "#/features/stamps";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { uploadAndProcess } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";

/** Shows API failures in this feature's own words. */
export const askError = (error: unknown): string => errorMessage(error, { namespace: "ask" });
export const toastError = (error: unknown): void => void toast.error(askError(error));

/** "12 / 300", turning red past the limit. */
export function Counter({ text, max }: { text: string; max: number }) {
  const count = charCount(text);
  return (
    <span
      className={cn(
        "text-xs font-bold whitespace-nowrap tabular-nums",
        count > max ? "text-danger" : "text-ink-faint",
      )}
    >{`${count} / ${max}`}</span>
  );
}

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  hint?: string;
  disabled?: boolean;
}

/** A row of choices where exactly one is on, each with its own line of explanation. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: SegmentOption<T>[];
  value: T;
  onChange(value: T): void;
}) {
  const hint = options.find((option) => option.value === value)?.hint;
  return (
    <div>
      <PillChoice
        className="flex"
        label={label}
        value={value}
        onChange={onChange}
        options={options.map((option) => ({
          value: option.value,
          disabled: option.disabled,
          label: (
            <>
              {option.icon}
              <span className="truncate">{option.label}</span>
            </>
          ),
        }))}
      />
      {hint && <p className="mt-1.5 px-2 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

/** The most room a picture has: its own shape within it. */
const WIDTH = 320;
const HEIGHT = 288;

/** The room of the picture, known before it loads and kept while it is withheld. */
function pictureBox({ width, height }: common.Image): CSSProperties {
  if (!width || !height) return { width: HEIGHT, aspectRatio: "1" };
  return {
    width: width * Math.min(1, WIDTH / width, HEIGHT / height),
    aspectRatio: `${width} / ${height}`,
  };
}

/** A picture inside a question, an answer or a response; opens full screen on tap. */
export function Picture({
  image,
  mine = false,
  className,
}: {
  image: common.Image | undefined;
  /** The viewer sent it: withheld, it says so. Nobody else is told. */
  mine?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("comments");
  const viewer = useMediaViewer(pictureItems([image], { mine }));
  if (!image?.url) return null;
  return (
    <>
      <button
        type="button"
        aria-label={t("item.openImage")}
        onClick={() => viewer.open(0)}
        className={cn(
          "relative block max-w-full overflow-hidden rounded-2xl border-2 border-line",
          className,
        )}
        style={pictureBox(image)}
      >
        <OwnPicture
          image={image}
          mine={mine}
          src={pictureUrl(image, 320)}
          alt=""
          loading="lazy"
          className="size-full object-cover"
          style={{ background: image.dominantColor || undefined }}
        />
      </button>
      {viewer.node}
    </>
  );
}

/** Who sent something: "匿名さん", or the person when they signed. */
export function Sender({
  anonymous,
  user,
  className,
}: {
  anonymous: boolean;
  user: common.UserSummary | undefined;
  className?: string;
}) {
  const { t } = useTranslation("ask");
  if (!anonymous && user) {
    return (
      <UserLink
        user={user}
        className={cn("inline-flex min-w-0 items-center gap-1.5 text-sm font-black", className)}
        data-testid="sender"
      >
        <Avatar user={user} size="xs" />
        <span className="truncate">
          <UserName user={user} link={false} />
        </span>
      </UserLink>
    );
  }
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 text-sm font-black text-ink-soft", className)}
      data-testid="sender"
    >
      <span
        aria-hidden
        className="grid size-6 place-items-center rounded-[0.45rem] bg-surface-3 text-xs"
      >
        🙈
      </span>
      {t("anonymous")}
    </span>
  );
}

/** An answer's content: text, then its picture or stamp, and that it was edited. */
export function AnswerBody({
  answer,
  mine,
  className,
}: {
  answer: ask.Answer;
  /** The viewer gave it. */
  mine: boolean;
  className?: string;
}) {
  const { t } = useTranslation("ask");
  const edited = answer.editedAt && (
    <span className="text-xs font-bold whitespace-nowrap text-ink-faint">{t("answer.edited")}</span>
  );
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {answer.text && (
        <p className="leading-relaxed break-words whitespace-pre-wrap">
          {answer.text} {edited}
        </p>
      )}
      <TextLinkCard text={answer.text} preview={answer.linkPreview} />
      {answer.image && <Picture image={answer.image} mine={mine} className="max-w-xs" />}
      {answer.stamp && <StampImage stamp={answer.stamp} size={120} />}
      {!answer.text && edited}
    </div>
  );
}

/** The label of an answer that is not for everyone. */
export function AudienceBadge({ audience }: { audience: ask.AnswerAudience }) {
  const { t } = useTranslation("ask");
  if (audience === ask.AnswerAudience.FRIENDS)
    return (
      <span className="rounded-full bg-sky px-2 py-0.5 text-[11px] font-black text-[#17122b]">
        👥 {t("audience:who.friends.label")}
      </span>
    );
  if (audience === ask.AnswerAudience.PRIVATE)
    return (
      <span className="rounded-full bg-sun px-2 py-0.5 text-[11px] font-black text-[#17122b]">
        🔒 {t("audience:who.asker.label")}
      </span>
    );
  return null;
}

export interface ImageAttachment {
  /** A local preview while the file goes up, then of the upload. */
  previewUrl: string | undefined;
  /** Set once the upload can be attached. */
  assetId: string | undefined;
  busy: boolean;
  /** Processed, and being looked at before it can be attached. */
  checking: boolean;
  pick(file: File): void;
  clear(): void;
}

/**
 * One picture being attached to a question, a response or an answer. Each
 * pick is a new upload (`ASK_PICTURE_PURPOSE` says why).
 */
export function useImageAttachment(): ImageAttachment {
  const [state, setState] = useState<{
    previewUrl: string;
    assetId?: string;
    checking?: boolean;
  } | null>(null);
  const controller = useRef<AbortController | null>(null);
  const preview = useRef<string | null>(null);

  const clear = () => {
    controller.current?.abort();
    controller.current = null;
    if (preview.current) URL.revokeObjectURL(preview.current);
    preview.current = null;
    setState(null);
  };
  // Leaving the form cancels an upload that is still on its way.
  useEffect(() => clear, []);

  const pick = (file: File) => {
    if (!file.type.startsWith("image/")) {
      say(ASK_ANSWERS, "askForm.imageOnly");
      return;
    }
    clear();
    const abort = new AbortController();
    controller.current = abort;
    const previewUrl = URL.createObjectURL(file);
    preview.current = previewUrl;
    setState({ previewUrl });
    uploadAndProcess(file, {
      purpose: ASK_PICTURE_PURPOSE,
      signal: abort.signal,
      onUpdate: (asset) =>
        !abort.signal.aborted && setState({ previewUrl, checking: beingChecked(asset) }),
    }).then(
      (asset) => !abort.signal.aborted && setState({ previewUrl, assetId: asset.id }),
      (error) => {
        if (abort.signal.aborted) return;
        clear();
        toastError(error);
      },
    );
  };

  return {
    previewUrl: state?.previewUrl,
    assetId: state?.assetId,
    busy: state !== null && !state.assetId,
    checking: state?.checking ?? false,
    pick,
    clear,
  };
}

/** What adds a picture or a stamp, as large as what it adds: nothing moves when that comes or goes. */
export const ADD_TILE =
  "grid size-20 shrink-0 place-items-center rounded-2xl border-2 border-dashed border-line text-ink-soft hover:bg-surface-2 hover:text-ink disabled:opacity-40";

/** A picture or a stamp that goes with the words being written, with a button to take it out. */
export function AttachedTile({
  removeLabel,
  onRemove,
  children,
}: {
  removeLabel: string;
  onRemove(): void;
  children: ReactNode;
}) {
  return (
    <span className="relative inline-block size-20 shrink-0">
      {children}
      <button
        type="button"
        aria-label={removeLabel}
        onClick={onRemove}
        className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full border-2 border-ink bg-surface"
      >
        <X className="size-4" />
      </button>
    </span>
  );
}

/** The "add a picture" button, or in its place the picked picture with a button to take it out. */
export function ImageAttachmentField({
  attachment,
  addLabel,
  removeLabel,
  disabled,
}: {
  attachment: ImageAttachment;
  addLabel: string;
  removeLabel: string;
  disabled?: boolean;
}) {
  const input = useAddMedia({
    rules: ASK_PICTURE,
    onAdd: ([file]) => attachment.pick(file),
    testId: "image-input",
  });
  return (
    <>
      {input.node}
      {attachment.previewUrl ? (
        <AttachedTile removeLabel={removeLabel} onRemove={attachment.clear}>
          <img
            src={attachment.previewUrl}
            alt=""
            className="size-20 rounded-2xl border-2 border-ink object-cover"
          />
          {attachment.busy && (
            <UploadVeil
              stage={attachment.checking ? "checking" : "processing"}
              className="rounded-2xl"
            />
          )}
        </AttachedTile>
      ) : (
        <button
          type="button"
          aria-label={addLabel}
          title={addLabel}
          disabled={disabled}
          onClick={input.open}
          className={ADD_TILE}
        >
          <ImagePlus className="size-6" />
        </button>
      )}
    </>
  );
}
