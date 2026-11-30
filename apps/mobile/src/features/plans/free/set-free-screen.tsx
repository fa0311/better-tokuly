import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, fromDate, plans } from "@tokuly/api";
import {
  addDays,
  answerFreeStatus,
  combine,
  formatDay,
  planKeys,
  timeOf,
  todayYmd,
  ymd,
} from "@tokuly/core/plans";
import { router } from "expo-router";
import { CalendarClock, Moon, PartyPopper, Sun, Zap } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { Page } from "#/components/page";
import { TextField } from "#/components/text-field";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { askForegroundAccess, currentPosition, readLocationAccess } from "#/platform/location";
import { showPlanError } from "../actions";
import { usePlanZone } from "../data";
import { FriendPicker } from "../friend-picker";
import { AvatarStack } from "../parts";
import { DaySheet, TimeSheet } from "../when-sheets";
import { freeClient, useFreeBoard } from "./data";

/** How far ahead a custom window may be chosen (the server's limit decides). */
const CUSTOM_DAYS = 14;

const AUDIENCES = [
  { value: plans.FreeAudience.FRIENDS, key: "friends" },
  { value: plans.FreeAudience.BEST_FRIENDS, key: "best" },
  { value: plans.FreeAudience.CHOSEN, key: "chosen" },
] as const;

const WINDOWS = [
  { window: plans.FreeWindow.NOW, key: "now", box: "bg-lime", Icon: Zap },
  { window: plans.FreeWindow.TODAY, key: "today", box: "bg-sun", Icon: Sun },
  { window: plans.FreeWindow.TONIGHT, key: "tonight", box: "bg-sky", Icon: Moon },
  { window: plans.FreeWindow.WEEKEND, key: "weekend", box: "bg-pink", Icon: PartyPopper },
] as const;

type Picking = "fromDay" | "fromTime" | "untilDay" | "untilTime" | null;

/** The device's position when the person allows it; the server rounds it to about 1 km. */
async function roughPosition(): Promise<common.LatLng | undefined> {
  let access = await readLocationAccess();
  if (access.foreground === "undetermined") access = await askForegroundAccess();
  if (access.foreground !== "granted") return undefined;
  const position = await currentPosition();
  return position ? ({ lat: position.lat, lng: position.lng } as common.LatLng) : undefined;
}

/**
 * "ひま!" — saying so, or changing it. The note and the audience are on top
 * and optional; tapping a window publishes the status, so the usual case is
 * two taps: open, choose.
 */
export function SetFreeScreen() {
  const { t, i18n } = useTranslation(["plans", "mobile"]);
  const { colors } = useTheme();
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const current = useFreeBoard().mine;
  const [note, setNote] = useState<string | null>(null);
  const [audience, setAudience] = useState<plans.FreeAudience | null>(null);
  const [chosen, setChosen] = useState<common.UserSummary[] | null>(null);
  const [areaName, setAreaName] = useState<string | null>(null);
  const [withArea, setWithArea] = useState<boolean | null>(null);
  const [custom, setCustom] = useState(false);
  const [picking, setPicking] = useState<Picking>(null);
  const [choosing, setChoosing] = useState(false);
  const [start] = useState(() => new Date(Math.ceil(Date.now() / 900_000) * 900_000));
  const [from, setFrom] = useState(() => ({ day: ymd(start, zone), time: timeOf(start, zone) }));
  const [until, setUntil] = useState(() => {
    const end = new Date(start.getTime() + 3 * 3_600_000);
    return { day: ymd(end, zone), time: timeOf(end, zone) };
  });

  // Until the person changes something, the form shows the current status.
  const value = {
    note: note ?? current?.note ?? "",
    audience: audience ?? (current?.audience || plans.FreeAudience.FRIENDS),
    chosen: chosen ?? current?.chosen ?? [],
    areaName: areaName ?? current?.areaName ?? "",
    withArea: withArea ?? Boolean(current?.area),
  };
  const today = todayYmd(zone);
  const needsPeople = value.audience === plans.FreeAudience.CHOSEN && value.chosen.length === 0;

  const publish = useMutation({
    mutationFn: async (window: plans.FreeWindow) => {
      const area = value.withArea ? await roughPosition() : undefined;
      const isCustom = window === plans.FreeWindow.CUSTOM;
      const startsAt = isCustom ? combine(from.day, from.time, zone) : null;
      const endsAt = isCustom ? combine(until.day, until.time, zone) : null;
      const request = freeClient().setFreeStatus({
        window,
        startsAt: startsAt ? fromDate(startsAt) : undefined,
        endsAt: endsAt ? fromDate(endsAt) : undefined,
        note: value.note.trim(),
        area,
        areaName: value.areaName.trim(),
        audience: value.audience,
        chosenUserIds:
          value.audience === plans.FreeAudience.CHOSEN ? value.chosen.map((user) => user.id) : [],
      });
      return answerFreeStatus(queryClient, request, (answer) => answer.status);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: planKeys.free });
      if (router.canGoBack()) router.back();
      else router.replace("/plans/free");
    },
    onError: showPlanError,
  });
  const pending = publish.isPending ? publish.variables : undefined;
  const dayText = (day: string) => formatDay(day, i18n.language, today);

  return (
    <Page testID="free-set">
      <Text className="text-sm font-bold text-ink-soft">{t("free.sheet.lead")}</Text>
      <TextField
        testID="free-set-note"
        label={t("free.sheet.note")}
        placeholder={t("free.sheet.notePlaceholder")}
        value={value.note}
        maxLength={60}
        onChangeText={setNote}
      />

      <View className="gap-2">
        <Text className="px-1 text-sm font-bold text-ink-soft">{t("free.sheet.audience")}</Text>
        <View accessibilityRole="radiogroup" className="flex-row gap-2">
          {AUDIENCES.map((choice) => {
            const selected = value.audience === choice.value;
            return (
              <Pressable
                key={choice.key}
                testID={`free-set-audience-${choice.key}`}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setAudience(choice.value)}
                className={`flex-1 rounded-2xl px-2 py-3 ${selected ? "bg-brand-soft" : "bg-surface"}`}
                style={selected ? sticker(colors, "sm") : undefined}
              >
                <Text className="text-center text-sm font-black text-ink">
                  {t(`free.audience.${choice.key}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {value.audience === plans.FreeAudience.CHOSEN && (
          <View className="flex-row items-center gap-3">
            <AvatarStack users={value.chosen} total={value.chosen.length} />
            <Button
              testID="free-set-choose"
              variant="secondary"
              size="sm"
              onPress={() => setChoosing(true)}
            >
              {t("free.sheet.choose")}
            </Button>
          </View>
        )}
        {needsPeople && (
          <Text className="px-1 text-sm font-bold text-danger">{t("free.sheet.needPeople")}</Text>
        )}
      </View>

      <View className="gap-2">
        <Text className="px-1 text-sm font-bold text-ink-soft">{t("free.sheet.place")}</Text>
        <TextField
          testID="free-set-area-name"
          label={t("free.sheet.areaName")}
          placeholder={t("free.sheet.areaPlaceholder")}
          value={value.areaName}
          maxLength={40}
          onChangeText={setAreaName}
        />
        <View className="overflow-hidden rounded-card bg-surface">
          <SwitchRow
            testID="free-set-area"
            label={t("free.sheet.area")}
            hint={t("free.sheet.areaHint")}
            value={value.withArea}
            onChange={setWithArea}
          />
        </View>
      </View>

      <View className="gap-2">
        <Text className="px-1 text-sm font-bold text-ink-soft">{t("free.sheet.when")}</Text>
        <View className="flex-row flex-wrap gap-2.5">
          {WINDOWS.map(({ window, key, box, Icon }) => (
            <WindowButton
              key={key}
              testID={`free-set-window-${key}`}
              box={box}
              icon={<Icon size={20} color={INK_ON_BRIGHT} />}
              label={t(`free.window.${key}`)}
              hint={t(`free.windowHint.${key}`)}
              loading={pending === window}
              disabled={publish.isPending || needsPeople}
              onPress={() => publish.mutate(window)}
            />
          ))}
        </View>
        <Pressable
          testID="free-set-custom"
          accessibilityRole="button"
          accessibilityState={{ expanded: custom }}
          onPress={() => setCustom(!custom)}
          className="flex-row items-center gap-1.5 self-start px-1 py-2"
        >
          <CalendarClock size={16} color={colors["ink-soft"]} />
          <Text className="text-sm font-bold text-ink-soft">{t("free.window.custom")}</Text>
        </Pressable>
        {custom && (
          <View className="gap-3 rounded-card bg-surface-2 p-3">
            <PickRow
              label={t("free.sheet.from")}
              day={dayText(from.day)}
              time={from.time}
              testID="free-set-from"
              onDay={() => setPicking("fromDay")}
              onTime={() => setPicking("fromTime")}
            />
            <PickRow
              label={t("free.sheet.until")}
              day={dayText(until.day)}
              time={until.time}
              testID="free-set-until"
              onDay={() => setPicking("untilDay")}
              onTime={() => setPicking("untilTime")}
            />
            <Button
              testID="free-set-publish-custom"
              variant="lime"
              block
              loading={pending === plans.FreeWindow.CUSTOM}
              disabled={publish.isPending || needsPeople}
              onPress={() => publish.mutate(plans.FreeWindow.CUSTOM)}
            >
              {t("free.sheet.publishCustom")}
            </Button>
          </View>
        )}
        <Text className="px-1 text-xs font-bold text-ink-faint">⏳ {t("free.sheet.expires")}</Text>
      </View>

      <DaySheet
        visible={picking === "fromDay" || picking === "untilDay"}
        title={picking === "untilDay" ? t("free.sheet.until") : t("free.sheet.from")}
        value={picking === "untilDay" ? until.day : from.day}
        today={today}
        minDay={today}
        maxDay={addDays(today, CUSTOM_DAYS)}
        zone={zone}
        confirmLabel={t("picker.confirm")}
        onChange={(day) =>
          picking === "untilDay" ? setUntil({ ...until, day }) : setFrom({ ...from, day })
        }
        onClose={() => setPicking(null)}
      />
      <TimeSheet
        visible={picking === "fromTime" || picking === "untilTime"}
        title={picking === "untilTime" ? t("free.sheet.until") : t("free.sheet.from")}
        date={picking === "untilTime" ? until.day : from.day}
        value={picking === "untilTime" ? until.time : from.time}
        zone={zone}
        confirmLabel={t("picker.confirm")}
        onChange={(time) =>
          picking === "untilTime" ? setUntil({ ...until, time }) : setFrom({ ...from, time })
        }
        onClose={() => setPicking(null)}
      />
      <FriendPicker
        visible={choosing}
        title={t("free.sheet.chooseTitle")}
        initial={value.chosen}
        confirmLabel={t("picker.confirm")}
        onConfirm={(users) => {
          setChosen(users);
          setChoosing(false);
        }}
        onClose={() => setChoosing(false)}
      />
    </Page>
  );
}

function WindowButton({
  box,
  icon,
  label,
  hint,
  loading,
  disabled,
  onPress,
  testID,
}: {
  box: string;
  icon: ReactNode;
  label: string;
  hint: string;
  loading: boolean;
  disabled: boolean;
  onPress(): void;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-20 grow basis-[45%] justify-center gap-0.5 rounded-card px-4 py-3 ${box} ${disabled ? "opacity-50" : ""}`}
      style={sticker(colors)}
    >
      <View className="flex-row items-center gap-1.5">
        {icon}
        <Text className="text-lg font-black" style={{ color: INK_ON_BRIGHT }}>
          {loading ? "…" : label}
        </Text>
      </View>
      <Text className="text-xs font-bold" style={{ color: INK_ON_BRIGHT, opacity: 0.75 }}>
        {hint}
      </Text>
    </Pressable>
  );
}

function PickRow({
  label,
  day,
  time,
  testID,
  onDay,
  onTime,
}: {
  label: string;
  day: string;
  time: string;
  testID: string;
  onDay(): void;
  onTime(): void;
}) {
  return (
    <View className="gap-1">
      <Text className="px-1 text-xs font-bold text-ink-soft">{label}</Text>
      <View className="flex-row gap-2">
        <Pressable
          testID={`${testID}-day`}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint={day}
          onPress={onDay}
          className="flex-1 rounded-control border-2 border-line bg-surface px-4 py-2 active:bg-surface-2"
        >
          <Text className="text-base font-black text-ink">{day}</Text>
        </Pressable>
        <Pressable
          testID={`${testID}-time`}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint={time}
          onPress={onTime}
          className="rounded-control border-2 border-line bg-surface px-4 py-2 active:bg-surface-2"
        >
          <Text className="text-base font-black text-ink">{time}</Text>
        </Pressable>
      </View>
    </View>
  );
}
