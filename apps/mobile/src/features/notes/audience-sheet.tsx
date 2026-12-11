import { common } from "@tokuly/api";
import {
  type Audience,
  type AudienceOption,
  audienceOption,
  audienceOptionsFor,
} from "@tokuly/core/notes";
import { Check } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserRow } from "#/components/identity";
import { Sheet } from "#/components/sheet";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { useCustomCircles, useDirectCandidates } from "./data";

interface Choice {
  id: string;
  option: AudienceOption;
  label: string;
  hint: string;
  audience: Audience;
}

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
  const circles = useCustomCircles(true);
  const current = value ? audienceOption(value) : undefined;
  const direct = current?.key === "direct";
  const friends = useDirectCandidates(direct);
  const people = new Set(value?.directUserIds ?? []);

  const limited = useMe()?.publicPostingLimited ?? false;
  const choices: Choice[] = audienceOptionsFor(limited).flatMap((option): Choice[] => {
    if (option.key === "circle")
      return (circles.data ?? []).map((circle) => ({
        id: `circle:${circle.id}`,
        option,
        label: circle.emoji ? `${circle.emoji} ${circle.name}` : circle.name,
        hint: t("visibility.circle.hint"),
        audience: { visibility: common.Visibility.CIRCLE, circleId: circle.id },
      }));
    return [
      {
        id: option.key,
        option,
        label: t(`visibility.${option.key}.label`),
        hint: t(`visibility.${option.key}.hint`),
        audience:
          option.key === "direct"
            ? {
                visibility: common.Visibility.PRIVATE,
                directUserIds: value?.directUserIds ?? [],
                direct: true,
              }
            : { visibility: option.value },
      },
    ];
  });
  const selectedId = current?.key === "circle" ? `circle:${value?.circleId}` : current?.key;

  return (
    <Sheet visible onClose={onClose} testID="audience-sheet">
      <View className="flex-shrink gap-3 px-2 pt-1">
        <Text className="text-center text-base font-black text-ink">
          {title ?? t("visibility.title")}
        </Text>
        {(hint || minRank > 0) && (
          <Text className="text-center text-xs text-ink-soft">
            {hint ?? t("visibility.replyHint")}
          </Text>
        )}
        <ScrollView contentContainerClassName="gap-1.5" accessibilityRole="radiogroup">
          {choices.map((choice) => {
            const selected = choice.id === selectedId;
            const disabled = choice.option.rank < minRank;
            return (
              <View key={choice.id} className="gap-1.5">
                <Pressable
                  testID={`audience-${choice.id}`}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled }}
                  disabled={disabled}
                  onPress={() => onChange(choice.audience)}
                  className={`flex-row items-center gap-3 rounded-2xl border-2 px-3 py-2.5 ${selected ? "border-ink bg-brand-soft" : "border-line"}`}
                  style={{ opacity: disabled ? 0.4 : 1 }}
                >
                  <View className="flex-1">
                    <Text className="font-black text-ink">{choice.label}</Text>
                    <Text className="text-xs text-ink-soft">{choice.hint}</Text>
                  </View>
                  {selected && <Check color={colors.brand} size={20} strokeWidth={3} />}
                </Pressable>
                {selected && choice.id === "direct" && (
                  <View className="ml-4 gap-1" accessibilityLabel={t("visibility.direct.pick")}>
                    {(friends.data ?? []).length === 0 && (
                      <Text className="text-sm text-ink-soft">
                        {t("visibility.direct.noFriends")}
                      </Text>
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
                )}
              </View>
            );
          })}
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
