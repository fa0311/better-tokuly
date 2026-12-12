import { useMutation, useQueryClient } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { circleKeys, isCloseFriends } from "@tokuly/core/friends";
import { Check, SmilePlus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Sheet } from "#/components/sheet";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { EmojiPicker } from "#/features/emoji/picker";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { CIRCLE_COLORS, circleBg } from "./circles";

const NAME_MAX = 30;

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
  const [name, setName] = useState(circle?.name ?? "");
  const [emoji, setEmoji] = useState(circle?.emoji ?? "");
  const [color, setColor] = useState<social.CircleColor>(circle?.color || social.CircleColor.BRAND);
  const [picking, setPicking] = useState(false);

  const save = useMutation({
    mutationFn: () =>
      asAccount(async (account) => {
        const client = account.api.service(social.CircleService);
        if (!circle) return (await client.createCircle({ name: name.trim(), emoji, color })).circle;
        return (
          await client.updateCircle(
            fixed
              ? { circleId: circle.id, color }
              : { circleId: circle.id, name: name.trim(), emoji, color },
          )
        ).circle;
      }),
    onSuccess: (saved) => {
      if (saved === undefined) return;
      toast.success(circle ? t("toast.saved") : t("toast.created"));
      onDone();
      onSaved?.(saved);
      return queryClient.invalidateQueries({ queryKey: circleKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "circles" })),
  });

  return (
    <View className="gap-5 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Text className="text-xl font-black text-ink">
          {circle ? t("editor.editTitle") : t("editor.createTitle")}
        </Text>
        <Text className="text-sm text-ink-soft">{t("editor.lead")}</Text>
      </View>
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
                onPress={() => setEmoji("")}
                hitSlop={8}
              >
                <X size={16} color={colors["ink-faint"]} />
              </Pressable>
            ) : null}
          </View>
          <View className="min-w-0 flex-1">
            <TextField
              testID="circle-editor-name"
              label={t("editor.name")}
              value={name}
              maxLength={NAME_MAX}
              placeholder={t("editor.namePlaceholder")}
              onChangeText={setName}
              hint={`${[...name].length}/${NAME_MAX}`}
              autoFocus={!circle}
            />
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
                onPress={() => setColor(entry.color)}
                className={`size-11 items-center justify-center rounded-full ${entry.bg}`}
                style={[sticker(colors, "sm"), chosen && { borderWidth: 3 }]}
              >
                {chosen && <Check size={20} color={INK_ON_BRIGHT} />}
              </Pressable>
            );
          })}
        </View>
      </Field>
      <Button
        testID="circle-editor-save"
        size="lg"
        block
        loading={save.isPending}
        disabled={!fixed && !name.trim()}
        onPress={() => save.mutate()}
      >
        {circle ? t("editor.save") : t("editor.create")}
      </Button>
      <EmojiPicker
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(picked) => {
          setEmoji(picked);
          setPicking(false);
        }}
      />
    </View>
  );
}
