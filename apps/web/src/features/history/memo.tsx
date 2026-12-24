import { useMutation, useQueryClient } from "@tanstack/react-query";
import { geo, maxItems, media } from "@tokuly/api";
import { ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PictureVeil, usePictureUploads } from "#/components/picture-upload";
import { Button } from "#/components/ui/button";
import { TextArea } from "#/components/ui/field";
import { useAddMedia } from "#/features/media";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import { historyClient, historyKeys } from "./api";

const MAX_TEXT = 2000;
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
  const [text, setText] = useState(savedText);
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
  const dirty =
    text !== savedText ||
    busy ||
    assetIds.join() !== savedPhotos.map((photo) => photo.assetId).join();

  const save = useMutation({
    mutationFn: () =>
      historyClient().setDayMemo({
        date,
        text: text.trim(),
        photoAssetIds: assetIds,
      }),
    onSuccess: async (response) => {
      setText(response.memo?.text ?? "");
      await queryClient.invalidateQueries({ queryKey: historyKeys.all });
      toast.success(
        response.memo?.text || response.memo?.photos.length ? t("memo.saved") : t("memo.removed"),
      );
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "history" })),
  });

  return (
    <section className="sticker rounded-card bg-surface p-5" aria-label={t("memo.title")}>
      <h2 className="font-black">📝 {t("memo.title")}</h2>
      <TextArea
        className="mt-3"
        aria-label={t("memo.title")}
        placeholder={t("memo.placeholder")}
        rows={3}
        maxLength={MAX_TEXT}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {photos.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {photos.map((photo) => (
            <li key={photo.key} className="relative">
              <img src={photo.url} alt="" className="sticker-sm size-20 rounded-2xl object-cover" />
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
        <Button
          size="sm"
          disabled={!dirty || busy}
          loading={save.isPending}
          onClick={() => save.mutate()}
        >
          {t("memo.save")}
        </Button>
      </div>
    </section>
  );
}
