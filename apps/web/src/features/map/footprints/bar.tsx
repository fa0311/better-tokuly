import { useQuery } from "@tanstack/react-query";
import { personQuery } from "@tokuly/core/profile";
import { ChartNoAxesColumn } from "lucide-react";
import { useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Tabs } from "#/components/ui/tabs";
import { profileClient } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { useFootprints } from "../footprints-layer";
import { useIsWide } from "../sheet";
import { MapStateBar } from "../state-bar";
import { useMapUi } from "../ui-store";

/** The layer's bar: whose あしあと the map shows, one line about it, and the way to its numbers. */
export function FootprintsBar({
  note,
  line,
  cells,
  retry,
}: {
  /** What the line is about, for a test to wait for. */
  note: string;
  line: string | undefined;
  cells: number;
  retry(): void;
}) {
  const { t } = useTranslation(["map", "common"]);
  const nameOf = useNameOf();
  const wide = useIsWide();
  const { of = "me", show, leave } = useFootprints();
  const person = of !== "me" && of !== "all";
  const { data } = useQuery({ ...personQuery(profileClient, of), enabled: person });
  const { open, close } = useMapUi();
  return (
    <MapStateBar
      state="footprints"
      note={line}
      failed={note === "failed"}
      action={
        note === "failed" && (
          <button
            type="button"
            data-testid="footprints-retry"
            onClick={retry}
            className="h-11 shrink-0 rounded-full px-3 text-xs font-black text-brand hover:bg-surface-2"
          >
            {t("common:actions.retry")}
          </button>
        )
      }
      data-state={note}
      data-cells={cells}
      onLeave={leave}
    >
      <div className="flex items-center justify-between gap-2 px-2 pb-1">
        <Tabs
          className="min-w-0"
          items={[
            { value: "me", label: t("footprints.me") },
            { value: "all", label: t("footprints.all") },
            ...(person ? [{ value: of, label: nameOf({ user: data?.profile?.user }) || "…" }] : []),
          ]}
          value={of}
          onChange={show}
        />
        {/* Beside a wide map the numbers stand by themselves: whatever is over them goes. */}
        <Button
          variant="secondary"
          size="sm"
          className="shrink-0"
          icon={<ChartNoAxesColumn className="size-4" />}
          onClick={() => (wide ? close() : open({ kind: "footprints" }))}
        >
          {t("footprints.numbers")}
        </Button>
      </div>
    </MapStateBar>
  );
}
