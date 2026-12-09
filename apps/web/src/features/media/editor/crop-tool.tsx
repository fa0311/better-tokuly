import { RotateCw } from "lucide-react";
import { useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Slider } from "#/components/ui/slider";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { renderCrop } from "./crop";

const MAX_ZOOM = 4;

type AspectChoice = "original" | "square" | "4:3" | "3:4" | "16:9";
const ASPECTS: Record<Exclude<AspectChoice, "original">, number> = {
  square: 1,
  "4:3": 4 / 3,
  "3:4": 3 / 4,
  "16:9": 16 / 9,
};

/**
 * Crop and rotate, on react-easy-crop: drag (or the arrow keys) to move, pinch / scroll / slide to
 * zoom, turn by quarters. A surface with a frame of its own (`aspect`: a profile picture, a
 * banner) crops to it; elsewhere the person picks the original proportions, a square or a common
 * shape. What is inside the frame is rendered in the browser and handed to `onApply`.
 */
export function CropTool({
  file,
  aspect,
  round = false,
  onApply,
  applyLabel,
  onCancel,
  cancelLabel,
}: {
  file: File;
  aspect?: number;
  /** Shows the frame as a profile picture is shown (rounded). */
  round?: boolean;
  onApply(file: File): void;
  applyLabel: string;
  onCancel(): void;
  cancelLabel: string;
}) {
  const { t } = useTranslation("media");
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [choice, setChoice] = useState<AspectChoice>("original");
  /** The framed part, in pixels of the turned picture. */
  const [area, setArea] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);

  // Decode the file: the cropper shows it, and the canvas draws from it.
  useEffect(() => {
    const url = URL.createObjectURL(file);
    const element = new Image();
    element.onload = () => setImage(element);
    element.onerror = () => setFailed(true);
    element.src = url;
    return () => {
      // A load that is abandoned must not report anything.
      element.onload = null;
      element.onerror = null;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const turned = rotation % 180 !== 0;
  const original = image
    ? turned
      ? image.naturalHeight / image.naturalWidth
      : image.naturalWidth / image.naturalHeight
    : 1;
  const frameAspect = aspect ?? (choice === "original" ? original : ASPECTS[choice]);
  const transparent = file.type === "image/png" || file.type === "image/webp";

  const apply = async () => {
    if (!image || !area) return;
    setBusy(true);
    try {
      const blob = await renderCrop(image, area, rotation, { transparent });
      const name = file.name.replace(/\.[^.]+$/, "") || "picture";
      onApply(new File([blob], `${name}.${transparent ? "webp" : "jpg"}`, { type: blob.type }));
    } catch {
      toast.error(t("editor.exportFailed"));
    } finally {
      setBusy(false);
    }
  };

  if (failed)
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <p className="text-5xl">🙈</p>
        <p className="font-black">{t("editor.loadFailed")}</p>
        <Button variant="secondary" onClick={onCancel}>
          {cancelLabel}
        </Button>
      </div>
    );

  return (
    <div className="flex flex-col gap-3" data-testid="crop-tool">
      <div
        role="application"
        // Dragging the picture moves the frame, not the sheet it is in.
        data-base-ui-swipe-ignore=""
        aria-label={t("editor.stage")}
        className={cn(
          "sticker relative mx-auto w-full overflow-hidden bg-surface-3",
          round ? "max-w-64 rounded-[27%]" : "rounded-2xl",
        )}
        style={{
          aspectRatio: String(frameAspect),
          maxWidth: round ? undefined : `min(100%, calc((92dvh - 22rem) * ${frameAspect}))`,
        }}
      >
        {image ? (
          <Cropper
            image={image.src}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={frameAspect}
            minZoom={1}
            maxZoom={MAX_ZOOM}
            objectFit="cover"
            showGrid={!round}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)}
            // Its styles come from the imported stylesheet, not a tag it writes into the page.
            disableAutomaticStylesInjection
            classes={{ cropAreaClassName: "border-0! text-transparent!" }}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-ink-faint">
            <Spinner className="size-7" />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span aria-hidden className="text-sm">
          🔍
        </span>
        <Slider
          label={t("editor.zoom")}
          value={zoom}
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          valueText={`${Math.round(zoom * 100)}%`}
          disabled={!image}
          onChange={setZoom}
        />
        <Button
          size="icon"
          variant="ghost"
          aria-label={t("editor.rotate")}
          disabled={!image}
          onClick={() => setRotation((current) => (current + 90) % 360)}
        >
          <RotateCw className="size-5" />
        </Button>
      </div>

      {aspect === undefined && (
        <div
          role="radiogroup"
          aria-label={t("editor.tool.crop")}
          className="flex flex-wrap justify-center gap-1 rounded-full bg-surface-2 p-1"
        >
          {(["original", "square", "4:3", "3:4", "16:9"] as const).map((value) => (
            // biome-ignore lint/a11y/useSemanticElements: a segmented control, not a form field.
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={choice === value}
              onClick={() => {
                setChoice(value);
                setCrop({ x: 0, y: 0 });
              }}
              className={cn(
                "h-9 min-w-11 rounded-full px-3 text-sm font-bold",
                choice === value ? "sticker-sm bg-surface text-ink" : "text-ink-soft",
              )}
            >
              {value === "original"
                ? t("editor.aspect.original")
                : value === "square"
                  ? t("editor.aspect.square")
                  : value}
            </button>
          ))}
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </Button>
        <Button onClick={() => void apply()} loading={busy} disabled={!image || !area}>
          {applyLabel}
        </Button>
      </div>
    </div>
  );
}
