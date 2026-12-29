import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { plans } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { inDaysText, planKeys } from "@tokuly/core/plans";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Chip } from "#/components/card";
import { SwitchRow } from "#/components/form-rows";
import { UserRow } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { asCountdownViewer, showPlanError } from "../actions";
import { useBirthdays, usePlansSettings } from "../data";

/**
 * Friends' birthdays (only of those who share theirs; month and day), next
 * first, and the viewer's own choice to share theirs.
 */
export function BirthdaysSection() {
  const { t, i18n } = useTranslation("plans");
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
    formatDate(i18n.language, new Date(2024, month - 1, day), "dayLong");
  return (
    <View testID="birthdays" className="gap-2">
      <View className="px-1">
        <Heading level={3}>{t("birthday.title")}</Heading>
      </View>
      <View className="rounded-card bg-surface p-1.5">
        {notRead(birthdays) ? (
          <NotRead query={birthdays} compact />
        ) : birthdays.data?.length ? (
          birthdays.data.map((birthday) => (
            <UserRow
              key={birthday.user?.id}
              testID={`birthday-${birthday.user?.handle}`}
              user={birthday.user}
              size="sm"
              hideHandle
              detail={`🎂 ${dayText(birthday.month, birthday.day)}`}
            >
              {birthday.daysLeft === 0 ? (
                <Chip tone="lime">{t("birthday.today")}</Chip>
              ) : (
                <Text className="text-sm font-bold text-ink-soft">
                  {inDaysText(i18n, birthday.daysLeft)}
                </Text>
              )}
            </UserRow>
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
