import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { create, fromDate, geo } from "@tokuly/api";
import { DELETED_HISTORY_KEYS, dayRange, historyKeys, shiftDay } from "@tokuly/core/history";
import { HISTORY_ANSWERS } from "@tokuly/core/history/answers";
import { DELETE_HISTORY_FIELD_OF_REASON, lastDayRule } from "@tokuly/core/history/rules";
import { router, Stack, useNavigation } from "expo-router";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { reasonOf, SentFields, showRefusal, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { Page, Section } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { asAccount, historyClient, NS, useAccountTimeZone, useAccountToday } from "./data";
import { dayTitle } from "./parts";

type Scope = "range" | "all";

interface DeleteDraft {
  scope: Scope;
  from: string;
  to: string;
  footprints: boolean;
}

/**
 * `/history/delete`: deleting history for good, as the API allows — one day
 * (`date`), a range of days, or everything; the footprints first uncovered
 * in it only when asked. Everything asks a second time, on this screen
 * (Android's alerts cannot mark a button as destructive). Every cached
 * answer about the history, the footprints and the places is reset
 * afterwards, so nothing deleted is shown again from memory.
 */
export function DeleteHistoryScreen({ date }: { date?: string }) {
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const zone = useAccountTimeZone();
  const today = useAccountToday();
  const navigation = useNavigation();
  const [sure, setSure] = useState(false);

  const remove = useMutation({
    mutationFn: async ({ scope, from, to, footprints }: DeleteDraft) => {
      // What goes: everything only when that was chosen, else the days picked.
      // Days that cannot be read delete nothing — never everything instead.
      const start = dayRange(date ?? from, zone)?.from;
      const end = dayRange(date ?? to, zone)?.to;
      const range =
        !date && scope === "all"
          ? {}
          : start && end && start < end
            ? { from: fromDate(start), to: fromDate(end) }
            : null;
      return range
        ? asAccount(() =>
            historyClient().deleteHistory({ ...range, includeFootprints: footprints }),
          )
        : undefined;
    },
    onSuccess: (answer) => {
      if (!answer) return;
      for (const queryKey of DELETED_HISTORY_KEYS) void queryClient.resetQueries({ queryKey });
      if (date) {
        // The day on screen is empty now; the re-read adds back what remains (a memo stays).
        queryClient.setQueryData(historyKeys.day(date, zone), create(geo.GetDayResponseSchema, {}));
        queryClient.setQueryData(
          historyKeys.route(date, zone),
          create(geo.GetRouteResponseSchema, {}),
        );
      }
      say(HISTORY_ANSWERS, "delete.done");
      // Closing is this screen's own: when the person already left it, the
      // answer forgets the cache all the same but moves nothing under them.
      if (navigation.isFocused()) router.back();
    },
  });
  const defaultValues: DeleteDraft = { scope: "range", from: today, to: today, footprints: false };
  const form = useAppForm({
    defaultValues,
    onSubmit: async ({ value, formApi }) => {
      if (!date && value.scope === "all") {
        setSure(true);
        return;
      }
      try {
        await remove.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, DELETE_HISTORY_FIELD_OF_REASON, NS);
      }
    },
  });
  const removeAll = () =>
    remove.mutate(form.state.values, {
      onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
    });
  const scope = useStore(form.store, (state) => state.values.scope);
  const everything = !date && scope === "all";

  return (
    <Page testID="history-delete-screen">
      <Stack.Screen options={{ title: date ? t("delete.dayTitle") : t("delete.title") }} />
      <SentFields sending={remove.isPending}>
        {date ? (
          <Text className="text-lg font-black text-ink">{dayTitle(date, i18n.language, true)}</Text>
        ) : (
          <>
            <Tabs<Scope>
              testID="history-delete-scope"
              items={[
                { value: "range", label: t("delete.range") },
                { value: "all", label: t("delete.all") },
              ]}
              value={scope}
              onChange={(next) => {
                form.setFieldValue("scope", next);
                setSure(false);
              }}
            />
            {scope === "range" && (
              <View className="gap-3">
                <form.AppField name="from">
                  {(field) => (
                    <field.Control>
                      {(from: string, change) => (
                        <DayStepper
                          testID="history-delete-from"
                          label={t("delete.from")}
                          value={from}
                          max={today}
                          onChange={change}
                        />
                      )}
                    </field.Control>
                  )}
                </form.AppField>
                <form.AppField
                  name="to"
                  validators={{
                    onChangeListenTo: ["from"],
                    onChange: ({ value, fieldApi }) =>
                      reasonOf(lastDayRule(fieldApi.form.getFieldValue("from"), zone), value),
                  }}
                >
                  {(field) => (
                    <View className="gap-1.5">
                      <field.Control>
                        {(to: string, change) => (
                          <DayStepper
                            testID="history-delete-to"
                            label={t("delete.to")}
                            value={to}
                            max={today}
                            onChange={change}
                          />
                        )}
                      </field.Control>
                      <field.Errors live namespace={NS} />
                    </View>
                  )}
                </form.AppField>
              </View>
            )}
          </>
        )}
        <Text className="text-sm text-ink-soft">
          {everything ? t("delete.allBody") : t("delete.body")}
        </Text>
        <Section>
          <form.AppField name="footprints">
            {(field) => (
              <field.Control>
                {(on: boolean, change) => (
                  <SwitchRow
                    testID="history-delete-footprints"
                    label={t("delete.footprints")}
                    hint={t("delete.footprintsHint")}
                    value={on}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
        </Section>
      </SentFields>
      <Text className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
        ⚠️ {t("delete.warning")}
      </Text>
      {everything && sure ? (
        // Drawn by hand: the last question, with its two answers.
        <View testID="history-delete-sure" className="gap-3 rounded-card bg-danger/10 p-4">
          <Heading>{t("delete.sureTitle")}</Heading>
          <Text className="font-bold text-ink">{t("delete.sureBody")}</Text>
          <Button
            testID="history-delete-sure-confirm"
            variant="danger"
            block
            size="lg"
            disabled={remove.isSuccess}
            loading={remove.isPending}
            onPress={removeAll}
          >
            {t("delete.sureConfirm")}
          </Button>
          <Button
            testID="history-delete-sure-cancel"
            variant="secondary"
            block
            disabled={remove.isPending || remove.isSuccess}
            onPress={() => setSure(false)}
          >
            {t("common:actions.cancel")}
          </Button>
        </View>
      ) : (
        <form.AppForm>
          <form.SubmitButton
            testID="history-delete-confirm"
            variant="danger"
            block
            size="lg"
            // Once it went through there is nothing left to send again.
            disabled={remove.isSuccess}
          >
            {everything ? t("delete.confirmAll") : t("delete.confirm")}
          </form.SubmitButton>
        </form.AppForm>
      )}
    </Page>
  );
}

/** A day picked by stepping a day at a time, never past `max`. */
function DayStepper({
  label,
  value,
  max,
  onChange,
  testID,
}: {
  label: string;
  value: string;
  max: string;
  onChange(date: string): void;
  testID: string;
}) {
  const { i18n } = useTranslation();
  const { colors } = useTheme();
  const atMax = value >= max;
  return (
    <View className="flex-row items-center gap-2 rounded-card bg-surface px-3 py-2">
      <Text className="w-20 text-sm font-bold text-ink-soft">{label}</Text>
      <IconButton
        testID={`${testID}-previous`}
        label={`${label} −1`}
        icon={<ChevronLeft size={20} color={colors.ink} />}
        onPress={() => onChange(shiftDay(value, -1))}
      />
      <Text testID={`${testID}-value`} className="flex-1 text-center font-black text-ink">
        {dayTitle(value, i18n.language, true)}
      </Text>
      <View className={atMax ? "opacity-30" : ""}>
        <IconButton
          testID={`${testID}-next`}
          label={`${label} +1`}
          icon={<ChevronRight size={20} color={colors.ink} />}
          onPress={() => !atMax && onChange(shiftDay(value, 1))}
        />
      </View>
    </View>
  );
}
