import { useQuery } from "@tanstack/react-query";
import type { geo, plans } from "@tokuly/api";
import { planTripsQuery, planTripWord } from "@tokuly/core/map";
import { isGoneTo } from "@tokuly/core/plans";
import { type Href, router } from "expo-router";
import { Navigation } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text } from "react-native";
import { UserFace, useNameOf } from "#/components/identity";
import { tripClient, words } from "#/features/map/data";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { INK_ON_BRIGHT } from "#/lib/theme";

/** Who is on their way to the plan or there already, as far as the viewer sees them; of the others nothing is said. */
export function usePlanTrips(plan: plans.Plan): geo.Trip[] {
  const { data } = useQuery({ ...planTripsQuery(tripClient, plan.id), enabled: isGoneTo(plan) });
  return (isGoneTo(plan) && data) || [];
}

/** When someone arrives, as the web's; a friend's leads to them on the map. */
export function OnTheWay({ trip, face }: { trip: geo.Trip; face?: boolean }) {
  // The words follow the language the app is in.
  useTranslation("map");
  const nameOf = useNameOf();
  const now = useNow(20_000);
  const myId = useMe()?.user?.id;
  const userId = trip.user?.id ?? "";
  const { key, ...options } = planTripWord(trip, now);
  const text = words.t(key, options);
  return (
    <Pressable
      testID="on-the-way"
      accessibilityRole={userId === myId ? "text" : "link"}
      accessibilityLabel={`${nameOf({ user: trip.user })} · ${text}`}
      disabled={userId === myId}
      onPress={() => router.push(`/map?friend=${encodeURIComponent(userId)}` as Href)}
      hitSlop={{ top: 8, bottom: 8 }}
      className="h-7 flex-row items-center gap-1 rounded-full bg-lime px-2 active:opacity-80"
    >
      {face ? (
        <UserFace link={false} user={trip.user} size="xs" />
      ) : (
        <Navigation size={12} color={INK_ON_BRIGHT} />
      )}
      <Text className="text-xs font-black" style={{ color: INK_ON_BRIGHT }}>
        {text}
      </Text>
    </Pressable>
  );
}
