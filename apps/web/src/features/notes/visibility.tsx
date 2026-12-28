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
import { AUDIENCE_ICONS, AudienceField } from "#/components/audience-field";
import { InlineFriendPicker } from "#/components/friend-picker";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/** The custom circles of the viewer (close friends has its own choice). */
export function useCustomCircles(enabled = true) {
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

/** A small marker on notes that are not shared with everyone: an icon with the audience as its label. */
export function VisibilityMark({
  visibility,
  direct,
  className,
}: {
  visibility: common.Visibility;
  /** The note names people (a direct note). */
  direct?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("audience");
  if (visibility === common.Visibility.PUBLIC || visibility === common.Visibility.UNSPECIFIED)
    return null;
  const shown = audienceOption({ visibility, directUserIds: direct ? ["?"] : [] });
  const Icon = AUDIENCE_ICONS[shown.key];
  return (
    <span
      role="img"
      aria-label={t(`who.${shown.key}.label`)}
      title={t(`who.${shown.key}.label`)}
      className={cn(
        "inline-flex shrink-0",
        shown.key === "closeFriends" ? "text-success" : "text-ink-faint",
        className,
      )}
    >
      <Icon className={cn("size-3.5", shown.key === "closeFriends" && "fill-current")} />
    </span>
  );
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
