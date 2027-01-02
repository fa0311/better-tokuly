import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import {
  anniversaryEmoji,
  anniversaryTitle,
  formatDay,
  inDaysText,
  milestoneEmoji,
  planKeys,
  todayYmd,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { ANNIVERSARY_TITLE_MAX } from "@tokuly/core/plans/rules";
import { profileKeys } from "@tokuly/core/profile";
import { localized } from "@tokuly/core/quest";
import { router, Stack } from "expo-router";
import { Check, HeartCrack, X } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { confirm } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { UserFace, useNameOf } from "#/components/identity";
import { Gone, NotRead, notRead, Page, Row, Section } from "#/components/page";
import { FieldRow, TextField } from "#/components/text-field";
import { useMe } from "#/features/session/store";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { asCountdownViewer, showPlanError } from "../actions";
import { useAnniversaries, usePlanZone } from "../data";
import { EmojiChoice } from "../emoji-choice";
import { TodayMoment, useTodayMoment } from "../today-moment";
import { DaySheet } from "../when-sheets";

/** Emoji for a counter in one tap. */
const EMOJI = ["🤝", "💞", "🌸", "🎉", "🍀", "⭐", "🔥", "🫶"];

/**
 * `/plans/anniversaries/<id>`: a "days since" counter of two people, its
 * coming milestones and its settings (either of the two changes them for
 * both) — or a couple invitation, to answer or to withdraw. Counters come
 * with their list: the API has no single read.
 */
export function AnniversaryScreen({ anniversaryId }: { anniversaryId: string }) {
  const { t } = useTranslation("plans");
  const anniversaries = useAnniversaries();
  const anniversary = anniversaries.data?.find((item) => item.id === anniversaryId);
  if (notRead(anniversaries)) return <NotRead query={anniversaries} />;
  if (!anniversary) {
    return (
      <Page testID="anniversary-missing">
        <Gone
          action={<Button onPress={() => router.replace("/plans")}>{t("plan.backToPlans")}</Button>}
        />
      </Page>
    );
  }
  return <LoadedAnniversary key={anniversary.id} anniversary={anniversary} />;
}

type Change = Partial<
  Pick<
    plans.UpdateAnniversaryRequest,
    "startDate" | "countStartDay" | "title" | "emoji" | "showOnProfile"
  >
>;

function LoadedAnniversary({ anniversary }: { anniversary: plans.Anniversary }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(["plans", "common"]);
  const { colors } = useTheme();
  const zone = usePlanZone();
  const today = todayYmd(zone);
  const me = useMe();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState<string | null>(null);
  const [pickingDay, setPickingDay] = useState(false);
  // The start day picked so far: read when its picker closes, in the same tick as the pick on Android.
  const picked = useRef("");
  const couple = anniversary.kind === plans.AnniversaryKind.COUPLE;
  const pending = anniversary.status === plans.AnniversaryStatus.PENDING;
  const name = nameOf({ user: anniversary.partner });
  const fill = pending ? "bg-surface" : couple ? "bg-pink" : "bg-sky";
  const ink = pending ? colors.ink : INK_ON_BRIGHT;

  const reached = anniversary.upcoming.find((milestone) => milestone.daysLeft === 0);
  const [celebrating, setCelebrating] = useTodayMoment(anniversary.id, reached?.date);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: planKeys.anniversaries });
    void queryClient.invalidateQueries({ queryKey: planKeys.calendars });
    void queryClient.invalidateQueries({ queryKey: profileKeys.profiles });
  };
  const leave = () => (router.canGoBack() ? router.back() : router.replace("/plans"));
  const update = useMutation({
    mutationFn: (change: Change) =>
      asCountdownViewer((service) =>
        service.updateAnniversary({ anniversaryId: anniversary.id, ...change }),
      ),
    onSuccess: (response, asked) => {
      const changed = response?.anniversary;
      if (!changed) return;
      queryClient.setQueryData<plans.Anniversary[]>(planKeys.anniversaries, (list) =>
        list?.map((item) => (item.id === changed.id ? changed : item)),
      );
      refresh();
      // What was typed of the name since stays, for another save.
      setTitle((now) => (now?.trim() === asked.title ? null : now));
      say(PLANS_ANSWERS, "anniv.saved");
    },
    onError: showPlanError,
  });
  const respond = useMutation({
    mutationFn: (accept: boolean) =>
      asCountdownViewer((service) =>
        service.respondCoupleInvite({ anniversaryId: anniversary.id, accept }),
      ),
    onSuccess: (response, accept) => {
      if (!response) return;
      refresh();
      if (accept) say(PLANS_ANSWERS, "anniv.accepted");
      else leave();
    },
    onError: showPlanError,
  });
  const end = useMutation({
    mutationFn: () =>
      asCountdownViewer((service) => service.endAnniversary({ anniversaryId: anniversary.id })),
    onSuccess: (response) => {
      if (!response) return;
      queryClient.setQueryData<plans.Anniversary[]>(planKeys.anniversaries, (list) =>
        list?.filter((item) => item.id !== anniversary.id),
      );
      refresh();
      say(PLANS_ANSWERS, pending ? "anniv.withdrawn" : "anniv.ended");
      leave();
    },
    onError: showPlanError,
  });
  const titleText = title ?? anniversary.title;

  return (
    <Page testID="anniversary-screen">
      <Stack.Screen options={{ title: anniversaryTitle(i18n, anniversary) }} />
      <View
        testID="anniversary-hero"
        className={`items-center rounded-[32px] px-6 py-9 ${fill}`}
        style={sticker(colors)}
      >
        <View className="flex-row items-center">
          <UserFace user={me?.user} size="lg" outlined />
          <Text className="z-10 -mx-2 text-4xl leading-[48px]">
            {anniversaryEmoji(anniversary)}
          </Text>
          <UserFace user={anniversary.partner} size="lg" outlined />
        </View>
        <Text className="mt-4 text-xl font-black" style={{ color: ink }}>
          {t("plans:anniv.with", { name })}
        </Text>
        {pending ? (
          <Text className="mt-3 text-center font-bold text-ink-soft">
            {anniversary.invitedByMe
              ? t("plans:anniv.waitingBody", { name })
              : t("plans:anniv.inviteBody", { name })}
          </Text>
        ) : (
          <>
            <View className="mt-3 flex-row items-baseline gap-2">
              <Text
                testID="anniversary-days"
                className="text-8xl font-black"
                style={{ color: ink }}
              >
                {anniversary.days}
              </Text>
              <Text className="text-xl font-black" style={{ color: ink }}>
                {t(anniversary.countStartDay ? "plans:anniv.dayNth" : "plans:anniv.daysUnit", {
                  count: anniversary.days,
                })}
              </Text>
            </View>
            <Text className="mt-3 font-bold" style={{ color: ink }}>
              {t("plans:anniv.since", {
                date: formatDay(anniversary.startDate, i18n.language, today),
              })}
            </Text>
          </>
        )}
      </View>

      {pending ? (
        <View className="gap-2.5">
          {!anniversary.invitedByMe && (
            <Button
              testID="anniversary-accept"
              variant="lime"
              size="lg"
              block
              icon={<Check size={20} color={INK_ON_BRIGHT} />}
              loading={respond.isPending && respond.variables === true}
              onPress={() => respond.mutate(true)}
            >
              {t("plans:anniv.accept")}
            </Button>
          )}
          {anniversary.invitedByMe ? (
            <Button
              testID="anniversary-withdraw"
              variant="secondary"
              block
              icon={<X size={18} color={colors.ink} />}
              loading={end.isPending}
              onPress={() => end.mutate()}
            >
              {t("plans:anniv.withdraw")}
            </Button>
          ) : (
            <Button
              testID="anniversary-decline"
              variant="ghost"
              block
              loading={respond.isPending && respond.variables === false}
              onPress={() => respond.mutate(false)}
            >
              {t("plans:anniv.decline")}
            </Button>
          )}
        </View>
      ) : (
        <>
          {anniversary.upcoming.length > 0 && (
            <View className="gap-2">
              <View className="px-1">
                <Heading level={3}>{t("plans:anniv.milestones")}</Heading>
              </View>
              <Section>
                {anniversary.upcoming.map((milestone) => (
                  <Row
                    key={`${milestone.kind}-${milestone.number}`}
                    testID="milestone"
                    leading={<Text className="text-2xl">{milestoneEmoji(milestone)}</Text>}
                    title={localized(milestone.label, i18n.language)}
                    note={formatDay(milestone.date, i18n.language, today)}
                    trailing={
                      <Text
                        className={`rounded-full px-3 py-1 text-sm font-black ${milestone.daysLeft === 0 ? "bg-lime" : "bg-surface-2"}`}
                        style={{
                          color: milestone.daysLeft === 0 ? INK_ON_BRIGHT : colors["ink-soft"],
                        }}
                      >
                        {inDaysText(i18n, milestone.daysLeft)}
                      </Text>
                    }
                  />
                ))}
              </Section>
            </View>
          )}

          <View className="gap-2">
            <View className="px-1">
              <Heading level={3}>{t("plans:anniv.settings")}</Heading>
            </View>
            <View className="gap-3 rounded-card bg-surface p-4">
              <EmojiChoice
                testID="anniversary-emoji"
                onSheet
                clears={false}
                quick={EMOJI}
                value={anniversaryEmoji(anniversary)}
                onChange={(emoji) => update.mutate({ emoji })}
              />
              <FieldRow>
                <View className="flex-1">
                  <TextField
                    testID="anniversary-title"
                    label={t("plans:anniv.name")}
                    placeholder={anniversaryTitle(i18n, { ...anniversary, title: "" })}
                    value={titleText}
                    maxLength={ANNIVERSARY_TITLE_MAX}
                    onChangeText={setTitle}
                  />
                </View>
                {/* There from the start: nothing moves with the first letter. */}
                <View>
                  <Button
                    testID="anniversary-title-save"
                    variant="secondary"
                    disabled={titleText.trim() === anniversary.title}
                    loading={update.isPending && update.variables.title !== undefined}
                    onPress={() => update.mutate({ title: titleText.trim() })}
                  >
                    {t("plans:plan.save")}
                  </Button>
                </View>
              </FieldRow>
              <View className="gap-1.5">
                <Text className="px-1 text-sm font-bold text-ink-soft">
                  {t("plans:anniv.startDate")}
                </Text>
                <Pressable
                  testID="anniversary-start-date"
                  accessibilityRole="button"
                  onPress={() => setPickingDay(true)}
                  className="min-h-12 justify-center rounded-2xl border-2 border-line bg-surface px-4"
                >
                  <Text className="text-base font-bold text-ink">
                    {formatDay(anniversary.startDate, i18n.language, today)}
                  </Text>
                </Pressable>
              </View>
              <View className="gap-1.5">
                <Text className="px-1 text-sm font-bold text-ink-soft">
                  {t("plans:anniv.countStyle")}
                </Text>
                <ChoiceChips
                  wrap
                  testID="anniversary-count"
                  label={t("plans:anniv.countStyle")}
                  options={[
                    { value: "nth", label: t("plans:anniv.countNth") },
                    { value: "since", label: t("plans:anniv.countSince") },
                  ]}
                  value={anniversary.countStartDay ? "nth" : "since"}
                  onChange={(style) => update.mutate({ countStartDay: style === "nth" })}
                />
              </View>
              {couple && (
                <Section onSheet>
                  <SwitchRow
                    testID="anniversary-profile"
                    label={t("plans:anniv.showOnProfile")}
                    hint={
                      anniversary.showOnProfile && !anniversary.partnerShowsOnProfile
                        ? t("plans:anniv.showOnProfileWaiting", { name })
                        : t("plans:anniv.showOnProfileHint")
                    }
                    value={anniversary.showOnProfile}
                    disabled={update.isPending}
                    onChange={(showOnProfile) => update.mutate({ showOnProfile })}
                  />
                </Section>
              )}
              <Text className="px-1 text-xs text-ink-faint">
                {t("plans:anniv.sharedHint", { name })}
              </Text>
            </View>
          </View>

          <Button
            testID="anniversary-end"
            variant="ghost"
            block
            icon={<HeartCrack size={18} color={colors["word-danger"]} />}
            onPress={() =>
              void confirm({
                title: t("plans:anniv.endTitle"),
                description: t("plans:anniv.endBody", { name }),
                confirmLabel: t("plans:anniv.end"),
                danger: true,
                send: () => end.mutateAsync(),
              })
            }
          >
            {t("plans:anniv.end")}
          </Button>
        </>
      )}

      <TodayMoment
        open={celebrating}
        onClose={() => setCelebrating(false)}
        emoji={anniversaryEmoji(anniversary)}
        kicker={t("plans:anniv.momentKicker", { name })}
        title={localized(reached?.label, i18n.language)}
        detail={t("plans:anniv.momentDetail", { count: anniversary.days, days: anniversary.days })}
      />
      <DaySheet
        visible={pickingDay}
        title={t("plans:anniv.startDate")}
        value={anniversary.startDate}
        today={today}
        minDay="1900-01-01"
        maxDay={today}
        zone={zone}
        confirmLabel={t("plans:picker.confirm")}
        // Sent once the picker closes: iOS reports every turn of the wheel.
        onChange={(day) => {
          picked.current = day;
        }}
        onClose={() => {
          setPickingDay(false);
          const day = picked.current;
          picked.current = "";
          if (day && day !== anniversary.startDate) update.mutate({ startDate: day });
        }}
      />
    </Page>
  );
}
