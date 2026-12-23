import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type identity, media } from "@tokuly/api";
import { beingChecked } from "@tokuly/core/media";
import { profileKeys } from "@tokuly/core/profile";
import { Camera, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BeingChecked, type UploadStage, UploadVeil } from "#/components/being-checked";
import { UserHandle, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { type MediaRules, useAddMedia } from "#/features/media";
import { accountClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { uploadAndProcess } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { useOwnPicture } from "#/lib/withheld";
import { adoptMe } from "../data";

type Slot = "avatar" | "banner";

/** A profile picture is a square shown rounded, a banner a strip three times as wide. */
const SLOTS = {
  avatar: {
    purpose: media.AssetPurpose.AVATAR,
    rules: { kinds: ["image"], max: 1, aspect: 1, round: true, facing: "user" },
  },
  banner: {
    purpose: media.AssetPurpose.BANNER,
    rules: { kinds: ["image"], max: 1, aspect: 3, tools: ["crop"] },
  },
} satisfies Record<Slot, { purpose: media.AssetPurpose; rules: MediaRules }>;

/** The banner and avatar as they look on the profile, each with change / remove. */
export function ProfileImages({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const queryClient = useQueryClient();
  // The slot stays set while the confirmation closes, so its text does not vanish mid-animation.
  const [removing, setRemoving] = useState<{ slot: Slot; open: boolean }>({
    slot: "avatar",
    open: false,
  });
  const askRemove = (slot: Slot) => setRemoving({ slot, open: true });
  const closeRemove = () => setRemoving((current) => ({ ...current, open: false }));

  const applied = (response: identity.UpdateProfileResponse) => {
    adoptMe(response.me);
    void queryClient.invalidateQueries({ queryKey: profileKeys.profiles });
  };

  const [stage, setStage] = useState<UploadStage>("uploading");
  const [progress, setProgress] = useState(0);
  const upload = useMutation({
    mutationFn: async ({ slot, image }: { slot: Slot; image: File }) => {
      setStage("uploading");
      setProgress(0);
      const asset = await uploadAndProcess(image, {
        purpose: SLOTS[slot].purpose,
        onProgress: (sent) => {
          setProgress(sent);
          if (sent === 1) setStage("processing");
        },
        onUpdate: (update) => setStage(beingChecked(update) ? "checking" : "processing"),
      });
      return accountClient().updateProfile(
        slot === "avatar" ? { avatarAssetId: asset.id } : { bannerAssetId: asset.id },
      );
    },
    onSuccess: (response, { slot }) => {
      applied(response);
      toast.success(t(`profile.${slot}.changed`));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
  });

  const remove = useMutation({
    // An empty asset ID clears the image.
    mutationFn: (slot: Slot) =>
      accountClient().updateProfile(
        slot === "avatar" ? { avatarAssetId: "" } : { bannerAssetId: "" },
      ),
    onSuccess: (response, slot) => {
      applied(response);
      closeRemove();
      toast.success(t(`profile.${slot}.removed`));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
  });

  const pickers = {
    avatar: useAddMedia({
      rules: SLOTS.avatar.rules,
      onAdd: ([image]) => image && upload.mutate({ slot: "avatar", image }),
      testId: "avatar-file",
    }),
    banner: useAddMedia({
      rules: SLOTS.banner.rules,
      onAdd: ([image]) => image && upload.mutate({ slot: "banner", image }),
      testId: "banner-file",
    }),
  };
  const uploading = upload.isPending ? upload.variables.slot : null;

  const user = me.user;
  const banner = me.banner?.url;
  const hasAvatar = Boolean(user?.avatar?.url);
  const avatarPicture = useOwnPicture(user?.avatar, true, pictureUrl(user?.avatar, 96));
  const bannerPicture = useOwnPicture(me.banner, true, banner);

  return (
    <div className="sticker overflow-hidden rounded-card bg-surface" data-testid="profile-images">
      {/* Without a banner the profile shows the avatar's main colour, so this does too. */}
      <div
        data-testid="banner-preview"
        className="relative aspect-[3/1] bg-cover bg-center"
        style={
          banner
            ? { backgroundImage: `url(${banner})` }
            : { background: user?.avatar?.dominantColor ?? "var(--brand)" }
        }
      >
        {uploading === "banner" ? (
          <UploadVeil stage={stage} progress={progress} />
        ) : (
          bannerPicture.withheld && <BeingChecked />
        )}
        <div className="absolute top-3 right-3 flex gap-2">
          {banner && (
            <Button
              size="icon-sm"
              variant="secondary"
              aria-label={t("profile.banner.remove")}
              onClick={() => askRemove("banner")}
            >
              <Trash2 className="size-4" />
            </Button>
          )}
          <Button
            size="sm"
            variant="secondary"
            icon={<Camera className="size-4" />}
            loading={uploading === "banner"}
            onClick={pickers.banner.open}
          >
            {t("profile.banner.change")}
          </Button>
        </div>
      </div>
      <div className="px-4 pb-4">
        <div className="flex items-end gap-3">
          <div className="relative -mt-10 shrink-0">
            <Avatar key={String(avatarPicture.withheld)} user={user} size="xl" outlined />
            {uploading === "avatar" ? (
              <UploadVeil stage={stage} progress={progress} className="rounded-[1.6rem]" />
            ) : (
              avatarPicture.withheld && (
                <BeingChecked className="rounded-[1.6rem] border-2 border-ink" />
              )
            )}
            <button
              type="button"
              aria-label={t("profile.avatar.change")}
              onClick={pickers.avatar.open}
              disabled={uploading === "avatar"}
              className="pressable sticker-sm absolute -right-2 -bottom-2 grid size-10 place-items-center rounded-full bg-brand text-on-brand"
            >
              <Camera className="size-5" />
            </button>
          </div>
          <div className="min-w-0 flex-1 pb-0.5">
            <p className="truncate text-lg font-black">
              <UserName user={user} link={false} />
            </p>
            <UserHandle user={user} className="block text-sm font-bold text-ink-soft" />
          </div>
        </div>
        {hasAvatar && (
          <Button
            size="sm"
            variant="ghost"
            className="mt-3 -ml-2 text-ink-soft"
            icon={<Trash2 className="size-4" />}
            onClick={() => askRemove("avatar")}
          >
            {t("profile.avatar.remove")}
          </Button>
        )}
      </div>

      {pickers.avatar.node}
      {pickers.banner.node}
      <ConfirmDialog
        open={removing.open}
        onOpenChange={(open) => !open && closeRemove()}
        title={t(`profile.${removing.slot}.removeTitle`)}
        description={t(`profile.${removing.slot}.removeBody`)}
        confirmLabel={t("profile.removeConfirm")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate(removing.slot)}
      />
    </div>
  );
}
