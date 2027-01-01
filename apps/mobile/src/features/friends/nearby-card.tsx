import { social } from "@tokuly/api";
import { nearbySpot, searchNearby } from "@tokuly/core/friends";
import { type ClaimProblem, PRECISE_ENOUGH_METERS } from "@tokuly/core/map";
import { router } from "expo-router";
import { Radar } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserRow } from "#/components/identity";
import { SteadyText } from "#/components/steady-text";
import { staysFor, toast } from "#/components/toast";
import { reportFreshFix } from "#/features/map/fresh-fix";
import { useLocations } from "#/features/map/locations-store";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { friendClient } from "./data";
import { FriendButton } from "./relation";

/**
 * People nearby, as on the web's さがす: while it searches, the person is seen by — and sees —
 * others within about 50 m who search too. It stops with the screen.
 */
export function NearbyCard() {
  const { t } = useTranslation("friends");
  const { t: te } = useTranslation("errors");
  const { colors } = useTheme();
  const own = useLocations((state) => state.own);
  const [active, setActive] = useState(false);
  const [starting, setStarting] = useState(false);
  const [users, setUsers] = useState<social.NearbyUser[]>([]);
  // Not findable by people nearby, by their own privacy settings: said in the card until the next try.
  const [turnedOff, setTurnedOff] = useState(false);

  const offerRetry = (message: string) =>
    toast.error(message, {
      duration: staysFor(),
      action: { label: t("common:actions.retry"), onClick: () => void start() },
    });
  const unverified = (problem: ClaimProblem) => offerRetry(te(problem));

  // A search opens only where our own latest fix puts us: a fresh one is sent first.
  const start = async () => {
    setStarting(true);
    setTurnedOff(false);
    try {
      const fix = await reportFreshFix();
      // An approximate position is refused anyway: said without asking.
      if (fix && fix.accuracyMeters > PRECISE_ENOUGH_METERS)
        return unverified("LOCATION_TOO_COARSE");
      setActive(true);
    } catch (error) {
      offerRetry(errorMessage(error));
    } finally {
      setStarting(false);
    }
  };

  const spot = nearbySpot(own);
  useEffect(() => {
    if (!active || !own) return;
    const stop = new AbortController();
    void searchNearby(friendClient(), own, stop.signal, setUsers).then((end) => {
      if (!end) return;
      // However it ended, nobody is looked for any more.
      setActive(false);
      if (end.kind === "turnedOff") setTurnedOff(true);
      if (end.kind === "unverified") unverified(end.problem);
      if (end.kind === "failed") offerRetry(errorMessage(end.error));
    });
    return () => {
      stop.abort();
      setUsers([]);
    };
    // `spot` stands for `own`: see `nearbySpot`.
  }, [active, spot]);

  const off = te("NEARBY_DISCOVERY_DISABLED");
  const line = active
    ? t("nearby.lead")
    : turnedOff
      ? off
      : own
        ? t("nearby.idle")
        : t("nearby.needLocation");
  return (
    <View testID="nearby" className="gap-2 p-4">
      <View className="flex-row items-center gap-3">
        <Radar size={24} color={colors.ink} />
        <Text className="flex-1 font-black text-ink">{t("nearby.title")}</Text>
        <Button
          testID="nearby-toggle"
          size="sm"
          variant={active ? "secondary" : "primary"}
          disabled={!own}
          loading={starting}
          onPress={() => (active ? setActive(false) : void start())}
        >
          {active ? t("nearby.stop") : t("nearby.start")}
        </Button>
      </View>
      <SteadyText
        testID="nearby-line"
        others={[t("nearby.idle"), t("nearby.lead"), t("nearby.needLocation"), off]}
        accessibilityLiveRegion="polite"
        accessibilityRole={turnedOff && !active ? "link" : undefined}
        onPress={turnedOff && !active ? () => router.push("/settings/privacy") : undefined}
        className={`text-sm ${turnedOff && !active ? "font-bold text-brand" : "text-ink-soft"}`}
      >
        {line}
      </SteadyText>
      {active &&
        users.map(
          ({ user, relationship, distanceMeters }) =>
            user && (
              <UserRow
                key={user.id}
                testID={`nearby-${user.handle}`}
                user={user}
                note={t("nearby.distance", { meters: Math.round(distanceMeters) })}
              >
                <FriendButton
                  user={user}
                  relationship={relationship}
                  source={social.FriendSource.NEARBY}
                  size="sm"
                />
              </UserRow>
            ),
        )}
    </View>
  );
}
