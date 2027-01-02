import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { graphemes } from "@tokuly/core/format";
import { CIRCLE_COLORS, circleBg, circleKeys, isCloseFriends } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import {
  CIRCLE_FIELD_OF_REASON,
  CIRCLE_NAME_MAX,
  circleNameRule,
} from "@tokuly/core/friends/rules";
import { Check, SmilePlus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SentFields, savedWhole, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { Field } from "#/components/text-field";
import { EmojiPicker } from "#/features/emoji/picker";
import { asAccount } from "#/features/session/as-account";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";

/**
 * Making a circle, or changing one, as the web's `CircleEditor`: a name, one emoji and a colour.
 * Close friends keeps its name and star and only takes a colour.
 */
export function CircleEditor({
  visible,
  onClose,
  circle,
  onSaved,
}: {
  visible: boolean;
  onClose(): void;
  /** The circle to change; a new one when absent. */
  circle?: social.Circle;
  onSaved?(circle: social.Circle): void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="circle-editor">
      {/* Mounted on every opening, so it starts from the circle as it is now. */}
      {visible && <EditorForm circle={circle} onDone={onClose} onSaved={onSaved} />}
    </Sheet>
  );
}

function EditorForm({
  circle,
  onDone,
  onSaved,
}: {
  circle?: social.Circle;
  onDone(): void;
  onSaved?(circle: social.Circle): void;
}) {
  const { t } = useTranslation("circles");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const fixed = circle ? isCloseFriends(circle) : false;
  const [picking, setPicking] = useState(false);
  const form = useAppForm({
    defaultValues: {
      name: circle?.name ?? "",
      emoji: circle?.emoji ?? "",
      color: (circle?.color || social.CircleColor.BRAND) as social.CircleColor,
    },
    onSubmit: async ({ value, formApi }) => {
      const { emoji, color } = value;
      const name = value.name.trim();
      try {
        const answer = await asAccount(async (account) => {
          const client = account.api.service(social.CircleService);
          if (!circle) return client.createCircle({ name, emoji, color });
          return client.updateCircle(
            fixed ? { circleId: circle.id, color } : { circleId: circle.id, name, emoji, color },
          );
        });
        if (!answer) return;
        say(FRIENDS_ANSWERS, circle ? "circles:toast.saved" : "circles:toast.created");
        if (!circle || savedWhole(formApi, value)) onDone();
        if (answer.circle) onSaved?.(answer.circle);
        void queryClient.invalidateQueries({ queryKey: circleKeys.all });
      } catch (error) {
        showRefusal(formApi, error, CIRCLE_FIELD_OF_REASON, "circles");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const { name, emoji, color } = useStore(form.store, (state) => state.values);

  return (
    <FormScrollView
      contentContainerClassName="gap-5 px-3 pt-1 pb-2"
      footer={
        <form.AppForm>
          <form.UnsentFields />
          <form.SubmitButton testID="circle-editor-save" size="lg" block>
            {circle ? t("editor.save") : t("editor.create")}
          </form.SubmitButton>
        </form.AppForm>
      }
    >
      <View className="gap-1">
        <Text className="text-xl font-black text-ink">
          {circle ? t("editor.editTitle") : t("editor.createTitle")}
        </Text>
        <Text className="text-sm text-ink-soft">{t("editor.lead")}</Text>
      </View>
      <SentFields sending={submitting} className="gap-5">
        {!fixed && (
          <View className="flex-row items-end gap-3">
            <View className="items-center gap-1">
              <Pressable
                testID="circle-editor-emoji"
                accessibilityRole="button"
                accessibilityLabel={t("editor.emoji")}
                onPress={() => setPicking(true)}
                className={`size-12 items-center justify-center rounded-2xl ${circleBg(color)}`}
                style={sticker(colors, "sm")}
              >
                {emoji ? (
                  <Text className="text-2xl">{emoji}</Text>
                ) : (
                  <SmilePlus size={24} color={INK_ON_BRIGHT} />
                )}
              </Pressable>
              {emoji ? (
                <Pressable
                  testID="circle-editor-clear-emoji"
                  accessibilityRole="button"
                  accessibilityLabel={t("editor.clearEmoji")}
                  onPress={() => form.setFieldValue("emoji", "")}
                  hitSlop={8}
                >
                  <X size={16} color={colors["ink-faint"]} />
                </Pressable>
              ) : null}
            </View>
            <View className="min-w-0 flex-1">
              <form.AppField name="name" validators={{ onChange: circleNameRule }}>
                {(field) => (
                  <field.TextField
                    namespace="circles"
                    testID="circle-editor-name"
                    label={t("editor.name")}
                    maxLength={CIRCLE_NAME_MAX}
                    placeholder={t("editor.namePlaceholder")}
                    hint={`${graphemes(name).length}/${CIRCLE_NAME_MAX}`}
                    autoFocus={!circle}
                  />
                )}
              </form.AppField>
            </View>
          </View>
        )}
        <Field label={t("editor.color")}>
          <View className="flex-row flex-wrap gap-2">
            {CIRCLE_COLORS.map((entry) => {
              const chosen = color === entry.color;
              return (
                <Pressable
                  key={entry.key}
                  testID={`circle-color-${entry.key}`}
                  accessibilityRole="radio"
                  accessibilityLabel={t(`colors.${entry.key}`)}
                  accessibilityState={{ selected: chosen }}
                  onPress={() => form.setFieldValue("color", entry.color)}
                  className={`size-11 items-center justify-center rounded-full ${circleBg(entry.color)}`}
                  style={[sticker(colors, "sm"), chosen && { borderWidth: 3 }]}
                >
                  {chosen && <Check size={20} color={INK_ON_BRIGHT} />}
                </Pressable>
              );
            })}
          </View>
        </Field>
      </SentFields>
      {/* A circle's is a plain emoji, as on the web: a custom one is a picture of the catalogue, not a sign. */}
      <EmojiPicker
        custom={false}
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(picked) => {
          form.setFieldValue("emoji", picked);
          setPicking(false);
        }}
      />
    </FormScrollView>
  );
}
