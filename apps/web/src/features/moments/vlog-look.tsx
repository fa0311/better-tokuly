import {
  extendStroke,
  filterMatrix,
  framePoint,
  type Size,
  startStroke,
  strokePath,
  undoStroke,
  VLOG_FILTERS,
  VLOG_INKS,
  type VlogInk,
  type VlogLook,
} from "@tokuly/core/moments";
import { luminance } from "@tokuly/core/theme";
import { Check, Undo2 } from "lucide-react";
import { type PointerEvent, useId, useState } from "react";
import { Button } from "#/components/ui/button";
import { Choice, ChoiceChips, ChoiceGroup } from "#/components/ui/choice-chips";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/**
 * The filmed clip on a loop with its look, framed as everybody will see it, and the filter and the
 * pen under it. The look is only shown here: the server makes it part of the video.
 */
export function VlogLookEditor({
  src,
  look,
  onChange,
  disabled,
}: {
  src: string | undefined;
  look: VlogLook;
  onChange(change: (look: VlogLook) => VlogLook): void;
  disabled: boolean;
}) {
  const { t } = useTranslation("moments");
  const [ink, setInk] = useState<VlogInk>();
  const [frame, setFrame] = useState<Size>();
  const filterId = useId();
  const matrix = filterMatrix(look.filter);
  const drawing = ink !== undefined && frame !== undefined && !disabled;

  const pointOf = ({ currentTarget, clientX, clientY }: PointerEvent, frame: Size) => {
    const box = currentTarget.getBoundingClientRect();
    return framePoint(box, frame, clientX - box.left, clientY - box.top);
  };

  return (
    <>
      <div
        className={cn(
          "relative mx-auto aspect-[3/4] w-full max-w-72 overflow-hidden rounded-card bg-black",
          drawing && "cursor-crosshair touch-none",
        )}
        data-testid="vlog-canvas"
        onPointerDown={(event) => {
          if (!drawing || !event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          const point = pointOf(event, frame);
          onChange((look) => startStroke(look, ink, point));
        }}
        onPointerMove={(event) => {
          if (!drawing || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const point = pointOf(event, frame);
          onChange((look) => extendStroke(look, point));
        }}
      >
        <video
          src={src}
          autoPlay
          loop
          muted
          playsInline
          className="size-full object-cover"
          style={matrix && { filter: `url(#${CSS.escape(filterId)})` }}
          onLoadedMetadata={({ currentTarget: { videoWidth: width, videoHeight: height } }) =>
            setFrame({ width, height })
          }
          data-testid="vlog-preview"
        />
        {frame && (
          <svg
            aria-hidden
            viewBox={`0 0 ${frame.width} ${frame.height}`}
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 size-full"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {matrix && (
              <filter id={filterId} colorInterpolationFilters="sRGB">
                <feColorMatrix type="matrix" values={matrix.join(" ")} />
              </filter>
            )}
            {look.strokes.map((stroke, index) => (
              <path
                // A line is only ever added or taken off at the end.
                key={index}
                d={strokePath(stroke, frame)}
                stroke={stroke.color}
                strokeWidth={stroke.width * frame.width}
              />
            ))}
          </svg>
        )}
      </div>
      <ChoiceChips
        rail
        label={t("vlog.look.filter")}
        options={VLOG_FILTERS.map(({ value, label }) => ({ value, label: t(label) }))}
        value={look.filter}
        onChange={(filter) => {
          if (!disabled) onChange((look) => ({ ...look, filter }));
        }}
      />
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <ChoiceGroup
            toggle
            label={t("vlog.look.draw")}
            value={ink}
            onChange={setInk}
            disabled={disabled}
            className="flex"
          >
            {VLOG_INKS.map(({ value, label }) => (
              <Choice
                key={value}
                value={value}
                aria-label={t(label)}
                className="grid size-11 place-items-center rounded-full"
              >
                <span
                  className={cn(
                    "grid size-8 place-items-center rounded-full border-2",
                    ink === value ? "border-ink" : "border-line",
                  )}
                  style={{ background: value }}
                >
                  {ink === value && (
                    <Check
                      className="size-4"
                      strokeWidth={3}
                      color={luminance(value) < 0.18 ? "#ffffff" : "#1a1a1a"}
                    />
                  )}
                </span>
              </Choice>
            ))}
          </ChoiceGroup>
          <Button
            variant="secondary"
            size="icon"
            aria-label={t("vlog.look.undo")}
            icon={<Undo2 className="size-5" />}
            disabled={disabled || look.strokes.length === 0}
            onClick={() => onChange(undoStroke)}
          />
        </div>
        <p className="px-1 text-sm text-ink-soft">{t("vlog.look.drawHint")}</p>
      </div>
    </>
  );
}
