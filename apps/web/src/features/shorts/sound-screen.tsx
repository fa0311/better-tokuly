import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { shorts } from "@tokuly/api";
import { imageUrl } from "@tokuly/core/shorts";
import { Music2, Plus } from "lucide-react";
import { UserName, useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { EmojiText } from "#/features/emoji";
import { compactCount } from "#/features/engagement";
import { useTranslation } from "#/lib/use-translation";
import { discoveryClient, shortKeys } from "./api";
import { ShortList } from "./short-tile";

/** A sound by its ID. */
export function useSound(soundId: string | undefined) {
  return useQuery({
    queryKey: shortKeys.sound(soundId ?? ""),
    queryFn: async () => (await discoveryClient().getSound({ soundId })).sound!,
    enabled: Boolean(soundId),
    retry: false,
  });
}

/** `/sound/<id>`: a sound, the shorts set to it, and the way to make one more. */
export function SoundScreen({ soundId }: { soundId: string }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("shorts");
  const query = useSound(soundId);
  const sound = query.data;
  const original = sound?.kind === shorts.SoundKind.ORIGINAL;
  const cover = imageUrl(sound?.cover, 96);

  return (
    <Page title={t("sound.pageTitle")} back="/shorts" wide>
      {!sound || notRead(query) ? (
        <NotRead
          query={query}
          namespace="shorts"
          loading={<Skeleton className="h-28 rounded-card" />}
        />
      ) : (
        <>
          {/* Drawn by hand: the head of the page, the sound with what can be done with it. */}
          <section className="sticker mb-5 flex flex-wrap items-center gap-4 rounded-card bg-surface p-4">
            <span className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-3xl border-2 border-ink bg-pink text-white">
              {cover ? (
                <img src={cover} alt="" className="absolute inset-0 size-full object-cover" />
              ) : (
                <Music2 className="size-9" />
              )}
            </span>
            <div className="min-w-0 flex-1 basis-40">
              <Heading level={1} data-testid="sound-title">
                <EmojiText
                  text={
                    sound.title ||
                    t("sound.original", { name: nameOf({ channel: sound.channel }) }).trim()
                  }
                />
              </Heading>
              <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 text-sm font-bold text-ink-soft">
                {original ? (
                  sound.channel ? (
                    <UserName channel={sound.channel} className="hover:text-ink" />
                  ) : (
                    t("sound.originGone")
                  )
                ) : (
                  sound.artist && <EmojiText text={sound.artist} />
                )}
              </p>
              <p className="mt-1 text-sm text-ink-soft">
                {t("sound.uses", { count: compactCount(Number(sound.useCount), i18n.language) })}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {sound.originShortId && (
                <Link
                  to="/shorts/$shortId"
                  params={{ shortId: sound.originShortId }}
                  className="pressable sticker inline-flex h-11 items-center rounded-full bg-surface px-5 font-bold"
                >
                  {t("sound.origin")}
                </Link>
              )}
              {sound.reusable && (
                <Link
                  to="/shorts/new"
                  search={{ sound: sound.id }}
                  className="pressable sticker inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 font-bold text-on-brand"
                >
                  <Plus className="size-5" />
                  {t("sound.use")}
                </Link>
              )}
            </div>
          </section>
          <ShortList
            context={{ kind: "sound", key: sound.id }}
            empty={<EmptyState emoji="🎧" title={t("sound.empty")} body={t("sound.emptyBody")} />}
          />
        </>
      )}
    </Page>
  );
}
