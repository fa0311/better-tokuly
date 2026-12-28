import { useQuery } from "@tanstack/react-query";
import { common, social } from "@tokuly/api";
import { type AudienceOffer, NOTE_FOR } from "@tokuly/core/audience";
import {
  AUDIENCE_OPTIONS,
  type Audience,
  type AudienceKey,
  audienceOption,
  chosenAudience,
  notesKeys,
} from "@tokuly/core/notes";
import { AudienceField } from "#/components/audience-field";
import { InlineFriendPicker } from "#/components/friend-picker";
import { api } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";

/** The custom circles of the viewer (close friends has its own choice). */
function useCustomCircles(enabled = true) {
  return useQuery({
    queryKey: notesKeys.circles,
    enabled,
    staleTime: 60_000,
    queryFn: async () =>
      (await api().service(social.CircleService).listCircles({})).circles.filter(
        (circle) => circle.kind === social.CircleKind.CUSTOM,
      ),
  });
}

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
  const { t } = useTranslation("notes");
  const lists = useCustomCircles();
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
        <InlineFriendPicker
          selected={value.directUserIds ?? []}
          onChange={(directUserIds) =>
            onChange({ visibility: common.Visibility.PRIVATE, directUserIds, direct: true })
          }
          empty={t("visibility.noFriends")}
        />
      }
    />
  );
}
