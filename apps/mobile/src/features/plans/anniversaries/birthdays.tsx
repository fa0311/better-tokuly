import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { plans } from "@tokuly/api";
import { inDaysText, planKeys } from "@tokuly/core/plans";
import { formatterLocale } from "@tokuly/i18n/language";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SwitchRow } from "#/components/form-rows";
import { UserFace, UserName } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { asCountdownViewer, showPlanError } from "../actions";
import { useBirthdays, usePlansSettings } from "../data";

/**
 * Friends' birthdays (only of those who share theirs; month and day), next
 * first, and the viewer's own choice to share theirs.
 */
export function BirthdaysSection() {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const birthdays = useBirthdays();
  const settings = usePlansSettings();
  const share = useMutation({
    mutationFn: (shareBirthday: boolean) =>
      asCountdownViewer((service) => service.updatePlansSettings({ shareBirthday })),
    onMutate: (shareBirthday) =>
      queryClient.setQueryData(
        planKeys.settings,
        (current: plans.PlansSettings | null | undefined) =>
          current ? { ...current, shareBirthday } : current,
      ),
    onError: (error) => {
      showPlanError(error);
      void queryClient.invalidateQueries({ queryKey: planKeys.settings });
    },
  });
  const dayText = (month: number, day: number) =>
    new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
      month: "long",
      day: "numeric",
    }).format(new Date(2024, month - 1, day));
  return (
    <View testID="birthdays" className="gap-2">
      <Text className="px-1 text-base font-black text-ink">{t("birthday.title")}</Text>
      <View className="rounded-card bg-surface p-1.5">
        {notRead(birthdays) ? (
          <NotRead query={birthdays} compact />
        ) : birthdays.data?.length ? (
          birthdays.data.map((birthday) => (
            <Pressable
              key={birthday.user?.id}
              testID={`birthday-${birthday.user?.handle}`}
              accessibilityRole="button"
              onPress={() => birthday.user && router.push(`/u/${birthday.user.handle}`)}
              className="flex-row items-center gap-3 rounded-2xl px-3 py-2.5 active:bg-surface-2"
            >
              <UserFace link={false} user={birthday.user} size="sm" />
              <View className="flex-1">
                <UserName
                  link={false}
                  user={birthday.user}
                  size="md"
                  className="font-bold text-ink"
                />
                <Text className="text-sm text-ink-soft">
                  🎂 {dayText(birthday.month, birthday.day)}
                </Text>
              </View>
              {birthday.daysLeft === 0 ? (
                <Text
                  className="rounded-full bg-lime px-3 py-1 text-sm font-black"
                  style={{ color: INK_ON_BRIGHT }}
                >
                  {t("birthday.today")}
                </Text>
              ) : (
                <Text className="text-sm font-bold text-ink-soft">
                  {inDaysText(i18n, birthday.daysLeft)}
                </Text>
              )}
              <ChevronRight size={16} color={colors["ink-faint"]} />
            </Pressable>
          ))
        ) : (
          <Text className="px-3 py-4 text-sm font-bold text-ink-soft">{t("birthday.empty")}</Text>
        )}
        <View className="mt-1 border-t-2 border-line">
          {settings.isLoadingError ? (
            <NotRead query={settings} compact />
          ) : (
            <SwitchRow
              testID="birthday-share"
              label={t("birthday.share")}
              hint={t("birthday.shareHint")}
              value={settings.data?.shareBirthday ?? false}
              disabled={!settings.data}
              onChange={(checked) => share.mutate(checked)}
            />
          )}
        </View>
      </View>
    </View>
  );
}
