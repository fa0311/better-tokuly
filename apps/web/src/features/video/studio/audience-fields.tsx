import { common } from "@tokuly/api";
import { offeredVisibilities } from "@tokuly/core/video";
import { SelectField } from "#/components/ui/select";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { CircleField, LockedNote } from "../audience";
import { VIDEO_VISIBILITIES } from "../labels";

/** Who a video is published for. */
export interface Audience {
  visibility: common.Visibility;
  /** For CIRCLE: one of the caller's circles. */
  circleId: string;
}

/** What publishing offers first: everyone, or followers for someone under 16. */
export function useFirstAudience(): common.Visibility {
  const limited = useMe()?.publicPostingLimited ?? false;
  return limited ? common.Visibility.FOLLOWERS : common.Visibility.PUBLIC;
}

/** The question of publishing a video: who sees it. The same on the upload page and in the studio. */
export function AudienceFields({
  value,
  onChange,
}: {
  value: Audience;
  onChange(next: Audience): void;
}) {
  const { t } = useTranslation("video");
  // Under 16 nothing open to everyone is offered (what a video has stays).
  const limited = useMe()?.publicPostingLimited ?? false;
  return (
    <>
      <SelectField
        label={t("studio.editor.audience")}
        value={String(value.visibility)}
        onChange={(next) => onChange({ ...value, visibility: Number(next) as common.Visibility })}
        options={offeredVisibilities(
          VIDEO_VISIBILITIES,
          (option) => option.value,
          limited,
          value.visibility,
        ).map((option) => ({
          value: String(option.value),
          label: t(`visibility.${option.key}`),
          hint: t(`visibility.${option.key}Hint`),
        }))}
      />
      {value.visibility === common.Visibility.CIRCLE && (
        <CircleField
          label={t("visibility.circlePick")}
          emptyText={t("visibility.circleNone")}
          missingText={t("visibility.circleMissing")}
          value={value.circleId}
          onChange={(circleId) => onChange({ ...value, circleId })}
        />
      )}
      <LockedNote text={t("visibility.lockedNote")} />
    </>
  );
}
