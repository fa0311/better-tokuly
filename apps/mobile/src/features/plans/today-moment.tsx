import { momentGlyphs, momentSeen, withMomentSeen } from "@tokuly/core/plans";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { FullScreenModal } from "#/components/full-screen-modal";
import { usePersonBusy } from "#/components/person-busy";
import { CelebrationInSheet } from "#/features/footprints/celebrate";
import { currentAccount, isActive } from "#/features/session/account";
import { readKeptMoments, writeKeptMoments } from "#/features/session/kept";
import { useLookedAt } from "#/lib/looked-at";
import { INK_ON_BRIGHT } from "#/lib/theme";

/**
 * "Today is the day", as on the web: the whole screen for the moment a countdown reaches zero (or a
 * counter reaches a milestone), with the emoji, the name and what falls.
 */
export function TodayMoment({
  open,
  onClose,
  emoji,
  kicker,
  title,
  detail,
}: {
  open: boolean;
  onClose(): void;
  emoji: string;
  /** The line above the title. */
  kicker: string;
  title: string;
  detail: string;
}) {
  const { t } = useTranslation("plans");
  return (
    <FullScreenModal visible={open} onClose={onClose} animation="fade">
      <View
        testID="today-moment"
        className="flex-1 items-center justify-center overflow-hidden bg-brand px-6"
      >
        <Text className="text-[104px] leading-[128px]">{emoji || "🎉"}</Text>
        <View className="mt-6 rounded-full border-2 border-[#17122b] bg-lime px-5 py-1.5">
          <Text className="text-center text-lg font-black" style={{ color: INK_ON_BRIGHT }}>
            {kicker}
          </Text>
        </View>
        {/* Drawn by hand: the title of the whole screen, larger than any of a page. */}
        <Text
          accessibilityRole="header"
          className="mt-4 text-center text-4xl font-black text-on-brand"
        >
          {title}
        </Text>
        <Text className="mt-3 text-center text-lg font-bold text-on-brand opacity-90">
          {detail}
        </Text>
        <View className="mt-10">
          <Button testID="today-moment-close" variant="secondary" size="lg" onPress={onClose}>
            {t("countdown.momentClose")}
          </Button>
        </View>
        <CelebrationInSheet glyphs={momentGlyphs(emoji)} />
      </View>
    </FullScreenModal>
  );
}

/**
 * Whether the moment is open, and what opens and closes it. It opens by itself the first time its page is
 * looked at on the day (`day`, `undefined` on every other), once the person is done with what they write or
 * have open.
 */
export function useTodayMoment(id: string, day: string | undefined) {
  const [open, setOpen] = useState(false);
  /** The day that was not shown yet, as the device's list says. */
  const [due, setDue] = useState<string>();
  useEffect(() => {
    const account = currentAccount();
    if (day === undefined || !account) return;
    let gone = false;
    void readKeptMoments(account.sessionId).then((kept) => {
      if (!gone && isActive(account) && !momentSeen(kept, id, day)) setDue(day);
    });
    return () => {
      gone = true;
      setDue(undefined);
    };
  }, [id, day]);
  const busy = usePersonBusy();
  const looked = useLookedAt();
  useEffect(() => {
    const account = currentAccount();
    if (due === undefined || busy || !looked || !account) return;
    setDue(undefined);
    setOpen(true);
    void readKeptMoments(account.sessionId).then((kept) =>
      writeKeptMoments(account.sessionId, withMomentSeen(kept, id, due)),
    );
  }, [due, busy, looked, id]);
  return [open, setOpen] as const;
}
