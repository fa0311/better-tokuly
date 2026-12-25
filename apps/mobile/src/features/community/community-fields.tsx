import { useStore } from "@tanstack/react-form";
import { community, media } from "@tokuly/api";
import {
  type ArtDraft as ArtChange,
  CATEGORIES,
  COMMUNITY_VISIBILITIES,
  emptyDraft,
  usesSchool,
  VISIBILITY_KEYS,
} from "@tokuly/core/community";
import {
  COMMUNITY_NAME_MAX,
  communityDescriptionRule,
  communityNameRule,
  communityTagsRule,
  joinQuestionRule,
  QUESTION_MAX,
  QUESTIONS_MAX,
  RULE_TITLE_MAX,
  RULES_MAX,
  ruleBodyRule,
  ruleTitleRule,
} from "@tokuly/core/community/rules";
import { type HandleCheck, SCHOOL_NAME_MAX, schoolNameRule } from "@tokuly/core/profile/rules";
import { Plus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { withForm } from "#/components/form";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { Section } from "#/components/page";
import { Field } from "#/components/text-field";
import { type ArtDraft, ArtField } from "#/features/media/art-field";
import { HandleField, useHandleValidators } from "#/features/session/handle-field";
import { AVATAR_FRAME, BANNER_FRAME } from "#/features/settings/profile-image";
import { pictureUrl } from "#/lib/picture";
import { sticker, useTheme } from "#/lib/theme";
import { communityClient, NS } from "./data";

/** Whether a community may take the handle: the reason it may not. */
const communityHandle: HandleCheck = async (handle, signal) => {
  const result = await communityClient().checkHandle({ handle }, { signal });
  return result.available ? undefined : result.reason || "HANDLE_INVALID";
};

/** A picture as the request takes it: as it is (`undefined`), another one, or none (`null`). */
const changeOf = ({ assetId, uri }: ArtDraft): ArtChange =>
  assetId === undefined ? undefined : assetId === "" ? null : { assetId, preview: uri ?? "" };

const artOf = (current: community.Community | undefined): Record<"icon" | "banner", ArtDraft> => ({
  icon: { uri: pictureUrl(current?.icon, 112) },
  banner: { uri: pictureUrl(current?.banner, 400) },
});

/**
 * The pictures of a community as its form shows them, also while one is on its way up; the form
 * keeps what the request takes of them. `current` is the community being changed.
 */
export function useCommunityArt(current?: community.Community) {
  const [art, setArt] = useState(() => artOf(current));
  return {
    art,
    uploading: Boolean(art.icon.uploading || art.banner.uploading),
    set: (slot: "icon" | "banner", next: ArtDraft) => setArt((now) => ({ ...now, [slot]: next })),
    /** Shows the pictures of the community as it was saved. */
    refill: (saved: community.Community) => setArt(artOf(saved)),
  };
}

/** The fields of a community: creating one and its settings share them, as on the web. */
export const CommunityFields = withForm({
  defaultValues: emptyDraft(),
  props: {} as {
    /** The community being changed; none while creating. */
    current?: community.Community;
    pictures: ReturnType<typeof useCommunityArt>;
  },
  render: function CommunityFieldsRender({ form, current, pictures }) {
    const { t } = useTranslation(NS);
    const { colors } = useTheme();
    const handle = useHandleValidators(current?.handle, communityHandle);
    const [category, visibility] = useStore(form.store, ({ values }) => [
      values.category,
      values.visibility,
    ]);
    const art = (slot: "icon" | "banner") => ({
      slot,
      testID: `community-${slot}`,
      words: {
        label: t(`form.${slot}`),
        choose: t("art.choose"),
        change: t("art.change"),
        remove: t("art.remove"),
      },
      namespace: NS,
      draft: pictures.art[slot],
      onChange: (next: ArtDraft) => {
        pictures.set(slot, next);
        form.setFieldValue(slot, changeOf(next));
      },
    });
    return (
      <>
        <form.AppField name="name" validators={{ onChange: communityNameRule }}>
          {(field) => (
            <field.TextField
              live
              namespace={NS}
              testID="community-name"
              label={t("form.name")}
              placeholder={t("form.namePlaceholder")}
              maxLength={COMMUNITY_NAME_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="handle" validators={handle.validators}>
          {() => (
            <HandleField
              namespace={NS}
              testID="community-handle"
              label={t("form.handle")}
              hint={t("form.handleHint")}
              availableHint={t("form.handleFree")}
              available={handle.available}
              autoComplete="off"
            />
          )}
        </form.AppField>
        <form.AppField name="description" validators={{ onChange: communityDescriptionRule }}>
          {(field) => (
            <field.TextField
              live
              namespace={NS}
              testID="community-description"
              label={t("form.description")}
              placeholder={t("form.descriptionPlaceholder")}
              multiline
            />
          )}
        </form.AppField>
        <Field label={t("form.category")}>
          <View className="flex-row flex-wrap gap-2">
            {CATEGORIES.map((option) => {
              const on = option.value === category;
              return (
                <Pressable
                  key={option.key}
                  testID={`community-category-${option.key}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => form.setFieldValue("category", option.value)}
                  className={`h-10 justify-center rounded-full px-3.5 ${on ? "bg-ink" : "bg-surface"}`}
                  style={on ? sticker(colors, "sm") : undefined}
                >
                  <Text className={`font-bold ${on ? "text-surface" : "text-ink"}`}>
                    {`${option.emoji} ${t(`category.${option.key}`)}`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Field>
        {usesSchool(category) && (
          <form.AppField name="schoolName" validators={{ onChange: schoolNameRule }}>
            {(field) => (
              <field.TextField
                live
                namespace={NS}
                testID="community-school"
                label={t("form.school")}
                hint={t("form.schoolHint")}
                maxLength={SCHOOL_NAME_MAX}
              />
            )}
          </form.AppField>
        )}
        <Section>
          <SelectField
            testID="community-visibility"
            label={t("form.visibility")}
            value={String(visibility)}
            options={COMMUNITY_VISIBILITIES.map((value) => ({
              value: String(value),
              label: t(`visibility.${VISIBILITY_KEYS[value]}`),
              hint: t(`visibility.${VISIBILITY_KEYS[value]}Hint`),
            }))}
            onChange={(value) =>
              form.setFieldValue("visibility", Number(value) as community.CommunityVisibility)
            }
          />
        </Section>
        <form.AppField name="tags" validators={{ onChange: communityTagsRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="community-tags"
              label={t("form.tags")}
              hint={t("form.tagsHint")}
              placeholder={t("examples.mobileTags")}
              autoCapitalize="none"
            />
          )}
        </form.AppField>
        <ArtField
          {...art("icon")}
          purpose={media.AssetPurpose.COMMUNITY_ICON}
          frame={AVATAR_FRAME}
        />
        <ArtField
          {...art("banner")}
          purpose={media.AssetPurpose.COMMUNITY_BANNER}
          frame={BANNER_FRAME}
        />
        <Section title={t("form.rules")} lead={t("form.rulesHint")}>
          <form.AppField name="rules" mode="array">
            {(rules) => (
              <View className="gap-4 p-4">
                {rules.state.value.map((_, index) => (
                  <View key={index} className="flex-row items-start gap-2">
                    <View className="min-w-0 flex-1 gap-3">
                      <form.AppField
                        name={`rules[${index}].title`}
                        validators={{ onChange: ruleTitleRule }}
                      >
                        {(field) => (
                          <field.TextField
                            namespace={NS}
                            testID={`community-rule-${index}`}
                            label={t("form.ruleTitle", { index: index + 1 })}
                            maxLength={RULE_TITLE_MAX}
                          />
                        )}
                      </form.AppField>
                      <form.AppField
                        name={`rules[${index}].body`}
                        validators={{ onChange: ruleBodyRule }}
                      >
                        {(field) => (
                          <field.TextField
                            live
                            namespace={NS}
                            testID={`community-rule-body-${index}`}
                            label={t("form.ruleBody", { index: index + 1 })}
                            placeholder={t("form.ruleBodyPlaceholder")}
                            multiline
                          />
                        )}
                      </form.AppField>
                    </View>
                    <IconButton
                      testID={`community-rule-remove-${index}`}
                      label={t("form.removeRule", { index: index + 1 })}
                      icon={<Trash2 size={18} color={colors["ink-soft"]} />}
                      onPress={() => rules.removeValue(index)}
                    />
                  </View>
                ))}
                {rules.state.value.length < RULES_MAX && (
                  <Button
                    testID="community-rule-add"
                    variant="secondary"
                    icon={<Plus size={16} color={colors.ink} />}
                    onPress={() => rules.pushValue({ title: "", body: "" })}
                  >
                    {t("form.addRule")}
                  </Button>
                )}
              </View>
            )}
          </form.AppField>
        </Section>
        {visibility === community.CommunityVisibility.RESTRICTED && (
          <Section title={t("form.questions")} lead={t("form.questionsHint")}>
            <form.AppField name="questions" mode="array">
              {(questions) => (
                <View className="gap-4 p-4">
                  {questions.state.value.map((_, index) => (
                    <View key={index} className="flex-row items-start gap-2">
                      <View className="min-w-0 flex-1">
                        <form.AppField
                          name={`questions[${index}]`}
                          validators={{ onChange: joinQuestionRule }}
                        >
                          {(field) => (
                            <field.TextField
                              namespace={NS}
                              testID={`community-question-${index}`}
                              label={t("form.question", { index: index + 1 })}
                              placeholder={t("form.questionPlaceholder")}
                              maxLength={QUESTION_MAX}
                            />
                          )}
                        </form.AppField>
                      </View>
                      <IconButton
                        testID={`community-question-remove-${index}`}
                        label={t("form.removeQuestion", { index: index + 1 })}
                        icon={<Trash2 size={18} color={colors["ink-soft"]} />}
                        onPress={() => questions.removeValue(index)}
                      />
                    </View>
                  ))}
                  {questions.state.value.length < QUESTIONS_MAX && (
                    <Button
                      testID="community-question-add"
                      variant="secondary"
                      icon={<Plus size={16} color={colors.ink} />}
                      onPress={() => questions.pushValue("")}
                    >
                      {t("form.addQuestion")}
                    </Button>
                  )}
                </View>
              )}
            </form.AppField>
          </Section>
        )}
        <Section title={t("form.permissions")}>
          <form.AppField name="membersCanInvite">
            {(field) => (
              <field.Control>
                {(value: boolean, change) => (
                  <SwitchRow
                    testID="community-members-invite"
                    label={t("form.membersCanInvite")}
                    hint={t("form.membersCanInviteHint")}
                    value={value}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
          <form.AppField name="membersCanCreateEvents">
            {(field) => (
              <field.Control>
                {(value: boolean, change) => (
                  <SwitchRow
                    testID="community-members-events"
                    label={t("form.membersCanCreateEvents")}
                    hint={t("form.membersCanCreateEventsHint")}
                    value={value}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
        </Section>
      </>
    );
  },
});
