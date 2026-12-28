import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { geo } from "@tokuly/api";
import { historyKeys } from "@tokuly/core/history";
import { HISTORY_ANSWERS } from "@tokuly/core/history/answers";
import { DAY_MEMO_FIELD_OF_REASON, DAY_MEMO_MAX, dayMemoRule } from "@tokuly/core/history/rules";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { say } from "#/lib/say";
import { asAccount, historyClient, NS } from "./data";

/**
 * The day's diary entry: a few words. Its photos are kept as they are
 * (added on the web); saving it empty without photos removes it.
 */
export function DayMemo({ date, memo }: { date: string; memo: geo.DayMemo | undefined }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const saved = memo?.text ?? "";
  const form = useAppForm({
    defaultValues: { text: saved },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await asAccount(() =>
          historyClient().setDayMemo({
            date,
            text: value.text.trim(),
            photoAssetIds: (memo?.photos ?? []).map((photo) => photo.assetId),
          }),
        );
        if (!answer) return;
        formApi.reset({ text: answer.memo?.text ?? "" }, { keepDefaultValues: true });
        say(
          HISTORY_ANSWERS,
          answer.memo?.text || answer.memo?.photos.length ? "memo.saved" : "memo.removed",
        );
        await queryClient.invalidateQueries({ queryKey: historyKeys.all });
      } catch (error) {
        showRefusal(formApi, error, DAY_MEMO_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const changed = useStore(form.store, ({ values }) => values.text.trim() !== saved.trim());
  const photos = memo?.photos.length ?? 0;
  return (
    <View className="gap-2">
      <SentFields sending={submitting}>
        <form.AppField name="text" validators={{ onChange: dayMemoRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="history-memo"
              label={t("memo.title")}
              placeholder={t("memo.placeholder")}
              maxLength={DAY_MEMO_MAX}
              multiline
            />
          )}
        </form.AppField>
      </SentFields>
      {photos > 0 && (
        <Text className="px-1 text-xs text-ink-faint">
          {t("mobile:history.memoPhotos", { count: photos })}
        </Text>
      )}
      <form.AppForm>
        <form.SubmitButton testID="history-memo-save" disabled={!changed}>
          {t("memo.save")}
        </form.SubmitButton>
      </form.AppForm>
    </View>
  );
}
