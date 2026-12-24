import { common } from "@tokuly/api";
import { SelectField } from "#/components/ui/select";
import { useTranslation } from "#/lib/use-translation";
import { CircleField, LockedNote } from "../audience";
import { VIDEO_VISIBILITIES } from "../labels";

/** Who a video is published for. */
export interface Audience {
  visibility: common.Visibility;
  /** For CIRCLE: one of the caller's circles. */
  circleId: string;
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
  return (
    <>
      <SelectField
        label={t("studio.editor.audience")}
        value={String(value.visibility)}
        onChange={(next) => onChange({ ...value, visibility: Number(next) as common.Visibility })}
        options={VIDEO_VISIBILITIES.map((option) => ({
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
