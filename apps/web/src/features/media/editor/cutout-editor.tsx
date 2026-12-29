import { errorReason, media } from "@tokuly/api";
import { MEDIA_ANSWERS } from "@tokuly/core/media/answers";
import {
  BRUSH,
  type CutoutFrame,
  type CutoutSettings,
  CutoutStage,
  type CutoutState,
  type CutoutTool,
  STAMP_SIZE,
  TOLERANCE,
  ZOOM_STEP,
} from "@tokuly/cutout";
import {
  Eraser,
  Hand,
  Maximize,
  Paintbrush,
  Redo2,
  RotateCcw,
  Sparkles,
  Undo2,
  Wand2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { type ComponentType, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { Slider } from "#/components/ui/slider";
import { PaneSpinner } from "#/components/ui/spinner";
import { SwitchRow } from "#/components/ui/switch";
import { UnsentChoices } from "#/components/unsent-choices";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useHotkeys } from "#/lib/hotkeys";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";

/**
 * The cut-out: removes a picture's background by the server's model, by brush or by colour, and
 * optionally adds a white sticker outline. `frame="stamp"` frames it in the square stamp (move,
 * pinch or scroll to zoom) and hands back a transparent 512 px image; `frame="picture"` keeps the
 * whole picture at its working size (zooming only helps the brush) and hands that back.
 */
export function CutoutEditor({
  file,
  frame,
  onBack,
  backLabel,
  onDone,
  doneLabel,
}: {
  file: Blob;
  frame: CutoutFrame;
  onBack(): void;
  backLabel: string;
  onDone(image: Blob): void;
  doneLabel: string;
}) {
  const { t } = useTranslation("media");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage = useRef<CutoutStage | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [settings, setSettings] = useState<CutoutSettings>({
    tool: "move",
    brush: BRUSH.start,
    tolerance: TOLERANCE.start,
    outline: frame === "stamp",
  });
  const { tool, brush, tolerance, outline } = settings;
  const change = (part: Partial<CutoutSettings>) => setSettings({ ...settings, ...part });
  const [state, setState] = useState<CutoutState>({
    width: STAMP_SIZE,
    height: STAMP_SIZE,
    canUndo: false,
    canRedo: false,
  });
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [exporting, setExporting] = useState(false);
  const [finding, setFinding] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setStatus("loading");
    const current = new CutoutStage(canvas, {
      frame,
      settings,
      onState: setState,
      onCursor: setCursor,
    });
    stage.current = current;
    current.load(file).then(
      () => stage.current === current && setStatus("ready"),
      () => stage.current === current && setStatus("failed"),
    );
    return () => {
      current.dispose();
      stage.current = null;
    };
  }, [file, frame]);

  useEffect(() => stage.current?.set(settings), [settings]);

  /**
   * Removes the background: the server's model finds the subject. Where this
   * server has no model, the colour of the corners is flooded away instead,
   * and the 範囲 slider tunes it.
   */
  const removeBackground = async () => {
    const current = stage.current;
    if (!current) return;
    setFinding(true);
    try {
      const found = await cutOutSubject(current).catch((error: unknown) => {
        if (errorReason(error) !== "CUTOUT_UNAVAILABLE") throw error;
        return stage.current !== current || current.cutColour();
      });
      if (!found) say(MEDIA_ANSWERS, "editor.cutout.magicNothing");
    } catch (error) {
      if (stage.current === current) toast.error(errorMessage(error, { namespace: "media" }));
    } finally {
      setFinding(false);
    }
  };

  const finish = async () => {
    const current = stage.current;
    if (!current) return;
    setExporting(true);
    try {
      const image = await current.export();
      if (image) onDone(image);
      else say(MEDIA_ANSWERS, "editor.cutout.nothingLeft");
    } catch {
      say(MEDIA_ANSWERS, "editor.exportFailed");
    } finally {
      setExporting(false);
    }
  };

  // Undo and redo from the keyboard (not in a text field, whose own undo it is).
  useHotkeys(
    "mod+z, mod+shift+z",
    (_event, { shift }) => (shift ? stage.current?.redo() : stage.current?.undo()),
    { preventDefault: true },
  );

  // ── UI ──

  if (status === "failed") {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <p className="text-5xl">🙈</p>
        <p className="font-black">{t("editor.loadFailed")}</p>
        <Button variant="secondary" onClick={onBack}>
          {backLabel}
        </Button>
      </div>
    );
  }

  const brushing = tool === "erase" || tool === "restore";
  return (
    <div className="flex flex-col gap-3">
      <UnsentChoices changed={state.canUndo} />
      {/* As large as the sheet allows while every control below still fits without scrolling. */}
      <div
        className="relative mx-auto w-full"
        style={{
          aspectRatio: `${state.width} / ${state.height}`,
          maxWidth: `min(26rem, calc(max(11rem, calc(92dvh - 26.5rem)) * ${state.width / state.height}))`,
        }}
      >
        {/* The checkerboard shows what is transparent. */}
        <div
          className="sticker absolute inset-0 overflow-hidden rounded-[1.75rem] bg-surface"
          style={{
            backgroundImage:
              "repeating-conic-gradient(var(--surface-3) 0% 25%, transparent 0% 50%)",
            backgroundSize: "24px 24px",
          }}
        >
          {status === "loading" && <PaneSpinner />}
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={t("editor.cutout.stage")}
            data-testid="cutout-stage"
            className={cn(
              "absolute inset-0 size-full touch-none select-none",
              status === "loading" && "invisible",
              tool === "move"
                ? "cursor-grab active:cursor-grabbing"
                : brushing
                  ? "cursor-none"
                  : "cursor-crosshair",
            )}
          />
          {brushing && cursor && (
            <span
              aria-hidden
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgb(23_18_43)]"
              style={{
                left: `${(cursor.x / state.width) * 100}%`,
                top: `${(cursor.y / state.height) * 100}%`,
                width: `${(brush / state.width) * 100}%`,
                height: `${(brush / state.height) * 100}%`,
              }}
            />
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <ChoiceGroup
          label={t("editor.cutout.tools")}
          value={tool}
          onChange={(value) => change({ tool: value })}
          className="inline-flex gap-1 rounded-full bg-surface-2 p-1"
        >
          <ToolButton
            current={tool}
            value="move"
            icon={Hand}
            label={t("editor.cutout.tool.move")}
          />
          <ToolButton
            current={tool}
            value="erase"
            icon={Eraser}
            label={t("editor.cutout.tool.erase")}
          />
          <ToolButton
            current={tool}
            value="restore"
            icon={Paintbrush}
            label={t("editor.cutout.tool.restore")}
          />
          <ToolButton
            current={tool}
            value="wand"
            icon={Wand2}
            label={t("editor.cutout.tool.wand")}
          />
        </ChoiceGroup>
        <div className="flex gap-1">
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t("editor.cutout.undo")}
            disabled={!state.canUndo}
            onClick={() => stage.current?.undo()}
          >
            <Undo2 className="size-5" />
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t("editor.cutout.redo")}
            disabled={!state.canRedo}
            onClick={() => stage.current?.redo()}
          >
            <Redo2 className="size-5" />
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t("editor.cutout.reset")}
            title={t("editor.cutout.reset")}
            disabled={status !== "ready"}
            onClick={() => stage.current?.reset()}
          >
            <RotateCcw className="size-5" />
          </Button>
        </div>
      </div>

      <div className="flex min-h-11 items-center gap-3 rounded-2xl bg-surface-2 px-3 py-1.5">
        {tool === "move" ? (
          <>
            <p className="min-w-0 flex-1 text-sm font-bold text-ink-soft">
              {t("editor.cutout.moveHint")}
            </p>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={t("editor.cutout.zoomOut")}
              onClick={() => stage.current?.zoom(1 / ZOOM_STEP)}
            >
              <ZoomOut className="size-5" />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={t("editor.cutout.zoomIn")}
              onClick={() => stage.current?.zoom(ZOOM_STEP)}
            >
              <ZoomIn className="size-5" />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={t("editor.cutout.fit")}
              onClick={() => stage.current?.fit()}
            >
              <Maximize className="size-5" />
            </Button>
          </>
        ) : brushing ? (
          <LabelledSlider
            label={t("editor.cutout.brushSize")}
            min={BRUSH.min}
            max={BRUSH.max}
            value={brush}
            onChange={(value) => change({ brush: value })}
          />
        ) : (
          <p className="min-w-0 flex-1 text-sm font-bold text-ink-soft">
            {t("editor.cutout.wandHint")}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 rounded-2xl border-2 border-line py-0.5 pr-3 pl-2">
        <Button
          variant="lime"
          size="sm"
          className="shrink-0"
          icon={<Sparkles className="size-4" />}
          disabled={status !== "ready"}
          loading={finding}
          onClick={() => void removeBackground()}
        >
          {t("editor.cutout.magic")}
        </Button>
        <LabelledSlider
          label={t("editor.cutout.tolerance")}
          min={TOLERANCE.min}
          max={TOLERANCE.max}
          value={tolerance}
          onChange={(value) => change({ tolerance: value })}
        />
      </div>
      <div className="rounded-2xl border-2 border-line">
        <SwitchRow
          label={t("editor.cutout.outline")}
          checked={outline}
          onChange={(value) => change({ outline: value })}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onBack} disabled={exporting}>
          {backLabel}
        </Button>
        <Button
          onClick={() => void finish()}
          loading={exporting}
          disabled={status !== "ready" || finding}
        >
          {doneLabel}
        </Button>
      </div>
    </div>
  );
}

/**
 * Cuts the picture on `stage` out by the server's model: its working picture goes there as a
 * JPEG, the mask that comes back is applied. False when the model found no background.
 */
async function cutOutSubject(stage: CutoutStage): Promise<boolean> {
  const jpeg = await stage.jpeg();
  const { mask } = await api()
    .service(media.MediaService)
    .cutOutSubject({ image: new Uint8Array(await jpeg.arrayBuffer()) });
  return stage.cutSubject(new Blob([mask as BlobPart], { type: "image/png" }));
}

function ToolButton({
  current,
  value,
  icon: Icon,
  label,
}: {
  current: CutoutTool;
  value: CutoutTool;
  icon: ComponentType<{ className?: string }>;
  label: string;
}) {
  const active = current === value;
  return (
    <Choice
      value={value}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-bold transition-colors",
        active ? "sticker-sm bg-surface text-ink" : "text-ink-soft hover:text-ink",
      )}
    >
      <Icon className="size-[18px]" />
      {active && <span className="max-sm:hidden">{label}</span>}
    </Choice>
  );
}

/** A slider with its name written beside it. */
function LabelledSlider({
  label,
  min,
  max,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange(value: number): void;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5 text-sm font-bold text-ink-soft">
      <span className="shrink-0">{label}</span>
      <Slider
        label={label}
        min={min}
        max={max}
        value={value}
        onChange={onChange}
        className="min-w-0 flex-1"
      />
    </div>
  );
}
