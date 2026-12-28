import type { common } from "@tokuly/api";
import {
  type AudienceKey,
  type AudienceOffer,
  audienceOf,
  offeredAudiences,
} from "@tokuly/core/audience";
import { circleChoice, isCloseFriends } from "@tokuly/core/friends";
import {
  AtSign,
  Check,
  CircleDot,
  EyeOff,
  Globe,
  Heart,
  Link,
  Lock,
  type LucideIcon,
  MailOpen,
  MessageCircleQuestion,
  MessagesSquare,
  Network,
  Star,
  UserRoundCheck,
  UsersRound,
} from "lucide-react-native";
import { type ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { UserFace } from "#/components/identity";
import { NotRead } from "#/components/page";
import { FieldMessage } from "#/components/text-field";
import { useCircles } from "#/features/friends/circles";
import { useAccountLocked } from "#/features/friends/data";
import { useTheme } from "#/lib/theme";

/** The icon of each choice, also where a thing says who it is for. */
export const AUDIENCE_ICONS: Record<AudienceKey, LucideIcon> = {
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
 * Who sees a thing: the one field that asks it (docs/develop/ui.md), as rows of a `Section`. The
 * place says what it offers (`offer`, each choice with the place's own value); the title, the order
 * and the words are the same everywhere. The web has the same component. A choice's test ID is
 * `<testID>-<choice>`, the pick of a list `<testID>-list`.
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
  testID,
}: {
  offer: AudienceOffer<T>;
  /** `undefined` while nothing is chosen (a note that follows the account's own setting). */
  value: T | undefined;
  onChange(value: T): void;
  /** What is asked about, on a page that asks it of several things. */
  what?: string;
  /** What else this place does with the choice (a room: that the invited come in too). */
  note?: string;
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
  testID: string;
}) {
  const { t } = useTranslation("audience");
  const { colors } = useTheme();
  const keys = offeredAudiences(offer);
  const current = value === undefined ? undefined : audienceOf(offer, value);
  const title = what ? t("titleOf", { what }) : t("title");
  const choose = (key: AudienceKey) => onChange(offer[key] as T);
  const picker =
    current === "circle" && circle ? (
      <CircleField testID={`${testID}-list`} value={circle.id} onChange={circle.onChange} />
    ) : current === "chosen" && people ? (
      <View className="px-4 py-3">{people}</View>
    ) : current === "group" ? (
      group
    ) : null;
  return (
    <>
      {open ? (
        <View
          testID={testID}
          className="gap-1.5 p-2"
          accessibilityRole="radiogroup"
          accessibilityLabel={title}
        >
          {keys.map((key) => {
            const selected = key === current;
            const disabled = tooWide?.(key) ?? false;
            const Icon = AUDIENCE_ICONS[key];
            return (
              <Pressable
                key={key}
                testID={`${testID}-${key}`}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected, disabled }}
                disabled={disabled}
                onPress={() => choose(key)}
                className={`flex-row items-center gap-3 rounded-2xl border-2 px-3 py-2.5 ${selected ? "border-ink bg-brand-soft" : "border-line"} ${disabled ? "opacity-40" : ""}`}
              >
                <Icon size={20} color={colors.ink} />
                <View className="flex-1">
                  <Text className="font-black text-ink">{t(`who.${key}.label`)}</Text>
                  <Text className="text-xs text-ink-soft">{t(`who.${key}.hint`)}</Text>
                </View>
                <View className={selected ? "" : "opacity-0"}>
                  <Check color={colors.brand} size={20} strokeWidth={3} />
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <SelectField<AudienceKey>
          testID={testID}
          label={title}
          hint={current && t(`who.${current}.hint`)}
          otherHints={keys.map((key) => t(`who.${key}.hint`))}
          value={current as AudienceKey}
          onChange={choose}
          options={keys.map((key) => ({
            value: key,
            label: t(`who.${key}.label`),
            hint: t(`who.${key}.hint`),
          }))}
        />
      )}
      {note && <Text className="px-4 py-2 text-xs text-ink-soft">{note}</Text>}
      {picker}
      {locks && <LockedNote />}
    </>
  );
}

/** The people chosen so far and the button that opens their picker: the `people` of a form. */
export function ChosenPeople({
  users,
  error,
  onPick,
  testID,
}: {
  users: readonly common.UserSummary[];
  /** What is wrong, or an empty string while nothing is: its line has its room from the start. */
  error?: string;
  onPick(): void;
  testID: string;
}) {
  const { t } = useTranslation("audience");
  return (
    <View className="gap-1.5">
      <View className="flex-row items-center gap-3">
        {users.length > 0 && (
          <>
            <View className="flex-row items-center">
              {users.slice(0, 4).map((user, index) => (
                <View key={user.id} style={{ marginLeft: index === 0 ? 0 : -8 }}>
                  <UserFace link={false} user={user} size="xs" />
                </View>
              ))}
            </View>
            <Text className="shrink text-sm font-bold text-ink">
              {t("people.count", { count: users.length })}
            </Text>
          </>
        )}
        <Button testID={testID} variant="secondary" size="sm" onPress={onPick}>
          {t("people.pick")}
        </Button>
      </View>
      {error !== undefined && <FieldMessage error={error} />}
    </View>
  );
}

/**
 * Which of one's own lists. Only a choice that is still empty gets the first one; a list that is
 * gone since it was chosen is never swapped for another behind the person's back: the field says so
 * and waits for a new choice.
 */
function CircleField({
  value,
  onChange,
  testID,
}: {
  value: string;
  onChange(id: string): void;
  testID: string;
}) {
  const { t } = useTranslation("audience");
  const circles = useCircles();
  const lists = (circles.data ?? []).filter((circle) => !isCloseFriends(circle));
  const { autoPick, selected, missing } = circleChoice(
    value,
    circles.isSuccess ? lists.map((circle) => circle.id) : undefined,
  );
  useEffect(() => {
    if (autoPick) onChange(autoPick);
  }, [autoPick, onChange]);
  if (circles.isLoadingError)
    return <NotRead compact testID={`${testID}-failed`} query={circles} />;
  if (circles.isSuccess && lists.length === 0)
    return (
      <Text testID={`${testID}-none`} className="px-4 py-3 text-sm text-ink-soft">
        {t("list.none")}
      </Text>
    );
  return (
    <SelectField
      testID={testID}
      label={t("list.pick")}
      error={missing ? t("list.missing") : undefined}
      value={selected}
      onChange={onChange}
      options={lists.map((circle) => ({
        value: circle.id,
        label: `${circle.emoji} ${circle.name}`.trim(),
      }))}
    />
  );
}

function LockedNote() {
  const { t } = useTranslation("audience");
  const { colors } = useTheme();
  const locked = useAccountLocked();
  if (!locked) return null;
  return (
    <View testID="locked-note" className="flex-row items-start gap-2 px-4 py-3">
      <Lock size={14} color={colors["ink-faint"]} style={{ marginTop: 2 }} />
      <Text className="flex-1 text-xs leading-4 text-ink-faint">{t("locked")}</Text>
    </View>
  );
}
