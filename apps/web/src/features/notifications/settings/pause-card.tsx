import { type notify, toMillis } from "@tokuly/api";
import { formatUntil } from "@tokuly/core/format";
import { CirclePause, Play } from "lucide-react";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { IconTile } from "#/components/ui/icon-tile";
import { InFlight } from "#/components/ui/plain-button";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { usePreferenceActions } from "../preferences";

/** How long a pause can be asked for, in seconds; 0 = until resumed. */
const DURATIONS = [
  { seconds: 30 * 60, key: "pause.durations.30m" },
  { seconds: 60 * 60, key: "pause.durations.1h" },
  { seconds: 8 * 60 * 60, key: "pause.durations.8h" },
  { seconds: 24 * 60 * 60, key: "pause.durations.24h" },
  { seconds: 0, key: "pause.durations.manual" },
] as const;

/** Pause every push for a while (the inbox keeps filling), or resume. */
export function PauseCard({ preferences }: { preferences: notify.Preferences }) {
  const { t, i18n } = useTranslation("notifications");
  const actions = usePreferenceActions();
  const now = useNow(15_000);
  const until = toMillis(preferences.pushPause?.until);
  // A timed pause ends by itself; do not wait for the next fetch to say so.
  const paused = Boolean(preferences.pushPause?.paused) && (until === 0 || until > now);
  const busy = actions.pause.isPending || actions.resume.isPending;

  return (
    <Card>
      <div className="flex items-start gap-3">
        <IconTile look="raised" tint={paused ? "bg-sun" : "bg-surface-3 text-ink"} size="xl">
          <CirclePause />
        </IconTile>
        <div className="min-w-0 flex-1">
          <Heading>
            <span className="flex flex-wrap items-center gap-2">
              {t("pause.title")}
              {paused && <Chip className="bg-sun text-[#17122b]">{t("pause.active")}</Chip>}
            </span>
          </Heading>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft" aria-live="polite">
            {paused
              ? until
                ? t("pause.until", { when: formatUntil(until, now, i18n.language) })
                : t("pause.untilResumed")
              : t("pause.lead")}
          </p>
        </div>
      </div>
      {paused ? (
        <Button
          variant="lime"
          className="mt-4"
          icon={<Play className="size-4" />}
          loading={actions.resume.isPending}
          onClick={() => actions.resume.mutate()}
        >
          {t("pause.resume")}
        </Button>
      ) : (
        <InFlight value={busy}>
          <fieldset className="mt-4 flex flex-wrap gap-2">
            <legend className="sr-only">{t("pause.choose")}</legend>
            {DURATIONS.map((duration) => (
              <Button
                key={duration.seconds}
                variant="secondary"
                size="sm"
                onClick={() => actions.pause.mutate(duration.seconds)}
              >
                {t(duration.key)}
              </Button>
            ))}
          </fieldset>
        </InFlight>
      )}
    </Card>
  );
}
