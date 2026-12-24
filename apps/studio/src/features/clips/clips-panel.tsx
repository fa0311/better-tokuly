import type { live } from "@tokuly/api";
import { clipSourceOf, isOpenStreamVisibility } from "@tokuly/core/live";
import { Scissors } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { ClipEditorDialog } from "./clip-editor";
import { ClipGrid } from "./clip-grid";

/**
 * The clips of one stream, on its page, and the way to cut one: out of its last minutes while it is
 * on air, out of its archive afterwards.
 */
export function ClipsPanel({
  stream,
  onOpenClip,
}: {
  stream: live.Stream;
  onOpenClip(clipId: string): void;
}) {
  const { t } = useTranslation("live");
  const [making, setMaking] = useState(false);
  const summary = stream.summary;
  if (!summary) return null;
  const open = isOpenStreamVisibility(summary.visibility);
  const source = clipSourceOf(stream);
  return (
    <section className="flex flex-col gap-3 rounded-card bg-surface p-4" data-testid="clips">
      <header className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-2 font-black">
            <Scissors className="size-5 text-brand" />
            {t("clip.listTitle")}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            {!open ? t("studio:clips.notOpen") : source ? t("clip.emptyBody") : t("clip.noDvrBody")}
          </p>
        </div>
        <Button size="sm" disabled={!source} onClick={() => setMaking(true)}>
          {t("clip.make")}
        </Button>
      </header>
      <ClipGrid kind="stream" id={summary.id} onOpen={onOpenClip}>
        <p className="py-2 text-sm font-bold text-ink-faint">{t("clip.emptyTitle")}</p>
      </ClipGrid>
      <ClipEditorDialog
        stream={stream}
        open={making}
        onClose={() => setMaking(false)}
        onMade={onOpenClip}
      />
    </section>
  );
}
