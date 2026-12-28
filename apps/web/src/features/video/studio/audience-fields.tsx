import type { common } from "@tokuly/api";
import { PUBLISHED_FOR } from "@tokuly/core/audience";
import { AudienceField } from "#/components/audience-field";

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
  return (
    <AudienceField
      offer={PUBLISHED_FOR}
      value={value.visibility}
      onChange={(visibility) => onChange({ ...value, visibility })}
      circle={{ id: value.circleId, onChange: (circleId) => onChange({ ...value, circleId }) }}
      locks
    />
  );
}
