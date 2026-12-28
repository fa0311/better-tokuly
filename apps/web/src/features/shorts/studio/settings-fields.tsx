import { PUBLISHED_FOR } from "@tokuly/core/audience";
import type { ShortSettings } from "@tokuly/core/shorts";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { AudienceField } from "#/components/audience-field";
import { SwitchRow } from "#/components/ui/switch";
import { useTranslation } from "#/lib/use-translation";

/** The audience and the switches of a short, for the post form and the editor. */
export function SettingsFields({
  value,
  onChange,
}: {
  value: ShortSettings;
  onChange(value: ShortSettings): void;
}) {
  const { t } = useTranslation("shorts");
  return (
    <div className="flex flex-col gap-2">
      <AudienceField
        offer={PUBLISHED_FOR}
        value={value.visibility}
        onChange={(visibility) => onChange({ ...value, visibility })}
        circle={{ id: value.circleId, onChange: (circleId) => onChange({ ...value, circleId }) }}
        locks
      />
      <SwitchRow
        label={t("form.comments")}
        hint={t("form.commentsHint")}
        checked={value.commentsEnabled}
        onChange={(commentsEnabled) => onChange({ ...value, commentsEnabled })}
      />
      <SwitchRow
        label={t("form.remix")}
        hint={t("form.remixHint")}
        checked={value.allowRemix}
        onChange={(allowRemix) => onChange({ ...value, allowRemix })}
      />
      <SwitchRow
        label={t("form.duet")}
        hint={t("form.duetHint")}
        checked={value.allowDuet}
        onChange={(allowDuet) => onChange({ ...value, allowDuet })}
      />
      <AdultsOnlySwitch
        checked={value.adultsOnly}
        onChange={(adultsOnly) => onChange({ ...value, adultsOnly })}
      />
    </div>
  );
}
