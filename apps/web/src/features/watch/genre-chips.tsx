import { video } from "@tokuly/api";
import { CATEGORIES } from "@tokuly/core/video";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { useTranslation } from "#/lib/use-translation";

const { VideoCategory } = video;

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
        options={[
          { value: VideoCategory.UNSPECIFIED, label: t("feeds.allCategories") },
          ...CATEGORIES.map((genre) => ({
            value: genre.value,
            label: (
              <>
                <span aria-hidden>{genre.emoji}</span> {t(`category.${genre.key}`)}
              </>
            ),
          })),
        ]}
      />
    </div>
  );
}
