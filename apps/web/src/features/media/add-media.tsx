import { durationLimit } from "@tokuly/core/errors";
import { MEDIA_ANSWERS } from "@tokuly/core/media/answers";
import { Camera, Images, Paperclip } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { Dialog } from "#/components/ui/dialog";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { acceptOf, admits, aspectShape, type MediaRules, toolsFor } from "./rules";

// Their code loads when first opened; the surface they open over stays as it is meanwhile.
const GeneralCamera = onDemand(
  () => import("./camera").then((module) => module.GeneralCamera),
  "toast",
  "nothing",
);
const MediaEditor = onDemand(
  () => import("./editor/media-editor").then((module) => module.MediaEditor),
  "toast",
  "nothing",
);

export interface AddMediaOptions {
  rules: MediaRules;
  /** What was taken, chosen, dropped or pasted, edited, within the rules. */
  onAdd(files: [File, ...File[]]): void;
  /**
   * The test ID of the library's file input; the others are `<testId>-files` (ファイル) and
   * `<testId>-capture` (the device's camera). Browser tests hand files to them directly.
   */
  testId?: string;
  /** The library's file input's accessible name, for tests that find it by its label. */
  label?: string;
}

export interface AddMedia {
  /** Opens the add-media sheet: 撮る, ライブラリから選ぶ, ファイル. */
  open(): void;
  /** Opens the camera straight away (a surface's own camera button). */
  openCamera(): void;
  /** Files from elsewhere (dropped, pasted): checked against the rules and edited like the rest. */
  add(files: Iterable<File>): void;
  /** The sheet, the camera, the editor and the file inputs: render it once, anywhere. */
  node: ReactNode;
}

/**
 * The one way to add media on every surface (docs/develop/ui.md, "Adding media"): a sheet
 * offering 撮る (the general camera), ライブラリから選ぶ and, where files apply, ファイル, with the
 * surface's limits shown before choosing; what comes back goes through the editor with the tools
 * the surface wants, then to `onAdd`.
 */
export function useAddMedia({
  rules,
  onAdd,
  testId = "media-library",
  label,
}: AddMediaOptions): AddMedia {
  const [sheet, setSheet] = useState(false);
  const [camera, setCamera] = useState(false);
  /** What waits for the editor, in order. */
  const [editing, setEditing] = useState<{ files: File[]; rules: MediaRules } | null>(null);
  const library = useRef<HTMLInputElement>(null);
  const anyFile = useRef<HTMLInputElement>(null);
  const capture = useRef<HTMLInputElement>(null);

  const add = (incoming: Iterable<File>, given = rules) => {
    const picked = [...incoming];
    if (picked.length === 0) return;
    const usable = picked.filter((file) => admits(rules, file));
    if (usable.length < picked.length) say(MEDIA_ANSWERS, "add.wrongKind");
    if (usable.length === 0) return;
    const room = Math.max(0, rules.max);
    if (usable.length > room) say(MEDIA_ANSWERS, "add.tooMany", { count: room });
    const kept = usable.slice(0, room);
    if (!isFilled(kept)) return;
    if (kept.some((file) => toolsFor(given, file).length > 0))
      setEditing({ files: kept, rules: given });
    else onAdd(kept);
  };

  const fromInput = (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])];
    input.value = "";
    add(files);
  };

  const pickLibrary = () => library.current?.click();
  const pickSystemCamera = () => capture.current?.click();

  const node = (
    <>
      <AddMediaSheet
        open={sheet}
        onOpenChange={setSheet}
        rules={rules}
        onTake={() => {
          setSheet(false);
          setCamera(true);
        }}
        onLibrary={() => {
          setSheet(false);
          pickLibrary();
        }}
        onFiles={() => {
          setSheet(false);
          anyFile.current?.click();
        }}
      />
      {camera && (
        <GeneralCamera
          open={camera}
          onOpenChange={setCamera}
          rules={rules}
          onCaptured={(file) => add([file], { ...rules, tools: rules.takenTools ?? rules.tools })}
          onSystemCamera={pickSystemCamera}
          onLibrary={pickLibrary}
        />
      )}
      {editing && (
        <MediaEditor
          files={editing.files}
          rules={editing.rules}
          onCancel={() => setEditing(null)}
          onDone={(files) => {
            setEditing(null);
            if (isFilled(files)) onAdd(files);
          }}
        />
      )}
      <input
        ref={library}
        type="file"
        accept={acceptOf(rules)}
        multiple={rules.max > 1}
        hidden
        aria-label={label}
        data-testid={testId}
        onChange={(event) => fromInput(event.target)}
      />
      <input
        ref={capture}
        type="file"
        accept={acceptOf(rules)}
        capture={rules.facing === "user" ? "user" : "environment"}
        hidden
        data-testid={`${testId}-capture`}
        onChange={(event) => fromInput(event.target)}
      />
      {rules.files && (
        <input
          ref={anyFile}
          type="file"
          multiple={rules.max > 1}
          hidden
          data-testid={`${testId}-files`}
          onChange={(event) => fromInput(event.target)}
        />
      )}
    </>
  );

  return {
    open: () => setSheet(true),
    openCamera: () => setCamera(true),
    add: (files) => add(files),
    node,
  };
}

function isFilled(files: File[]): files is [File, ...File[]] {
  return files.length > 0;
}

/** The surface's limits in one line: what, how many, how long, which frame. */
export function useLimitsText(rules: MediaRules): string {
  const { t, i18n } = useTranslation("media");
  const kinds = rules.kinds.includes("video")
    ? rules.kinds.includes("image")
      ? t("add.limits.media")
      : t("add.limits.video")
    : t("add.limits.photo");
  const parts = [kinds, t("add.limits.count", { count: rules.max })];
  if (rules.kinds.includes("video") && rules.maxVideoSeconds)
    parts.push(t("add.limits.length", { limit: durationLimit(i18n, rules.maxVideoSeconds) }));
  if (rules.aspect) parts.push(t(`add.limits.${aspectShape(rules.aspect)}`));
  return parts.join(" · ");
}

/** The sheet itself: the same three choices, in the same order and words, on every surface. */
function AddMediaSheet({
  open,
  onOpenChange,
  rules,
  onTake,
  onLibrary,
  onFiles,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  rules: MediaRules;
  onTake(): void;
  onLibrary(): void;
  onFiles(): void;
}) {
  const { t } = useTranslation("media");
  const video = rules.kinds.includes("video");
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("add.title")}
      description={useLimitsText(rules)}
    >
      <div className="flex flex-col gap-2" data-testid="add-media-sheet">
        <Choice
          icon={<Camera className="size-6" />}
          label={t("add.take")}
          hint={video ? t("add.takeMedia") : t("add.takePhoto")}
          onPress={onTake}
          tone="bg-sun"
        />
        <Choice
          icon={<Images className="size-6" />}
          label={t("add.library")}
          hint={video ? t("add.libraryMedia") : t("add.libraryPhoto")}
          onPress={onLibrary}
          tone="bg-lime"
        />
        {rules.files && (
          <Choice
            icon={<Paperclip className="size-6" />}
            label={t("add.files")}
            hint={t("add.filesHint")}
            onPress={onFiles}
            tone="bg-brand-soft"
          />
        )}
      </div>
    </Dialog>
  );
}

function Choice({
  icon,
  label,
  hint,
  onPress,
  tone,
}: {
  icon: ReactNode;
  label: string;
  hint: string;
  onPress(): void;
  tone: string;
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      className="pressable flex min-h-16 items-center gap-3 rounded-2xl px-3 py-2 text-left hover:bg-surface-2"
    >
      <span
        className={`sticker-sm grid size-12 shrink-0 place-items-center rounded-2xl text-[#17122b] ${tone}`}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-black">{label}</span>
        <span className="block text-sm text-ink-soft">{hint}</span>
      </span>
    </button>
  );
}
