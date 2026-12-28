import { useQuery } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import {
  type AudienceKey,
  type AudienceOffer,
  audienceOf,
  offeredAudiences,
} from "@tokuly/core/audience";
import { circleChoice, customCirclesQuery } from "@tokuly/core/friends";
import {
  AtSign,
  Check,
  CircleDot,
  EyeOff,
  Globe,
  Heart,
  Link,
  Lock,
  MailOpen,
  MessageCircleQuestion,
  MessagesSquare,
  Network,
  Star,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";
import { type ComponentType, type ReactNode, useEffect } from "react";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { NotRead } from "#/components/ui/not-read";
import { SelectField } from "#/components/ui/select";
import { SteadyText } from "#/components/ui/steady-text";
import { followClient, followKeys } from "#/features/friends/follow-data";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/** The icon of each choice, also where a thing says who it is for. */
export const AUDIENCE_ICONS: Record<AudienceKey, ComponentType<{ className?: string }>> = {
  public: Globe,
  noFeed: EyeOff,
  unlisted: Link,
  followers: UserRoundCheck,
  friendsOfFriends: Network,
  friends: UsersRound,
  bestFriends: Heart,
  closeFriends: Star,
  circle: CircleDot,
  group: MessagesSquare,
  invited: MailOpen,
  chosen: AtSign,
  asker: MessageCircleQuestion,
  private: Lock,
};

/**
 * Who sees a thing: the one field that asks it (docs/develop/ui.md). The place says what it offers
 * (`offer`, each choice with the place's own value); the title, the order and the words are the
 * same everywhere. The app has the same component.
 */
export function AudienceField<T>({
  offer,
  value,
  onChange,
  what,
  note,
  circle,
  people,
  group,
  locks,
  open,
  tooWide,
  disabled,
  className,
}: {
  offer: AudienceOffer<T>;
  value: T;
  onChange(value: T): void;
  /** What is asked about, on a page that asks it of several things. */
  what?: string;
  /** What else this place does with the choice (a room: that the invited come in too). */
  note?: ReactNode;
  /** With `circle` offered: which list, asked under it. */
  circle?: { id: string; onChange(id: string): void };
  /** With `chosen` offered: the picker of the people, shown under it. */
  people?: ReactNode;
  /** With `group` offered: the picker of the group chat. */
  group?: ReactNode;
  /** A locked account narrows it: then the field says so. */
  locks?: boolean;
  /** Every choice in view, where a sheet or a section is about nothing else. */
  open?: boolean;
  /** The choices that are off, being wider than what the thing answers. */
  tooWide?(key: AudienceKey): boolean;
  disabled?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("audience");
  const keys = offeredAudiences(offer);
  const current = audienceOf(offer, value);
  const title = what ? t("titleOf", { what }) : t("title");
  const choose = (key: AudienceKey) => onChange(offer[key] as T);
  const picker =
    current === "circle" && circle ? (
      <CircleField value={circle.id} onChange={circle.onChange} />
    ) : current === "chosen" ? (
      people
    ) : current === "group" ? (
      group
    ) : null;
  return (
    <div className={cn("flex flex-col gap-2", className)} data-testid="audience-field">
      {open ? (
        <ChoiceGroup
          label={title}
          value={current}
          onChange={choose}
          disabled={disabled}
          className="flex flex-col gap-1.5"
        >
          {keys.map((key) => {
            const Icon = AUDIENCE_ICONS[key];
            const chosen = key === current;
            return (
              <Choice
                key={key}
                value={key}
                disabled={tooWide?.(key)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-start transition-colors data-[disabled]:opacity-50",
                  chosen ? "border-ink bg-brand-soft" : "border-line hover:border-ink-faint",
                )}
              >
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-xl border-2 border-ink",
                    chosen ? "bg-lime text-[#17122b]" : "bg-surface",
                  )}
                >
                  <Icon className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{t(`who.${key}.label`)}</span>
                  <span className="block text-xs text-ink-soft">{t(`who.${key}.hint`)}</span>
                </span>
                <Check className={cn("size-5 shrink-0", !chosen && "invisible")} />
              </Choice>
            );
          })}
        </ChoiceGroup>
      ) : (
        <SelectField<AudienceKey>
          label={title}
          hint={
            <SteadyText others={keys.map((key) => t(`who.${key}.hint`))}>
              {t(`who.${current}.hint`)}
            </SteadyText>
          }
          value={current}
          onChange={choose}
          disabled={disabled}
          options={keys.map((key) => ({
            value: key,
            label: t(`who.${key}.label`),
            hint: t(`who.${key}.hint`),
          }))}
        />
      )}
      {note && <p className="px-1 text-sm text-ink-soft">{note}</p>}
      {picker}
      {locks && <LockedNote />}
    </div>
  );
}

/**
 * Which of one's own lists. Only a choice that is still empty gets the first one; a list that is gone
 * since it was chosen is never swapped for another behind the person's back: the field says so and
 * waits for a new choice.
 */
function CircleField({ value, onChange }: { value: string; onChange(circleId: string): void }) {
  const { t } = useTranslation("audience");
  const circles = useQuery(customCirclesQuery(() => api().service(social.CircleService)));
  const list = circles.data ?? [];
  const choice = circleChoice(
    value,
    circles.isSuccess ? list.map((circle) => circle.id) : undefined,
  );
  const autoPick = choice.autoPick;
  useEffect(() => {
    if (autoPick) onChange(autoPick);
  }, [autoPick, onChange]);
  if (circles.isLoadingError) return <NotRead query={circles} compact />;
  const none = circles.isSuccess && list.length === 0;
  return (
    <SelectField
      label={t("list.pick")}
      value={choice.selected}
      onChange={onChange}
      disabled={none}
      error={none ? t("list.none") : choice.missing ? t("list.missing") : undefined}
      options={list.map((circle) => ({
        value: circle.id,
        label: `${circle.emoji ? `${circle.emoji} ` : ""}${circle.name}`,
      }))}
    />
  );
}

/** Whether the caller's account is locked (鍵アカウント). */
export function useAccountLocked(): boolean {
  const settings = useQuery({
    queryKey: followKeys.settings,
    staleTime: 60_000,
    queryFn: () => followClient().getFollowSettings({}),
  });
  return settings.data?.settings?.locked ?? false;
}

function LockedNote() {
  const { t } = useTranslation("audience");
  const locked = useAccountLocked();
  if (!locked) return null;
  return (
    <p className="flex items-start gap-2 text-sm text-ink-soft" data-testid="locked-note">
      <Lock className="mt-0.5 size-4 shrink-0" />
      <span>{t("locked")}</span>
    </p>
  );
}
