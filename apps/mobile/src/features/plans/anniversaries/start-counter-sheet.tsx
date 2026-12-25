import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { common, plans } from "@tokuly/api";
import { formatDay, planKeys, todayYmd } from "@tokuly/core/plans";
import { STARTED_DAY_FIELD_OF_REASON, startedDayRule } from "@tokuly/core/plans/rules";
import { ChevronRight, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { showRefusal, useAppForm } from "#/components/form";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { FriendPicker } from "#/features/friends/friend-picker";
import { useTheme } from "#/lib/theme";
import { asCountdownViewer } from "../actions";
import { usePlanZone } from "../data";
import { DaySheet } from "../when-sheets";

const EMPTY = {
  kind: "friendship" as "friendship" | "couple",
  friend: undefined as common.UserSummary | undefined,
  startDate: "",
};

/**
 * Starts a "days since" counter with a friend (it begins at once, for both),
 * or invites a friend to a couple counter (it begins once they say OK).
 * The first day is optional: the day the two became friends, or today.
 */
export function StartCounterSheet({ onClose }: { onClose(): void }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(["plans", "mobile"]);
  const { colors } = useTheme();
  const zone = usePlanZone();
  const today = todayYmd(zone);
  const queryClient = useQueryClient();
  const [picking, setPicking] = useState<"friend" | "date" | null>(null);

  const start = useMutation({
    mutationFn: ({ kind, friend, startDate }: typeof EMPTY) => {
      const request = { userId: friend?.id ?? "", startDate };
      return asCountdownViewer(
        async (service): Promise<{ anniversary?: plans.Anniversary }> =>
          kind === "couple"
            ? service.inviteCouple(request)
            : service.startFriendshipCounter(request),
      );
    },
    onSuccess: (response, { kind, friend }) => {
      if (!response) return;
      void queryClient.invalidateQueries({ queryKey: planKeys.anniversaries });
      void queryClient.invalidateQueries({ queryKey: planKeys.calendars });
      onClose();
      if (kind === "couple")
        toast.success(t("plans:anniv.invited", { name: nameOf({ user: friend }) }));
    },
  });
  const form = useAppForm({
    defaultValues: EMPTY,
    onSubmit: async ({ value, formApi }) => {
      try {
        await start.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, STARTED_DAY_FIELD_OF_REASON, "plans");
      }
    },
  });
  const { kind, friend, startDate } = useStore(form.store, (state) => state.values);
  const hints = [t("plans:anniv.startHintFriend"), t("plans:anniv.startHintCouple")];

  return (
    <Sheet visible onClose={onClose} dismissible={!start.isPending} testID="counter-sheet">
      <FormScrollView contentContainerClassName="gap-4 px-2 pb-2">
        <View className="gap-1">
          <Text className="text-lg font-black text-ink">{t("plans:anniv.newTitle")}</Text>
          <Text className="text-sm text-ink-soft">{t("plans:anniv.newLead")}</Text>
        </View>
        <View className="gap-2">
          <View accessibilityRole="radiogroup" className="flex-row gap-2">
            {(["friendship", "couple"] as const).map((choice) => {
              const selected = kind === choice;
              return (
                <Pressable
                  key={choice}
                  testID={`counter-kind-${choice}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => form.setFieldValue("kind", choice)}
                  className={`rounded-full px-4 py-2 ${selected ? "bg-brand" : "bg-surface-2"}`}
                >
                  <Text className={`text-sm font-black ${selected ? "text-on-brand" : "text-ink"}`}>
                    {choice === "couple" ? "💞 " : "🤝 "}
                    {t(`plans:anniv.${choice}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text className="px-1 text-sm text-ink-soft">
            {kind === "couple" ? t("plans:anniv.coupleHint") : t("plans:anniv.friendshipHint")}
          </Text>
        </View>
        <Pressable
          testID="counter-friend"
          accessibilityRole="button"
          onPress={() => setPicking("friend")}
          className="flex-row items-center gap-3 rounded-2xl border-2 border-line bg-surface px-3 py-2.5"
        >
          {friend ? (
            <UserFace link={false} user={friend} size="sm" />
          ) : (
            <View className="size-8 items-center justify-center rounded-[10px] border-2 border-dashed border-ink-faint">
              <Text className="text-ink-faint">?</Text>
            </View>
          )}
          <View className="min-w-0 flex-1">
            {friend ? (
              <UserName link={false} user={friend} className="font-bold text-ink" />
            ) : (
              <Text numberOfLines={1} className="font-bold text-ink">
                {t("plans:anniv.pickFriend")}
              </Text>
            )}
          </View>
          <ChevronRight size={16} color={colors["ink-faint"]} />
        </Pressable>
        <form.AppField name="startDate" validators={{ onChange: startedDayRule(today) }}>
          {(field) => (
            <field.Field
              namespace="plans"
              label={t("plans:anniv.startDate")}
              hint={hints[kind === "couple" ? 1 : 0]}
              otherHints={hints}
            >
              {(_: string, change, wrong) => (
                <View className="flex-row items-center gap-2">
                  <Pressable
                    testID="counter-start-date"
                    accessibilityRole="button"
                    onPress={() => setPicking("date")}
                    className={`min-h-12 flex-1 justify-center rounded-2xl border-2 bg-surface px-4 ${wrong ? "border-danger" : "border-line"}`}
                  >
                    <Text
                      className={`text-base font-bold ${startDate ? "text-ink" : "text-ink-faint"}`}
                    >
                      {startDate
                        ? formatDay(startDate, i18n.language, today)
                        : t("mobile:plans.choose")}
                    </Text>
                  </Pressable>
                  {startDate !== "" && (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t("mobile:plans.clearDay")}
                      onPress={() => change("")}
                      className="size-11 items-center justify-center rounded-full active:bg-surface-2"
                    >
                      <X size={18} color={colors["ink-soft"]} />
                    </Pressable>
                  )}
                </View>
              )}
            </field.Field>
          )}
        </form.AppField>
        <form.AppForm>
          <form.SubmitButton testID="counter-start" size="lg" block disabled={!friend}>
            {kind === "couple" ? t("plans:anniv.sendInvite") : t("plans:anniv.start")}
          </form.SubmitButton>
        </form.AppForm>
      </FormScrollView>
      <FriendPicker
        testID="counter-friend-picker"
        visible={picking === "friend"}
        title={t("plans:anniv.pickFriend")}
        initial={friend ? [friend] : []}
        single
        confirmLabel={t("plans:picker.confirm")}
        onConfirm={(users) => {
          form.setFieldValue("friend", users[0]);
          setPicking(null);
        }}
        onClose={() => setPicking(null)}
      />
      <DaySheet
        visible={picking === "date"}
        title={t("plans:anniv.startDate")}
        value={startDate}
        today={today}
        minDay="1900-01-01"
        maxDay={today}
        zone={zone}
        confirmLabel={t("plans:picker.confirm")}
        // iOS reports every turn of the wheel; the picker closes on its own.
        onChange={(day) => form.setFieldValue("startDate", day)}
        onClose={() => setPicking(null)}
      />
    </Sheet>
  );
}
