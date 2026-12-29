import { media } from "@tokuly/api";
import { Camera, Users } from "lucide-react";
import { useState } from "react";
import { usePictureUpload } from "#/components/picture-upload";
import { type MediaRules, useAddMedia } from "#/features/media";
import { useTranslation } from "#/lib/use-translation";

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
  emoji,
  onUploaded,
  disabled,
}: {
  imageUrl?: string;
  /** What stands for the group while it has no picture. */
  emoji?: string;
  /** Its promise is the save: the chosen picture stays up until then. */
  onUploaded(assetId: string, previewUrl: string): void | Promise<void>;
  disabled?: boolean;
}) {
  const { t } = useTranslation("chat");
  const input = useAddMedia({
    rules: ICON,
    onAdd: ([file]) => void choose(file),
    testId: "group-icon-input",
  });
  const picture = usePictureUpload({ purpose: media.AssetPurpose.AVATAR, namespace: "chat" });
  const [saving, setSaving] = useState<string>();
  const url = picture.sending ?? saving ?? imageUrl;

  const choose = async (file: File | undefined) => {
    if (!file) return;
    const sent = await picture.send(file);
    if (!sent) return;
    setSaving(sent.url);
    await onUploaded(sent.asset.id, sent.url);
    setSaving(undefined);
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled || picture.busy}
        onClick={input.open}
        aria-label={t("group.chooseIcon")}
        aria-busy={picture.busy}
        className="pressable sticker relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-[1.4rem] bg-sky text-[#17122b] disabled:opacity-60 aria-busy:opacity-100"
      >
        {url ? (
          <img src={url} alt="" className="size-full object-cover" />
        ) : emoji ? (
          <span className="text-4xl leading-none">{emoji}</span>
        ) : (
          <Users className="size-9" />
        )}
        <span className="absolute right-0 bottom-0 grid size-7 place-items-center rounded-tl-xl bg-ink text-surface">
          <Camera className="size-4" />
        </span>
        {picture.veil}
      </button>
      {input.node}
    </>
  );
}
