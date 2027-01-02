import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { geo, maxItems, media } from "@tokuly/api";
import { historyKeys } from "@tokuly/core/history";
import { HISTORY_ANSWERS } from "@tokuly/core/history/answers";
import { DAY_MEMO_FIELD_OF_REASON, DAY_MEMO_MAX, dayMemoRule } from "@tokuly/core/history/rules";
import { UPLOAD_START } from "@tokuly/core/media";
import { ImagePlus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { goesOn, SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { useUnsavedGuard } from "#/components/leave-guard";
import { PhotoStrip } from "#/features/media/photo-strip";
import { usePhotoUploads } from "#/features/media/photos";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { asAccount, historyClient, NS } from "./data";

const MAX_PHOTOS = maxItems(geo.SetDayMemoRequestSchema, "photoAssetIds") ?? Infinity;

/** The day's diary entry: a few words and photos. Saving it empty removes it. */
export function DayMemo({ date, memo }: { date: string; memo: geo.DayMemo | undefined }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const { colors } = useTheme();
  const saved = memo?.text ?? "";
  const savedPhotos = (memo?.photos ?? []).map((photo) => photo.assetId);
  const photos = usePhotoUploads(MAX_PHOTOS, {
    purposes: () => [media.AssetPurpose.DAY_MEMO],
    initial: (memo?.photos ?? []).map((photo) => ({
      key: photo.assetId,
      kind: "image",
      uri: pictureUrl(photo, 96) ?? "",
      assetId: photo.assetId,
      upload: UPLOAD_START,
    })),
  });
  const form = useAppForm({
    defaultValues: { text: saved },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await asAccount(() =>
          historyClient().setDayMemo({
            date,
            text: value.text.trim(),
            photoAssetIds: photos.assetIds,
          }),
        );
        if (!answer) return;
        goesOn(formApi, value, { text: answer.memo?.text ?? "" }, { keepDefaultValues: true });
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
  const changed =
    useStore(form.store, ({ values }) => values.text.trim() !== saved.trim()) ||
    photos.photos.length !== savedPhotos.length ||
    photos.assetIds.join() !== savedPhotos.join();
  useUnsavedGuard(changed || photos.busy);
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
        <PhotoStrip photos={photos.photos} onRemove={photos.remove} />
        <Button
          testID="history-memo-photo"
          variant="ghost"
          size="sm"
          icon={<ImagePlus size={18} color={colors.ink} />}
          disabled={photos.full}
          onPress={photos.pick}
        >
          {t("memo.addPhoto")}
        </Button>
      </SentFields>
      {photos.node}
      <form.AppForm>
        <form.SubmitButton
          testID="history-memo-save"
          disabled={!changed || photos.busy || photos.failed}
        >
          {t("memo.save")}
        </form.SubmitButton>
      </form.AppForm>
    </View>
  );
}
