import { useMutation, useQueryClient } from "@tanstack/react-query";
import { media, moments } from "@tokuly/api";
import {
  type MomentReactionChoice,
  momentKeys,
  REALMOJI_FACES,
  reactToMoment,
  realmojiGlyph,
  setMyReaction,
} from "@tokuly/core/moments";
import { MOMENTS_ANSWERS } from "@tokuly/core/moments/answers";
import { Sticker } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { NotRead } from "#/components/ui/not-read";
import { PlainButton } from "#/components/ui/plain-button";
import { StampImage, StampPicker } from "#/features/stamps";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { uploadAndProcess } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { reactionClient, useRealmojis } from "./api";
import { faceKey } from "./faces";
import { SelfieDialog } from "./selfie-dialog";

/** A selfie for a selfie reaction, uploaded and ready. */
const uploadSelfie = async (picture: File) =>
  (await uploadAndProcess(picture, { purpose: media.AssetPurpose.REALMOJI })).id;

/**
 * Reacting to a friend's unlocked moment: one of the five selfie reaction faces
 * (a face not in the library yet is taken on the way), ⚡ a selfie taken
 * just for this, or a stamp. One reaction per person; the one already
 * chosen is lit, and tapping it again takes it back.
 */
export function ReactionPicker({ moment }: { moment: moments.Moment }) {
  const { t } = useTranslation("moments");
  const queryClient = useQueryClient();
  const me = useMe();
  const library = useRealmojis();
  const [taking, setTaking] = useState<moments.RealmojiEmoji | null>(null);
  const mine = moment.myReaction?.reaction;

  const react = useMutation({
    mutationFn: ({ choice }: { choice?: MomentReactionChoice }) =>
      reactToMoment(queryClient, reactionClient, moment, choice, me?.user),
    onError: (error) => toast.error(errorMessage(error)),
  });
  const shot = useMutation({
    mutationFn: async ({ emoji, picture }: { emoji: moments.RealmojiEmoji; picture: File }) => {
      const assetId = await uploadSelfie(picture);
      const kept = emoji !== moments.RealmojiEmoji.INSTANT;
      if (kept) {
        await reactionClient().setRealmoji({ emoji, assetId });
        void queryClient.invalidateQueries({ queryKey: momentKeys.realmojis });
      }
      const { reaction } = await reactionClient().react({
        momentId: moment.id,
        reaction: { case: "realmoji", value: emoji },
        assetId: kept ? undefined : assetId,
      });
      return reaction;
    },
    onSuccess: (reaction) => setMyReaction(queryClient, moment.id, reaction),
    onError: (error) => toast.error(errorMessage(error)),
  });

  const pictures = new Map(library.data?.map((entry) => [entry.emoji, entry.image]));
  // Only a selfie on its way up takes time: there is nothing to show before it is there.
  const busy = shot.isPending;
  // A face of the library is taken anew only when it is known that there is none.
  const faceKnown = (emoji: moments.RealmojiEmoji) =>
    library.data !== undefined || emoji === moments.RealmojiEmoji.INSTANT;
  const chooseFace = (emoji: moments.RealmojiEmoji) => {
    if (mine?.case === "realmoji" && mine.value.emoji === emoji) return react.mutate({});
    if (emoji === moments.RealmojiEmoji.INSTANT || !pictures.has(emoji)) {
      if (emoji !== moments.RealmojiEmoji.INSTANT) say(MOMENTS_ANSWERS, "react.needSelfie");
      return setTaking(emoji);
    }
    react.mutate({ choice: { case: "realmoji", value: emoji, image: pictures.get(emoji) } });
  };

  return (
    <fieldset
      className="flex flex-wrap gap-1.5"
      aria-label={t("react.label")}
      aria-busy={busy || undefined}
      data-testid="moment-react"
    >
      {library.isLoadingError && (
        <div className="w-full">
          <NotRead query={library} compact />
        </div>
      )}
      {[...REALMOJI_FACES, moments.RealmojiEmoji.INSTANT].map((emoji) => {
        const picture = pictures.get(emoji);
        const chosen = mine?.case === "realmoji" && mine.value.emoji === emoji;
        return (
          <PlainButton
            key={emoji}
            disabled={!faceKnown(emoji)}
            sending={busy}
            aria-pressed={chosen}
            aria-label={`${realmojiGlyph(emoji)} ${t(faceKey(emoji))}`}
            onClick={() => chooseFace(emoji)}
            className={cn(
              "pressable relative grid aspect-square max-w-11 min-w-0 flex-1 place-items-center overflow-hidden rounded-full border-2 bg-surface-2 text-xl",
              chosen ? "border-brand ring-2 ring-brand" : "border-line",
            )}
          >
            {picture ? (
              <>
                <img
                  src={pictureUrl(picture, 44)}
                  alt=""
                  className="absolute inset-0 size-full object-cover"
                />
                <span className="absolute -right-0.5 -bottom-0.5 text-sm" aria-hidden>
                  {realmojiGlyph(emoji)}
                </span>
              </>
            ) : (
              <span aria-hidden>{realmojiGlyph(emoji)}</span>
            )}
          </PlainButton>
        );
      })}
      <StampPicker
        onPick={(stamp) =>
          react.mutate(
            mine?.case === "stamp" && mine.value.id === stamp.id
              ? {}
              : { choice: { case: "stamp", value: stamp } },
          )
        }
        trigger={
          <PlainButton
            sending={busy}
            aria-pressed={mine?.case === "stamp"}
            aria-label={t("react.stamp")}
            className={cn(
              "pressable grid aspect-square max-w-11 min-w-0 flex-1 place-items-center overflow-hidden rounded-full border-2 bg-surface-2",
              mine?.case === "stamp" ? "border-brand ring-2 ring-brand" : "border-line",
            )}
          >
            {mine?.case === "stamp" ? (
              <StampImage stamp={mine.value} size={32} />
            ) : (
              <Sticker className="size-5" />
            )}
          </PlainButton>
        }
      />
      <SelfieDialog
        emoji={taking}
        onClose={() => setTaking(null)}
        onShot={(picture) => taking !== null && shot.mutate({ emoji: taking, picture })}
      />
    </fieldset>
  );
}

/** The first reactions on a moment, each as its selfie or stamp with the reactor's face. */
export function ReactionStrip({ moment }: { moment: moments.Moment }) {
  const { t } = useTranslation("moments");
  if (moment.reactionCount === 0) return null;
  return (
    <div className="flex items-center gap-2" data-testid="moment-reactions">
      <ul className="flex -space-x-2">
        {moment.reactions.slice(0, 5).map((reaction) => (
          // One reaction each: whose it is stays when the reaction changes.
          <li key={reaction.user?.id ?? reaction.id} className="flex">
            <ReactionFace reaction={reaction} size={36} />
          </li>
        ))}
      </ul>
      <span className="text-xs font-black text-ink-soft">
        {t("card.reactions", { count: moment.reactionCount })}
      </span>
    </div>
  );
}

/** One reaction: the selfie (or the stamp) in a circle, the emoji in the corner. */
export function ReactionFace({
  reaction,
  size,
}: {
  reaction: moments.MomentReaction;
  size: number;
}) {
  const nameOf = useNameOf();
  const value = reaction.reaction;
  return (
    <span
      className="relative inline-grid place-items-center rounded-full border-2 border-surface bg-surface-2"
      style={{ width: size, height: size }}
      title={nameOf({ user: reaction.user })}
    >
      {value.case === "realmoji" && value.value.image ? (
        <img
          src={pictureUrl(value.value.image, size)}
          alt={nameOf({ user: reaction.user })}
          className="size-full rounded-full object-cover"
        />
      ) : value.case === "stamp" ? (
        <StampImage stamp={value.value} size={size - 6} />
      ) : (
        <Avatar user={reaction.user} size="sm" />
      )}
      {value.case === "realmoji" && (
        <span className="absolute -right-1 -bottom-1 text-xs" aria-hidden>
          {realmojiGlyph(value.value.emoji)}
        </span>
      )}
    </span>
  );
}
