import { MAP_STATES, type MapState } from "@tokuly/core/map";
import { Footprints, History, type LucideIcon, Sparkles, Target, X } from "lucide-react";
import type { ReactNode } from "react";
import { Heading } from "#/components/ui/block";
import { OfflineInstead } from "#/components/ui/offline-line";
import { cn } from "#/lib/cn";
import { useBackToClose } from "#/lib/overlay-history";
import { useStandsOnBottom } from "#/lib/toast-room";
import { useTranslation } from "#/lib/use-translation";
import { useHappenings } from "./happenings-store";
import { useCoveredInset, useIsWide, useLeavesFocusToMap } from "./sheet";
import { useMapUi } from "./ui-store";

const ICONS: Record<MapState, LucideIcon> = {
  replay: History,
  meet: Target,
  footprints: Footprints,
  calm: Sparkles,
};

/**
 * The one bar for a state of the map, in one place: what the map shows, one line about it, and the ✕
 * that leaves it; below that, what works the state, where it has something. Back leaves it too:
 * あしあと because it is in the address, the others by an entry of their own; except the calm map,
 * which is how the map is kept and there again on the next visit.
 */
export function MapStateBar({
  state,
  note,
  failed = false,
  action,
  onLeave,
  children,
  ...data
}: {
  state: MapState;
  note?: string | null;
  /** The note says that something did not work. */
  failed?: boolean;
  /** The one thing to do about the note. */
  action?: ReactNode;
  onLeave(): void;
  children?: ReactNode;
  "data-state"?: string;
  "data-cells"?: number;
  "aria-busy"?: boolean;
}) {
  const { t } = useTranslation("map");
  const wide = useIsWide();
  // A sheet over it on a phone lies where it is.
  const covered = useMapUi(({ stack }) => stack.length > 0) && !wide;
  const ref = useCoveredInset<HTMLElement>("bottom", !covered);
  // Toasts stop above it: it is how the state is left.
  const stands = useStandsOnBottom(ref);
  useBackToClose(state === "replay" || state === "meet", onLeave, { state: true });
  useLeavesFocusToMap();
  const Icon = ICONS[state];
  const name = t(MAP_STATES[state].name);
  const leave = t(MAP_STATES[state].leave);
  return (
    <section
      ref={covered ? ref : stands}
      aria-label={name}
      data-testid={`${state}-bar`}
      inert={covered}
      className={cn(
        "glass sticker absolute inset-x-3 bottom-[5.5rem] z-20 mx-auto max-w-xl rounded-3xl py-1 md:right-24 md:bottom-12 md:left-[26.5rem]",
        covered && "invisible",
      )}
      {...data}
    >
      <div className="flex h-12 items-center gap-2.5 pr-1 pl-4">
        <Icon className="size-5 shrink-0 text-brand" aria-hidden />
        <div className="min-w-0 flex-1">
          <Heading level={4} oneLine>
            {name}
          </Heading>
          <OfflineInstead className="text-xs">
            <p
              role="status"
              data-testid={`${state}-note`}
              className={cn(
                "h-4 truncate text-xs leading-4 font-bold",
                failed ? "text-danger" : "text-ink-soft",
              )}
            >
              {note}
            </p>
          </OfflineInstead>
        </div>
        {action}
        <button
          type="button"
          aria-label={leave}
          title={leave}
          data-testid={`${state}-close`}
          onClick={onLeave}
          className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface-2"
        >
          <X className="size-5" />
        </button>
      </div>
      {children}
    </section>
  );
}

/** The map without what is over and without motion, until it is left. */
export function CalmBar() {
  const { t } = useTranslation("map");
  const setCalm = useHappenings((state) => state.setCalm);
  return <MapStateBar state="calm" note={t("calm.note")} onLeave={() => setCalm(false)} />;
}
