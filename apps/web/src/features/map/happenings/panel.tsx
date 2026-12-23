import { useEffect } from "react";
import { nameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { useHappenings } from "../happenings-store";
import { MapSheet } from "../sheet";
import { useMapUi } from "../ui-store";
import { useUntil } from "./layer";
import { useOpenHappening } from "./open";

/** Everything at one pin or place, when it is more than the one thing drawn there. */
export function HappeningsPanel({ ids }: { ids: readonly string[] }) {
  const { t } = useTranslation("map");
  const { close } = useMapUi();
  const shown = useHappenings((state) => state.layer.shown);
  const open = useOpenHappening();
  const until = useUntil();
  // What left the layer (a pin that is no longer seen, a story taken back) leaves the list too.
  const things = shown.filter((thing) => ids.includes(thing.id));
  const gone = things.length === 0;
  useEffect(() => {
    if (gone) close();
  }, [gone, close]);
  return (
    <MapSheet title={t("happenings.title")} onClose={close} testId="happenings-panel">
      <ul className="flex flex-col gap-1">
        {things.map((thing) => (
          <li key={thing.id}>
            <button
              type="button"
              onClick={() => open(thing)}
              className="pressable flex min-h-14 w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-surface-2"
            >
              <span className="relative shrink-0">
                {thing.user ? (
                  <Avatar user={thing.user} size="md" />
                ) : (
                  <span className="grid size-11 place-items-center rounded-2xl bg-surface-2 text-xl">
                    {thing.emoji}
                  </span>
                )}
                {thing.user && (
                  <span className="absolute -right-1.5 -bottom-1.5 text-base" aria-hidden>
                    {thing.emoji}
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-xs font-bold text-ink-soft">
                  {(thing.user
                    ? [nameOf({ user: thing.user }), compactAge(thing.startedAt)]
                    : [t(`happenings.kinds.${thing.kind}`), until(thing)]
                  )
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <span className="line-clamp-2 text-sm font-black">
                  {thing.title || t(`happenings.kinds.${thing.kind}`)}
                </span>
              </span>
              {thing.picture && (
                <img
                  src={thing.picture}
                  alt=""
                  className="size-11 shrink-0 rounded-xl object-cover"
                />
              )}
            </button>
          </li>
        ))}
      </ul>
    </MapSheet>
  );
}
