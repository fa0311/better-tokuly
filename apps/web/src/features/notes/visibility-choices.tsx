import { useQuery } from "@tanstack/react-query";
import { common, social } from "@tokuly/api";
import { type AudienceOffer, NOTE_FOR } from "@tokuly/core/audience";
import { customCirclesQuery } from "@tokuly/core/friends";
import {
  AUDIENCE_OPTIONS,
  type Audience,
  type AudienceKey,
  audienceOption,
  chosenAudience,
} from "@tokuly/core/notes";
import { AudienceField } from "#/components/audience-field";
import { api } from "#/lib/api";
import { NamedPeople } from "./named-people";

/** Who sees a note, every choice in view: in the composer's dialog, and where a posted note's is changed. */
export function VisibilityChoices({
  value,
  onChange,
  disabled,
  minRank = 0,
}: {
  value: Audience;
  onChange(value: Audience): void;
  disabled?: boolean;
  /** A reply cannot be shown more widely than the note it answers. */
  minRank?: number;
}) {
  // The one the field picks from: once a list is offered, which one it is stands with it.
  const lists = useQuery(customCirclesQuery(() => api().service(social.CircleService)));
  const current = audienceOption(value).key;
  // A list is offered to who has one.
  const { circle, ...others } = NOTE_FOR;
  const offer: AudienceOffer<AudienceKey> =
    lists.data?.length || current === "circle" ? { ...others, circle } : others;
  return (
    <AudienceField<AudienceKey>
      open
      locks
      offer={offer}
      value={current}
      onChange={(key) => onChange(chosenAudience(key, value))}
      disabled={disabled}
      tooWide={(key) => (AUDIENCE_OPTIONS.find((one) => one.key === key)?.rank ?? 0) < minRank}
      circle={{
        id: value.circleId ?? "",
        onChange: (circleId) => onChange({ visibility: common.Visibility.CIRCLE, circleId }),
      }}
      people={
        <NamedPeople
          userIds={value.directUserIds ?? []}
          onChange={(directUserIds) =>
            onChange({ visibility: common.Visibility.PRIVATE, directUserIds, direct: true })
          }
        />
      }
    />
  );
}
