import type { video } from "@tokuly/api";
import { GENRE_CHOICES } from "@tokuly/core/video";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { useTranslation } from "#/lib/use-translation";

/** The genre a list of みる is narrowed to: its videos', what is on air, what is planned. Words: `video`. */
export function GenreChips({
  value,
  onChange,
  className,
}: {
  /** `UNSPECIFIED` for every genre. */
  value: video.VideoCategory;
  onChange(genre: video.VideoCategory): void;
  className?: string;
}) {
  const { t } = useTranslation("video");
  return (
    <div className={className}>
      <ChoiceChips<video.VideoCategory>
        className="-mx-4 px-4 pb-1"
        label={t("feeds.categories")}
        value={value}
        onChange={onChange}
        options={GENRE_CHOICES.map(({ value: genre, label, emoji }) => ({
          value: genre,
          label: (
            <>
              {emoji && <span aria-hidden>{emoji}</span>} {t(label)}
            </>
          ),
        }))}
      />
    </div>
  );
}
