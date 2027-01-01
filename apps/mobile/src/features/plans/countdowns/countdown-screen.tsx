import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { countdownParts, dropCountdown, formatDay, planKeys, todayYmd } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { profileKeys } from "@tokuly/core/profile";
import { router } from "expo-router";
import { Pencil, Pin, PinOff, Repeat, Sparkles, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { notRead, Page } from "#/components/page";
import { useMe } from "#/features/session/store";
import { useLeavesOnceGone } from "#/lib/once-gone";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { asCountdownViewer, showPlanError } from "../actions";
import { useCountdown, usePlanZone } from "../data";
import { PlanMissing } from "../parts";
import { TodayMoment, useTodayMoment } from "../today-moment";
import { CountdownSheet } from "./countdown-sheet";
import { countdownLook } from "./tint";

/** `/plans/countdowns/<id>`: one countdown, big; its owner pins, changes or deletes it. */
export function CountdownScreen({ countdownId }: { countdownId: string }) {
  const query = useCountdown(countdownId);
  const { shown: countdown, leaving, leave } = useLeavesOnceGone(query.data ?? undefined);
  if (!countdown || (!leaving && notRead(query))) return <PlanMissing query={query} />;
  return <LoadedCountdown countdown={countdown} go={leave} />;
}

function LoadedCountdown({
  countdown,
  go,
}: {
  countdown: plans.Countdown;
  go(to: () => void): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(["plans", "common"]);
  const { colors } = useTheme();
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const mine = countdown.owner?.id === useMe()?.user?.id;
  const [editing, setEditing] = useState(false);
  const pinned = countdown.sharing === plans.CountdownSharing.PROFILE;
  const passed = countdown.daysLeft < 0;
  const { fill, ink } = countdownLook(countdown.id, passed, colors["ink-soft"]);
  const today = countdown.daysLeft === 0;
  const day = countdown.nextDate || countdown.date;
  const [celebrating, setCelebrating] = useTodayMoment(countdown.id, today ? day : undefined);
  const parts = countdownParts(i18n, countdown.daysLeft);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: planKeys.countdowns });
    void queryClient.invalidateQueries({ queryKey: planKeys.calendars });
    void queryClient.invalidateQueries({ queryKey: profileKeys.profiles });
  };
  const pin = useMutation({
    // Unpinning goes back to private: who it was shared with before is not remembered.
    mutationFn: (pin: boolean) =>
      asCountdownViewer((service) =>
        service.updateCountdown({
          countdownId: countdown.id,
          sharing: pin ? plans.CountdownSharing.PROFILE : plans.CountdownSharing.PRIVATE,
          sharedWithIds: [],
        }),
      ),
    onSuccess: (response, pinned) => {
      if (!response) return;
      queryClient.setQueryData(planKeys.countdown(countdown.id), response.countdown ?? null);
      refresh();
      say(PLANS_ANSWERS, pinned ? "countdown.pinnedToast" : "countdown.unpinnedToast");
    },
    onError: showPlanError,
  });
  const remove = useMutation({
    mutationFn: () =>
      asCountdownViewer((service) => service.deleteCountdown({ countdownId: countdown.id })),
    onSuccess: (response) => {
      if (!response) return;
      dropCountdown(queryClient, countdown.id);
      say(PLANS_ANSWERS, "countdown.deleted");
      go(() => router.dismissTo("/plans?tab=moments"));
      queryClient.removeQueries({ queryKey: planKeys.countdown(countdown.id) });
      refresh();
    },
    onError: showPlanError,
  });

  return (
    <Page testID="countdown-screen">
      <View
        testID="countdown-hero"
        className={`items-center rounded-[32px] px-6 py-10 ${fill}`}
        style={sticker(colors)}
      >
        <Text className="text-7xl leading-[84px]">{countdown.emoji || "⏳"}</Text>
        <Text className="mt-4 text-center text-2xl font-black" style={{ color: ink }}>
          {countdown.title}
        </Text>
        <View className="mt-4 flex-row items-baseline gap-2">
          {parts.lead ? (
            <Text className="text-xl font-black" style={{ color: ink }}>
              {parts.lead}
            </Text>
          ) : null}
          <Text
            testID="countdown-number"
            className={`font-black ${today ? "text-6xl" : "text-8xl"}`}
            style={{ color: ink }}
          >
            {parts.number}
          </Text>
          {parts.unit ? (
            <Text className="text-xl font-black" style={{ color: ink }}>
              {parts.unit}
            </Text>
          ) : null}
        </View>
        <View className="mt-4 flex-row items-center gap-1.5 opacity-80">
          <Text className="font-bold" style={{ color: ink }}>
            {formatDay(day, i18n.language, todayYmd(zone))}
          </Text>
          {countdown.repeatsYearly && (
            <>
              <Repeat size={16} color={ink} />
              <Text className="font-bold" style={{ color: ink }}>
                {t("plans:countdown.yearly")}
              </Text>
            </>
          )}
        </View>
        {today && (
          <View className="mt-6">
            <Button
              testID="countdown-celebrate"
              variant="secondary"
              icon={<Sparkles size={16} color={colors.ink} />}
              onPress={() => setCelebrating(true)}
            >
              {t("plans:countdown.celebrate")}
            </Button>
          </View>
        )}
      </View>

      {mine ? (
        <View className="gap-2.5">
          <Button
            testID="countdown-pin"
            variant={pinned ? "secondary" : "lime"}
            block
            icon={
              pinned ? (
                <PinOff size={18} color={colors.ink} />
              ) : (
                <Pin size={18} color={INK_ON_BRIGHT} />
              )
            }
            loading={pin.isPending}
            disabled={passed}
            onPress={() => pin.mutate(!pinned)}
          >
            {pinned ? t("plans:countdown.unpin") : t("plans:countdown.pin")}
          </Button>
          <View className="flex-row gap-2.5">
            <View className="flex-1">
              <Button
                testID="countdown-edit"
                variant="secondary"
                block
                icon={<Pencil size={18} color={colors.ink} />}
                onPress={() => setEditing(true)}
              >
                {t("plans:countdown.edit")}
              </Button>
            </View>
            <View className="flex-1">
              <Button
                testID="countdown-delete"
                variant="secondary"
                block
                icon={<Trash2 size={18} color={colors.danger} />}
                loading={remove.isPending}
                onPress={() =>
                  void confirm({
                    title: t("plans:countdown.deleteTitle"),
                    description: t("plans:countdown.deleteBody"),
                    confirmLabel: t("plans:countdown.delete"),
                    danger: true,
                    send: () => remove.mutateAsync(),
                  })
                }
              >
                {t("plans:countdown.delete")}
              </Button>
            </View>
          </View>
        </View>
      ) : (
        <View className="flex-row items-center justify-center gap-2">
          <UserFace user={countdown.owner} size="xs" />
          <Text className="text-sm font-bold text-ink-soft">
            {t("plans:countdown.sharedBy", { name: nameOf({ user: countdown.owner }) })}
          </Text>
        </View>
      )}

      {mine && <WhoSees countdown={countdown} />}

      <TodayMoment
        open={celebrating}
        onClose={() => setCelebrating(false)}
        emoji={countdown.emoji}
        kicker={t("plans:countdown.momentKicker")}
        title={countdown.title}
        detail={formatDay(day, i18n.language, todayYmd(zone))}
      />
      {editing && <CountdownSheet countdown={countdown} onClose={() => setEditing(false)} />}
    </Page>
  );
}

/** Who sees the owner's countdown, by name where they were chosen. */
function WhoSees({ countdown }: { countdown: plans.Countdown }) {
  const { t } = useTranslation("plans");
  const { sharing, sharedWith } = countdown;
  return (
    <View testID="countdown-who-sees" className="gap-2">
      <View className="px-1">
        <Heading level={3}>{t("countdown.whoSees")}</Heading>
      </View>
      <View className="gap-2 rounded-card bg-surface p-4">
        <Text className="text-sm font-bold text-ink">
          {sharing === plans.CountdownSharing.PROFILE
            ? `📌 ${t("countdown.seenProfile")}`
            : sharing === plans.CountdownSharing.CHOSEN
              ? t("countdown.seenChosen", { count: sharedWith.length })
              : `🔒 ${t("countdown.seenPrivate")}`}
        </Text>
        {sharing === plans.CountdownSharing.CHOSEN && (
          <View className="flex-row flex-wrap gap-2">
            {sharedWith.map((user) => (
              <View
                key={user.id}
                className="max-w-full flex-row items-center gap-1.5 rounded-full bg-surface-2 py-1 pr-3 pl-1"
              >
                <UserFace user={user} size="xs" />
                <UserName user={user} size="sm" className="font-bold text-ink" />
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
