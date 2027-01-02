import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import {
  isAnonymous,
  manages,
  putAnswer,
  type Shown,
  SILENCE_TIMES,
  SLOW_MODE_TIMES,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import {
  PERSONA_FIELD_OF_REASON,
  PERSONA_NAME_MAX,
  personaNameRule,
} from "@tokuly/core/chat/rules";
import { PERSONA_COLORS, personaColor } from "@tokuly/core/identity";
import { MessageCircleOff, Pencil } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import * as v from "valibot";
import { ActionSheet } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { ColorSwatches } from "#/components/color-swatches";
import { savedWhole, showRefusal, useAppForm } from "#/components/form";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { UserFace, useNameOf } from "#/components/identity";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { EmojiPicker } from "#/features/emoji/picker";
import { asAccount } from "#/features/session/as-account";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useConversationActions } from "./actions";
import { conversationClient } from "./data";
import { slowModeText } from "./text";

/** How an anonymous group is run: who posts, how often, and whether its members see who is in it. */
export function AnonymousGroupSettings({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const actions = useConversationActions();
  if (!isAnonymous(conversation) || !manages(conversation.viewer?.role)) return null;
  return (
    <Section title={t("group.settings")}>
      <SwitchRow
        testID="group-only-managers"
        label={t("anonymous.onlyManagersPost")}
        hint={t("anonymous.onlyManagersPostHint")}
        value={conversation.onlyManagersPost}
        onChange={(onlyManagersPost) =>
          void actions.updateGroup(conversation, { onlyManagersPost })
        }
      />
      <SwitchRow
        testID="group-hide-members"
        label={t("anonymous.hideMembers")}
        hint={t("anonymous.hideMembersHint")}
        value={conversation.membersHidden}
        onChange={(membersHidden) => void actions.updateGroup(conversation, { membersHidden })}
      />
      <SelectField
        testID="group-slow-mode"
        label={t("anonymous.slowMode")}
        hint={t("anonymous.slowModeHint")}
        value={String(conversation.slowModeSeconds)}
        onChange={(next) =>
          void actions.updateGroup(conversation, { slowModeSeconds: Number(next) })
        }
        options={SLOW_MODE_TIMES.map((time) => ({
          value: String(time),
          label: slowModeText(time),
        }))}
      />
    </Section>
  );
}

/** For how long a member is kept from posting. */
export function SilenceSheet({
  member,
  onPick,
  onClose,
}: {
  member: Shown | undefined;
  /** `null`: until it is lifted. */
  onPick(member: Shown, forMs: number | null): void;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  // The sheet keeps its content while it slides away.
  const [shown, setShown] = useState(member);
  if (member && member !== shown) setShown(member);
  if (!shown) return null;
  return (
    <ActionSheet
      visible={member !== undefined}
      title={t("anonymous.silenceTitle", { name: nameOf({ user: shown }) })}
      description={t("anonymous.silenceLead")}
      onClose={onClose}
      actions={SILENCE_TIMES.map(({ key, forMs }) => ({
        key: `silence-${key}`,
        label: t(`anonymous.silenceTimes.${key}`),
        icon: <MessageCircleOff size={20} color={colors.ink} />,
        onPress: () => onPick(shown, forMs),
      }))}
    />
  );
}

const indexOfColor = (color: string) => (PERSONA_COLORS as readonly string[]).indexOf(color);

/** Who the viewer is to the others in an anonymous group, and the way to change it. */
export function ShownAs({ conversation, me }: { conversation: chat.Conversation; me: Shown }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const [editing, setEditing] = useState(false);
  return (
    <>
      <Pressable
        testID="shown-as"
        accessibilityRole="button"
        accessibilityHint={t("anonymous.editPersona")}
        onPress={() => setEditing(true)}
        className="min-h-11 max-w-full flex-row items-center gap-2 rounded-full bg-surface-2 px-3.5"
      >
        <UserFace user={me} size="xs" link={false} />
        <Text numberOfLines={1} className="shrink text-sm font-bold text-ink">
          {t("anonymous.shownAs", { name: nameOf({ user: me }) })}
        </Text>
        <Pencil size={16} color={colors["ink-soft"]} />
      </Pressable>
      {editing && (
        <PersonaSheet conversation={conversation} me={me} onClose={() => setEditing(false)} />
      )}
    </>
  );
}

function PersonaSheet({
  conversation,
  me,
  onClose,
}: {
  conversation: chat.Conversation;
  me: Shown;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [picking, setPicking] = useState(false);
  const form = useAppForm({
    defaultValues: {
      name: nameOf({ user: me }),
      emoji: me.persona?.emoji ?? "",
      color: me.persona?.color ?? 0,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const saved = await asAccount(async () => {
          await putAnswer(queryClient, conversation.id, () =>
            conversationClient().updatePersona({
              conversationId: conversation.id,
              name: v.parse(personaNameRule, value.name),
              emoji: value.emoji,
              color: value.color,
            }),
          );
          return true;
        });
        if (!saved) return;
        say(CHAT_ANSWERS, "anonymous.personaSaved");
        if (savedWhole(formApi, value)) onClose();
      } catch (refusal) {
        showRefusal(formApi, refusal, PERSONA_FIELD_OF_REASON, "chat");
      }
    },
  });
  const { emoji, color } = useStore(form.store, (state) => state.values);
  const sending = useStore(form.store, (state) => state.isSubmitting);
  return (
    <Sheet visible onClose={onClose} dismissible={!sending} testID="persona-sheet">
      <FormScrollView
        contentContainerClassName="gap-4 px-2 pb-2"
        footer={
          <form.AppForm>
            <form.SubmitButton testID="persona-save" size="lg" block>
              {t("actions.save")}
            </form.SubmitButton>
          </form.AppForm>
        }
      >
        <View className="gap-1">
          <Heading>{t("anonymous.editPersona")}</Heading>
          <Text className="text-sm text-ink-soft">{t("anonymous.editPersonaLead")}</Text>
        </View>
        <Pressable
          testID="persona-emoji"
          accessibilityRole="button"
          accessibilityLabel={t("anonymous.personaEmoji")}
          onPress={() => setPicking(true)}
          className="self-center"
        >
          <UserFace user={{ ...me, persona: { emoji, color } }} size="xl" link={false} />
          <View className="absolute -right-1.5 -bottom-1.5 size-8 items-center justify-center rounded-full bg-ink">
            <Pencil size={16} color={colors.surface} />
          </View>
        </Pressable>
        <form.AppField name="name" validators={{ onChange: personaNameRule }}>
          {(field) => (
            <field.TextField
              testID="persona-name"
              namespace="chat"
              label={t("anonymous.personaName")}
              hint={t("anonymous.personaNameHint")}
              maxLength={PERSONA_NAME_MAX}
              autoComplete="off"
            />
          )}
        </form.AppField>
        <View className="gap-1.5">
          <Text className="px-1 text-sm font-bold text-ink">{t("anonymous.personaColor")}</Text>
          <ColorSwatches
            testID="persona-color"
            colors={PERSONA_COLORS}
            value={personaColor(color)}
            label={(value) =>
              t("anonymous.personaColorNumber", {
                number: indexOfColor(value) + 1,
              })
            }
            onChange={(value) => {
              const at = indexOfColor(value);
              // The one it has, pressed again, stays: a persona always has a colour.
              if (at >= 0) form.setFieldValue("color", at);
            }}
          />
        </View>
      </FormScrollView>
      <EmojiPicker
        visible={picking}
        once
        custom={false}
        title={t("anonymous.personaEmoji")}
        onPick={(picked) => form.setFieldValue("emoji", picked)}
        onClose={() => setPicking(false)}
      />
    </Sheet>
  );
}
