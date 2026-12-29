import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { geo, plans } from "@tokuly/api";
import { planTripsQuery, planTripWord } from "@tokuly/core/map";
import { isGoneTo } from "@tokuly/core/plans";
import { Navigation } from "lucide-react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Chip } from "#/components/ui/card";
import { tripClient } from "#/features/map/clients";
import { useServerNow } from "#/features/map/clock";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";

/** Who is on their way to the plan or there already, as far as the viewer sees them; of the others nothing is said. */
export function usePlanTrips(plan: plans.Plan): geo.Trip[] {
  const { data } = useQuery({ ...planTripsQuery(tripClient, plan.id), enabled: isGoneTo(plan) });
  return (isGoneTo(plan) && data) || [];
}

/** When someone arrives; a friend's leads to them on the map. */
export function OnTheWay({ trip, face }: { trip: geo.Trip; face?: boolean }) {
  const { t } = useTranslation("map");
  const nameOf = useNameOf();
  const now = useServerNow(20_000);
  const myId = useMe()?.user?.id;
  const userId = trip.user?.id ?? "";
  const { key, ...options } = planTripWord(trip, now);
  const words = t(key, options);
  const chip = (
    <Chip className={cn("shrink-0 gap-1 bg-lime text-[#17122b]", face && "pl-1")}>
      {face ? <Avatar user={trip.user} size="xs" /> : <Navigation className="size-3" aria-hidden />}
      {words}
    </Chip>
  );
  // As high as a finger needs; the name's line in the list stays as high as it is.
  const look = cn("flex h-11 shrink-0 items-center", !face && "-my-2.5 ml-auto");
  if (userId === myId)
    return (
      <span data-testid="on-the-way" className={look}>
        {chip}
      </span>
    );
  return (
    <Link
      to="/map"
      search={{ friend: userId }}
      data-testid="on-the-way"
      aria-label={`${nameOf({ user: trip.user })} · ${words}`}
      className={cn("pressable", look)}
    >
      {chip}
    </Link>
  );
}
