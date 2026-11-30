import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { addDays, formatDay, rememberPoll, todayYmd } from "@tokuly/core/plans";
import { router } from "expo-router";
import { CalendarPlus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { Page } from "#/components/page";
import { TextField } from "#/components/text-field";
import { sticker, useTheme } from "#/lib/theme";
import { showPlanError } from "../actions";
import { usePlanZone } from "../data";
import { FriendPicker } from "../friend-picker";
import { AvatarStack } from "../parts";
import { DaySheet, TimeSheet } from "../when-sheets";
import { pollClient } from "./data";
import { buildSlots } from "./model";

/** How far ahead a candidate day may be picked. */
const DAYS_AHEAD = 365;

/**
 * A new date poll: what for, the candidate days (each added with the date
 * picker), optionally one time on every day, and whom to ask.
 */
export function PollNewScreen() {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const today = todayYmd(zone);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [days, setDays] = useState<string[]>([]);
  const [timed, setTimed] = useState(false);
  const [time, setTime] = useState({ start: "18:00", end: "21:00" });
  const [invitees, setInvitees] = useState<common.UserSummary[]>([]);
  const [openToFriends, setOpenToFriends] = useState(true);
  const [picking, setPicking] = useState<"day" | "start" | "end" | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [pickedDay, setPickedDay] = useState(today);
  const slots = buildSlots(days, timed ? time : null, zone);
  const ready = title.trim() !== "" && slots.length > 0;

  const create = useMutation({
    mutationFn: () =>
      pollClient().createPoll({
        title: title.trim(),
        description: description.trim(),
        slots,
        inviteeIds: invitees.map((user) => user.id),
        openToFriends,
        timeZone: zone,
      }),
    onSuccess: ({ poll }) => {
      if (!poll) return;
      rememberPoll(queryClient, poll);
      router.replace(`/plans/polls/${poll.id}`);
    },
    onError: showPlanError,
  });

  return (
    <Page testID="poll-new">
      <TextField
        testID="poll-form-title"
        labelTestID="poll-form-title-label"
        label={t("poll.form.title")}
        placeholder={t("poll.form.titlePlaceholder")}
        value={title}
        maxLength={80}
        onChangeText={setTitle}
      />

      <View className="gap-2">
        <Text className="px-1 text-sm font-bold text-ink-soft">{t("poll.form.chosen")}</Text>
        <Text className="px-1 text-xs text-ink-faint">{t("poll.form.daysHint")}</Text>
        {[...days].sort().map((day) => (
          <View
            key={day}
            testID={`poll-form-day-${day}`}
            className="flex-row items-center rounded-control bg-surface px-4 py-1"
          >
            <Text className="flex-1 text-base font-black text-ink">
              {formatDay(day, i18n.language, today)}
            </Text>
            <IconButton
              label={t("poll.form.removeDay", { day: formatDay(day, i18n.language, today) })}
              icon={<X size={18} color={colors["ink-soft"]} />}
              onPress={() => setDays(days.filter((other) => other !== day))}
            />
          </View>
        ))}
        <Button
          testID="poll-form-add-day"
          variant="secondary"
          icon={<CalendarPlus size={18} color={colors.ink} />}
          onPress={() => setPicking("day")}
        >
          {t("poll.addSlots")}
        </Button>
      </View>

      <View className="gap-2">
        <Text className="px-1 text-sm font-bold text-ink-soft">{t("poll.form.timeMode")}</Text>
        <View accessibilityRole="radiogroup" className="flex-row gap-2">
          {([false, true] as const).map((withTime) => {
            const selected = timed === withTime;
            return (
              <Pressable
                key={String(withTime)}
                testID={withTime ? "poll-form-with-time" : "poll-form-day-only"}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setTimed(withTime)}
                className={`flex-1 rounded-2xl px-2 py-3 ${selected ? "bg-brand-soft" : "bg-surface"}`}
                style={selected ? sticker(colors, "sm") : undefined}
              >
                <Text className="text-center text-sm font-black text-ink">
                  {withTime ? t("poll.form.withTime") : t("poll.form.dayOnly")}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {timed && (
          <View className="gap-1">
            <View className="flex-row items-center gap-2">
              <TimeButton
                testID="poll-form-start"
                label={t("poll.form.from")}
                value={time.start}
                onPress={() => setPicking("start")}
              />
              <Text className="font-black text-ink-soft">〜</Text>
              <TimeButton
                testID="poll-form-end"
                label={t("poll.form.until")}
                value={time.end}
                onPress={() => setPicking("end")}
              />
            </View>
            <Text className="px-1 text-xs text-ink-faint">{t("poll.form.timesHint")}</Text>
          </View>
        )}
        <Text testID="poll-form-slot-count" className="px-1 text-sm font-black text-brand">
          {t("poll.form.slotCount", { count: slots.length })}
        </Text>
      </View>

      <View className="gap-2">
        <Text className="px-1 text-sm font-bold text-ink-soft">{t("poll.form.invitees")}</Text>
        <View className="flex-row items-center gap-3">
          <AvatarStack users={invitees} total={invitees.length} />
          <Button
            testID="poll-form-invite"
            variant="secondary"
            size="sm"
            onPress={() => setChoosing(true)}
          >
            {t("poll.form.addInvitees")}
          </Button>
        </View>
        <View className="overflow-hidden rounded-card bg-surface">
          <SwitchRow
            testID="poll-form-open"
            label={t("poll.form.openToFriends")}
            hint={t("poll.form.openToFriendsHint")}
            value={openToFriends}
            onChange={setOpenToFriends}
          />
        </View>
      </View>

      <TextField
        testID="poll-form-description"
        label={t("poll.form.description")}
        placeholder={t("poll.form.descriptionPlaceholder")}
        value={description}
        maxLength={1000}
        multiline
        onChangeText={setDescription}
      />

      <Button
        testID="poll-create"
        size="lg"
        block
        disabled={!ready}
        loading={create.isPending}
        onPress={() => create.mutate()}
      >
        {t("poll.create")}
      </Button>

      <DaySheet
        visible={picking === "day"}
        title={t("poll.addSlots")}
        value={pickedDay}
        today={today}
        minDay={today}
        maxDay={addDays(today, DAYS_AHEAD)}
        zone={zone}
        confirmLabel={t("picker.confirm")}
        onChange={(day) => {
          setPickedDay(day);
          setDays((chosen) => (chosen.includes(day) ? chosen : [...chosen, day]));
        }}
        onClose={() => setPicking(null)}
      />
      <TimeSheet
        visible={picking === "start" || picking === "end"}
        title={picking === "end" ? t("poll.form.until") : t("poll.form.from")}
        date={pickedDay}
        value={picking === "end" ? time.end : time.start}
        zone={zone}
        confirmLabel={t("picker.confirm")}
        onChange={(value) =>
          setTime(picking === "end" ? { ...time, end: value } : { ...time, start: value })
        }
        onClose={() => setPicking(null)}
      />
      <FriendPicker
        visible={choosing}
        title={t("poll.form.inviteesTitle")}
        initial={invitees}
        confirmLabel={t("picker.confirm")}
        onConfirm={(users) => {
          setInvitees(users);
          setChoosing(false);
        }}
        onClose={() => setChoosing(false)}
      />
    </Page>
  );
}

function TimeButton({
  testID,
  label,
  value,
  onPress,
}: {
  testID: string;
  label: string;
  value: string;
  onPress(): void;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={value}
      onPress={onPress}
      className="flex-1 rounded-control border-2 border-line bg-surface px-4 py-2 active:bg-surface-2"
    >
      <Text className="text-xs font-bold text-ink-soft">{label}</Text>
      <Text className="text-base font-black text-ink">{value}</Text>
    </Pressable>
  );
}
