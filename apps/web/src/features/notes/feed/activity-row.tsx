import { feed, toMillis } from "@tokuly/api";
import { kindEmoji } from "@tokuly/core/feed";
import { Globe, Lock, UsersRound } from "lucide-react";
import type { ReactNode } from "react";
import { useOpenPath } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

const AUDIENCE: Record<feed.ActivityAudience, { key: string; icon: typeof Globe }> = {
  [feed.ActivityAudience.UNSPECIFIED]: { key: "private", icon: Lock },
  [feed.ActivityAudience.PRIVATE]: { key: "private", icon: Lock },
  [feed.ActivityAudience.FRIENDS]: { key: "friends", icon: UsersRound },
  [feed.ActivityAudience.PUBLIC]: { key: "public", icon: Globe },
};

/**
 * One entry of an activity log (the viewer's own, or a profile's): the time,
 * what happened, who may see it, and a way to the thing it is about.
 */
export function ActivityRow({
  activity,
  showAudience,
  trailing,
}: {
  activity: feed.Activity;
  /** Say who may see the entry (the viewer's own log). */
  showAudience?: boolean;
  trailing?: ReactNode;
}) {
  const { t, i18n } = useTranslation("notes");
  const open = useOpenPath();
  const when = new Date(toMillis(activity.occurredAt));
  const audience = AUDIENCE[activity.audience] ?? AUDIENCE[feed.ActivityAudience.PRIVATE];
  const hidden = activity.hiddenFromOthers;
  const AudienceIcon = hidden ? Lock : audience.icon;
  const audienceLabel = hidden
    ? t("activity.audience.hidden")
    : t(`audience:who.${audience.key}.label`);

  return (
    <div className="flex items-center gap-1 rounded-2xl bg-surface pr-1" data-testid="activity">
      <button
        type="button"
        disabled={!activity.path}
        onClick={() => open(activity.path)}
        className={cn(
          "flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-3 py-2.5 text-left",
          activity.path && "hover:bg-surface-2",
        )}
      >
        {activity.imageUrl ? (
          <img
            src={activity.imageUrl}
            alt=""
            loading="lazy"
            className="size-11 shrink-0 rounded-xl border-2 border-ink object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-xl"
          >
            {kindEmoji(activity.kind)}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-[15px] font-bold leading-snug">
            {activity.summary}
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-ink-faint">
            <time dateTime={when.toISOString()}>
              {when.toLocaleTimeString(i18n.language, { hour: "2-digit", minute: "2-digit" })}
            </time>
            <span aria-hidden>·</span>
            <span className="truncate">{activity.kindLabel}</span>
            {showAudience && (
              <span
                className={cn("inline-flex shrink-0 items-center gap-0.5", hidden && "text-coral")}
                title={audienceLabel}
              >
                <AudienceIcon className="size-3.5" aria-hidden />
                <span className="sr-only sm:not-sr-only">{audienceLabel}</span>
              </span>
            )}
          </span>
        </span>
      </button>
      {trailing}
    </div>
  );
}
