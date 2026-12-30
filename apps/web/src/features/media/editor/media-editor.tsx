import type { EditTool } from "@tokuly/core/media";
import { Crop, Scissors, Sparkles } from "lucide-react";
import { type ComponentType, useEffect, useState } from "react";
import { Button } from "#/components/ui/button";
import { StackedAnswers } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { Spinner } from "#/components/ui/spinner";
import { UnsentChoices } from "#/components/unsent-choices";
import { useTranslation } from "#/lib/use-translation";
import { kindOf, type MediaRules, toolsFor } from "../rules";
import { CropTool } from "./crop-tool";
import { CutoutEditor } from "./cutout-editor";
import { videoDuration } from "./trim";
import { TrimTool } from "./trim-tool";

const ICONS: Record<EditTool, ComponentType<{ className?: string }>> = {
  crop: Crop,
  cutout: Sparkles,
  trim: Scissors,
};

/**
 * The one editor after taking or choosing, the same on every surface: crop and rotate, the cut-out
 * (background removal) for pictures, trim for videos, with the tools the surface asks for. Several
 * files are edited one after the other; each can be used as it is, and the rest at once.
 * `onDone` gets what is kept, in order.
 */
export function MediaEditor({
  files,
  rules,
  onDone,
  onCancel,
}: {
  files: File[];
  rules: MediaRules;
  onDone(files: File[]): void;
  onCancel(): void;
}) {
  const { t } = useTranslation("media");
  // The surface opens the editor only with something to edit: the first such file is there.
  const [index, setIndex] = useState(() => nextEditable(files, rules, 0));
  const [kept, setKept] = useState<File[]>(() => files.slice(0, index));
  /** The file being edited has been changed. */
  const [edited, setEdited] = useState(false);
  const file = files[index];

  const finish = (result: File | null) => {
    const next = nextEditable(files, rules, index + 1);
    const done = [...kept, ...(result ? [result] : []), ...files.slice(index + 1, next)];
    // Nothing left to edit: what was kept goes to the surface.
    if (next >= files.length) return onDone(done);
    setKept(done);
    setIndex(next);
    setEdited(false);
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onCancel()}
      title={t("editor.title")}
      description={
        files.length > 1 ? t("editor.queue", { index: index + 1, count: files.length }) : undefined
      }
      className="sm:w-[min(36rem,calc(100vw-2rem))]"
    >
      {/* Of files edited one after the other, those done count too. */}
      <UnsentChoices changed={edited || kept.some((each) => !files.includes(each))} />
      {file && (
        <FileEditor
          key={index}
          file={file}
          rules={rules}
          edited={edited}
          onEdited={setEdited}
          onDone={finish}
          several={files.length > 1}
          onKeepRest={
            index + 1 < files.length ? () => onDone([...kept, ...files.slice(index)]) : undefined
          }
        />
      )}
    </Dialog>
  );
}

/** The next file from `from` that the surface's tools can edit (files.length when none). */
function nextEditable(files: File[], rules: MediaRules, from: number): number {
  for (let index = from; index < files.length; index++)
    if (toolsFor(rules, files[index]!).length > 0) return index;
  return files.length;
}

/** One file: the tools to choose from, or straight into the only one. `null` drops the file. */
function FileEditor({
  file,
  rules,
  edited,
  onEdited,
  onDone,
  several,
  onKeepRest,
}: {
  file: File;
  rules: MediaRules;
  edited: boolean;
  onEdited(edited: boolean): void;
  onDone(file: File | null): void;
  /** It is one of several. */
  several: boolean;
  /** Uses this one and those after it as they are; none after the last. */
  onKeepRest?: () => void;
}) {
  const { t } = useTranslation("media");
  const tools = toolsFor(rules, file);
  const video = kindOf(file) === "video";
  const [current, setCurrent] = useState(file);
  /** A video longer than the surface takes must be trimmed; null until known. */
  const [tooLong, setTooLong] = useState<boolean | null>(
    video && rules.maxVideoSeconds ? null : false,
  );
  // A picture for a frame of its own (a profile picture) must be cropped to it.
  const mustCrop = !video && rules.aspect !== undefined && tools.includes("crop");
  const single = tools.length === 1;
  const [tool, setTool] = useState<EditTool | null>(
    single || mustCrop ? (mustCrop ? "crop" : tools[0]!) : null,
  );

  useEffect(() => {
    if (!video || !rules.maxVideoSeconds) return;
    let cancelled = false;
    videoDuration(file).then(
      (seconds) => !cancelled && setTooLong(seconds > rules.maxVideoSeconds! + 0.5),
      () => !cancelled && setTooLong(false),
    );
    return () => {
      cancelled = true;
    };
  }, [file]);

  if (tooLong === null)
    return (
      <div className="grid h-40 place-items-center">
        <Spinner className="size-7" />
      </div>
    );

  const required = (mustCrop || tooLong) && !edited;
  /** Leaving a tool without applying it: back to the choice, or (the only tool) use the file as it is. */
  const back = () => {
    if (!single && !required) setTool(null);
    else onDone(required ? null : current);
  };
  /** The only tool, and optional: leaving it uses the file as it is. */
  const asIs = single && !required;
  const backLabel = asIs ? t("editor.skip") : t("editor.cancel");
  const applied = (result: File) => {
    if (single) onDone(result);
    else {
      onEdited(true);
      setCurrent(result);
      setTool(null);
    }
  };

  if (tool === "crop")
    return (
      <CropTool
        file={current}
        aspect={rules.aspect}
        round={rules.round}
        onApply={applied}
        applyLabel={t("editor.done")}
        onCancel={back}
        cancelLabel={backLabel}
        cancelKeeps={asIs}
      />
    );
  if (tool === "cutout")
    return (
      <CutoutEditor
        file={current}
        frame="picture"
        onDone={(blob) => {
          const name = current.name.replace(/\.[^.]+$/, "") || "picture";
          applied(new File([blob], `${name}.webp`, { type: blob.type }));
        }}
        doneLabel={t("editor.done")}
        onBack={back}
        backLabel={backLabel}
      />
    );
  if (tool === "trim")
    return (
      <TrimTool
        file={current}
        maxSeconds={rules.maxVideoSeconds}
        onApply={applied}
        applyLabel={t("editor.done")}
        onCancel={back}
        cancelLabel={backLabel}
        cancelKeeps={asIs}
      />
    );

  return (
    <div className="flex flex-col gap-3" data-testid="media-editor">
      <Preview file={current} />
      <fieldset aria-label={t("editor.tools")} className="flex justify-center gap-2">
        {tools.map((value) => {
          const Icon = ICONS[value];
          return (
            <Button
              key={value}
              variant="secondary"
              size="sm"
              icon={<Icon className="size-4" />}
              onClick={() => setTool(value)}
            >
              {t(`editor.tool.${value}`)}
            </Button>
          );
        })}
      </fieldset>
      {/* Each line stays where it is while the editor is open: nothing comes under a finger that pressed another. */}
      <StackedAnswers>
        <Button block onClick={() => onDone(current)}>
          {edited ? t("editor.done") : t("editor.skip")}
        </Button>
        <Button
          variant="ghost"
          block
          disabled={!edited}
          onClick={() => {
            setCurrent(file);
            onEdited(false);
          }}
        >
          {t("editor.reset")}
        </Button>
        {several && (
          <Button variant="ghost" block disabled={!onKeepRest} onClick={onKeepRest}>
            {t("editor.skipRest")}
          </Button>
        )}
      </StackedAnswers>
    </div>
  );
}

/**
 * What there is of the file now. The room for it has one height whatever its shape: cropped or turned,
 * the picture changes and the buttons under it stay where they are.
 */
function Preview({ file }: { file: File }) {
  const { t } = useTranslation("media");
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const created = URL.createObjectURL(file);
    setUrl(created);
    return () => URL.revokeObjectURL(created);
  }, [file]);
  const checkered = {
    backgroundImage: "repeating-conic-gradient(var(--surface-3) 0% 25%, transparent 0% 50%)",
    backgroundSize: "20px 20px",
  };
  return (
    <div
      className="sticker w-full shrink-0 overflow-hidden rounded-2xl bg-surface"
      style={checkered}
    >
      <div className="h-[50dvh]">
        {url &&
          (kindOf(file) === "video" ? (
            <video src={url} controls muted playsInline className="size-full object-contain" />
          ) : (
            <img
              src={url}
              alt={t("editor.stage")}
              className="size-full object-contain"
              data-testid="editor-preview"
            />
          ))}
      </div>
    </div>
  );
}
