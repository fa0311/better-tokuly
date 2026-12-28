import { social } from "@tokuly/api";
import { PUBLISHED_FOR } from "@tokuly/core/audience";
import type { ShortSettings } from "@tokuly/core/shorts";
import { useTranslation } from "react-i18next";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { AudienceField } from "#/components/audience-field";
import { SwitchRow } from "#/components/form-rows";
import { api } from "#/lib/api";

const _circleClient = () => api().service(social.CircleService);

/**
 * Who sees a short and what others may do with it, for the post form and the
 * editor: the audience (with its circle), comments, remixes and duets. A
 * locked account is told that "public" does not reach the whole world.
 */
export function SettingsFields({
  value,
  onChange,
}: {
  value: ShortSettings;
  onChange(value: ShortSettings): void;
}) {
  const { t } = useTranslation("shorts");
  return (
    <>
      <AudienceField
        testID="short-visibility"
        offer={PUBLISHED_FOR}
        value={value.visibility}
        onChange={(visibility) => onChange({ ...value, visibility })}
        circle={{ id: value.circleId, onChange: (circleId) => onChange({ ...value, circleId }) }}
        locks
      />
      <SwitchRow
        testID="short-comments-switch"
        label={t("form.comments")}
        hint={t("form.commentsHint")}
        value={value.commentsEnabled}
        onChange={(commentsEnabled) => onChange({ ...value, commentsEnabled })}
      />
      <SwitchRow
        testID="short-remix-switch"
        label={t("form.remix")}
        hint={t("form.remixHint")}
        value={value.allowRemix}
        onChange={(allowRemix) => onChange({ ...value, allowRemix })}
      />
      <SwitchRow
        testID="short-duet-switch"
        label={t("form.duet")}
        hint={t("form.duetHint")}
        value={value.allowDuet}
        onChange={(allowDuet) => onChange({ ...value, allowDuet })}
      />
      <AdultsOnlySwitch
        value={value.adultsOnly}
        onChange={(adultsOnly) => onChange({ ...value, adultsOnly })}
      />
    </>
  );
}
