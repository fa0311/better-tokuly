import { Suspense, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import type { LatLng } from "./pin-map";

const PinMap = onDemand(() => import("./pin-map").then((module) => module.default), "notice");

/**
 * Where a plan's pin is put. Only the map is loaded late (its library is large): the line under it stands
 * from the start, so that nothing below moves when the map comes.
 */
export function PinField({
  value,
  onChange,
}: {
  value: LatLng | undefined;
  onChange(value: LatLng | undefined): void;
}) {
  const { t } = useTranslation("plans");
  const [drawn, setDrawn] = useState<boolean>();
  return (
    <div className="flex flex-col gap-2">
      <Suspense fallback={<Skeleton className="h-56" />}>
        <PinMap value={value} onChange={onChange} onDrawn={setDrawn} />
      </Suspense>
      <div className="flex min-h-9 items-center gap-2">
        <p className="min-w-0 flex-1 text-xs text-ink-faint">
          {t(drawn === false ? "plan.form.pinHintNoMap" : "plan.form.pinHint")}
        </p>
        {value && (
          <Button variant="ghost" size="sm" onClick={() => onChange(undefined)}>
            {t("plan.form.pinRemove")}
          </Button>
        )}
      </div>
    </div>
  );
}
