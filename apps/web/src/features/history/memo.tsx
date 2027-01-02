import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { geo, maxItems, media } from "@tokuly/api";
import { HISTORY_ANSWERS } from "@tokuly/core/history/answers";
import { DAY_MEMO_FIELD_OF_REASON, DAY_MEMO_MAX, dayMemoRule } from "@tokuly/core/history/rules";
import { ImagePlus, X } from "lucide-react";
import { useLeaveGuard } from "#/components/leave-guard";
import { PictureVeil, usePictureUploads } from "#/components/picture-upload";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { goesOn, showRefusal, useAppForm } from "#/components/ui/form";
import { useAddMedia } from "#/features/media";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { historyClient, historyKeys } from "./api";

const MAX_PHOTOS = maxItems(geo.SetDayMemoRequestSchema, "photoAssetIds") ?? Infinity;

/** The diary entry of a day: a few words and photos. Saving it empty removes it. */
export function DayMemoEditor({ date, memo }: { date: string; memo: geo.DayMemo | undefined }) {
  const { t } = useTranslation("history");
  const queryClient = useQueryClient();
  const savedText = memo?.text ?? "";
  const savedPhotos = (memo?.photos ?? []).map((photo) => ({
    assetId: photo.assetId,
    url: pictureUrl(photo, 80),
  }));
  const {
    pictures: photos,
    busy,
    assetIds,
    add,
    remove,
  } = usePictureUploads({
    purpose: media.AssetPurpose.DAY_MEMO,
    namespace: "history",
    saved: savedPhotos,
  });
  const fileInput = useAddMedia({
    rules: { kinds: ["image"], max: MAX_PHOTOS - photos.length },
    onAdd: (files) => add(files.slice(0, MAX_PHOTOS - photos.length)),
    label: t("memo.addPhoto"),
  });
  const form = useAppForm({
    defaultValues: { text: savedText },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { memo: saved } = await historyClient().setDayMemo({
          date,
          text: value.text.trim(),
          photoAssetIds: assetIds,
        });
        goesOn(formApi, value, { text: saved?.text ?? "" }, { keepDefaultValues: true });
        await queryClient.invalidateQueries({ queryKey: historyKeys.all });
        say(HISTORY_ANSWERS, saved?.text || saved?.photos.length ? "memo.saved" : "memo.removed");
      } catch (error) {
        showRefusal(formApi, error, DAY_MEMO_FIELD_OF_REASON, "history");
      }
    },
  });
  const dirty =
    useStore(form.store, (state) => state.values.text !== savedText) ||
    assetIds.join() !== savedPhotos.map((photo) => photo.assetId).join();
  const guard = useLeaveGuard(dirty || busy);

  return (
    <section className="sticker rounded-card bg-surface p-5" aria-label={t("memo.title")}>
      <Heading level={3}>📝 {t("memo.title")}</Heading>
      <form.AppForm>
        <form.Form>
          <form.AppField name="text" validators={{ onChange: dayMemoRule }}>
            {(field) => (
              <field.TextArea
                className="mt-3"
                namespace="history"
                aria-label={t("memo.title")}
                placeholder={t("memo.placeholder")}
                rows={3}
                maxLength={DAY_MEMO_MAX}
              />
            )}
          </form.AppField>
          {photos.length > 0 && (
            <ul className="mt-1 flex flex-wrap gap-2">
              {photos.map((photo) => (
                <li key={photo.key} className="relative">
                  <img
                    src={photo.url}
                    alt=""
                    className="sticker-sm size-20 rounded-2xl object-cover"
                  />
                  <PictureVeil picture={photo} className="rounded-2xl" />
                  <button
                    type="button"
                    aria-label={t("memo.removePhoto")}
                    onClick={() => remove(photo.key)}
                    className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full border-2 border-ink bg-surface"
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 flex items-center justify-between gap-2">
            {fileInput.node}
            <Button
              variant="ghost"
              size="sm"
              icon={<ImagePlus className="size-4" />}
              disabled={photos.length >= MAX_PHOTOS}
              onClick={fileInput.open}
            >
              {t("memo.addPhoto")}
            </Button>
            <form.SubmitButton size="sm" disabled={!dirty || busy}>
              {t("memo.save")}
            </form.SubmitButton>
          </div>
        </form.Form>
      </form.AppForm>
      {guard.question}
    </section>
  );
}
