import { common } from "@tokuly/api";
import { type AudienceOffer, NOTE_FOR } from "@tokuly/core/audience";
import {
  AUDIENCE_OPTIONS,
  type Audience,
  type AudienceKey,
  audienceOption,
  chosenAudience,
} from "@tokuly/core/notes";
import { Check } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { AudienceField } from "#/components/audience-field";
import { Button } from "#/components/button";
import { UserRow } from "#/components/identity";
import { Sheet } from "#/components/sheet";
import { useTheme } from "#/lib/theme";
import { useCustomCircles, useDirectCandidates } from "./data";

/**
 * Who a note is for, as a list of choices each saying who that is: the
 * fixed audiences, each of the viewer's custom circles, named friends
 * (picked below it) and only me. A reply cannot be wider than the note it
 * answers: wider choices are off (`minRank`). Choosing applies at once and
 * the button closes; a sheet that asks before applying (changing a posted
 * note's audience) gives its own `title`, `hint` and `footer`.
 */
export function AudienceSheet({
  value,
  minRank = 0,
  title,
  hint,
  footer,
  onChange,
  onClose,
}: {
  value: Audience | undefined;
  minRank?: number;
  title?: string;
  hint?: string;
  /** What stands under the choices instead of the button that closes. */
  footer?: ReactNode;
  onChange(audience: Audience): void;
  onClose(): void;
}) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const lists = useCustomCircles(true);
  const current = value && audienceOption(value).key;
  const friends = useDirectCandidates(current === "chosen");
  const people = new Set(value?.directUserIds ?? []);
  // A list is offered to who has one.
  const { circle, ...others } = NOTE_FOR;
  const offer: AudienceOffer<AudienceKey> =
    lists.data?.length || current === "circle" ? { ...others, circle } : others;

  return (
    <Sheet visible onClose={onClose} testID="audience-sheet">
      <View className="flex-shrink gap-3 px-2 pt-1">
        <Text className="text-center text-base font-black text-ink">
          {title ?? t("audience:title")}
        </Text>
        {(hint || minRank > 0) && (
          <Text className="text-center text-xs text-ink-soft">
            {hint ?? t("visibility.replyHint")}
          </Text>
        )}
        <ScrollView>
          <AudienceField<AudienceKey>
            testID="audience"
            open
            locks
            offer={offer}
            value={current}
            onChange={(key) =>
              onChange(chosenAudience(key, value ?? { visibility: common.Visibility.UNSPECIFIED }))
            }
            tooWide={(key) =>
              (AUDIENCE_OPTIONS.find((option) => option.key === key)?.rank ?? 0) < minRank
            }
            circle={{
              id: value?.circleId ?? "",
              onChange: (circleId) => onChange({ visibility: common.Visibility.CIRCLE, circleId }),
            }}
            people={
              <View className="gap-1">
                {(friends.data ?? []).length === 0 && (
                  <Text className="text-sm text-ink-soft">{t("visibility.noFriends")}</Text>
                )}
                {(friends.data ?? []).map((friend) => {
                  const on = people.has(friend.id);
                  return (
                    <UserRow
                      key={friend.id}
                      testID={`audience-person-${friend.handle}`}
                      user={friend}
                      size="sm"
                      choice="checkbox"
                      selected={on}
                      onPress={() => {
                        const next = new Set(people);
                        if (on) next.delete(friend.id);
                        else next.add(friend.id);
                        onChange({
                          visibility: common.Visibility.PRIVATE,
                          directUserIds: [...next],
                          direct: true,
                        });
                      }}
                    >
                      {on && <Check color={colors.brand} size={20} strokeWidth={3} />}
                    </UserRow>
                  );
                })}
              </View>
            }
          />
        </ScrollView>
        {footer ?? (
          <Button testID="audience-done" block onPress={onClose}>
            {t("visibility.done")}
          </Button>
        )}
      </View>
    </Sheet>
  );
}
