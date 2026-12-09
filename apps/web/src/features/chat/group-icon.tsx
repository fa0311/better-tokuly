import { media } from "@tokuly/api";
import { Camera, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Spinner } from "#/components/ui/spinner";
import { type MediaRules, useAddMedia } from "#/features/media";
import { uploadAndProcess } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { errorMessage } from "./errors";

const ICON: MediaRules = {
  kinds: ["image"],
  types: ["image/png", "image/jpeg", "image/webp", "image/gif"],
  max: 1,
  aspect: 1,
  round: true,
};

/**
 * The round "choose a picture" button for a group's icon. Uploads the chosen
 * image and reports the asset; `imageUrl` is what the group shows now.
 */
export function GroupIconPicker({
  imageUrl,
  onUploaded,
  disabled,
}: {
  imageUrl?: string;
  onUploaded(assetId: string, previewUrl: string): void;
  disabled?: boolean;
}) {
  const { t } = useTranslation("chat");
  const input = useAddMedia({
    rules: ICON,
    onAdd: ([file]) => void choose(file),
    testId: "group-icon-input",
  });
  const [uploading, setUploading] = useState(false);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const asset = await uploadAndProcess(file, { purpose: media.AssetPurpose.AVATAR });
      onUploaded(asset.id, asset.image?.url || URL.createObjectURL(file));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled || uploading}
        onClick={input.open}
        aria-label={t("group.chooseIcon")}
        className="pressable sticker relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-[1.4rem] bg-sky text-[#17122b] disabled:opacity-60"
      >
        {imageUrl ? (
          <img src={imageUrl} alt="" className="size-full object-cover" />
        ) : (
          <Users className="size-9" />
        )}
        <span className="absolute right-0 bottom-0 grid size-7 place-items-center rounded-tl-xl bg-ink text-surface">
          {uploading ? <Spinner className="size-4" /> : <Camera className="size-4" />}
        </span>
      </button>
      {input.node}
    </>
  );
}
