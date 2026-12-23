import { type community, errorReason, media } from "@tokuly/api";
import {
  type ArtDraft as ArtChange,
  CATEGORIES,
  type CommunityDraft,
  communityVisibilityLimited,
  draftOf,
  draftProblems,
  draftRowProblems,
  draftSavable,
  emptyDraft,
  FIELD_OF_REASON,
  keepTyped,
  offeredCommunityVisibilities,
  usesSchool,
  VISIBILITY_KEYS,
} from "@tokuly/core/community";
import {
  COMMUNITY_NAME_MAX,
  QUESTION_MAX,
  QUESTIONS_MAX,
  RULE_TITLE_MAX,
  RULES_MAX,
} from "@tokuly/core/community/rules";
import { handleInput, handleRule, SCHOOL_NAME_MAX } from "@tokuly/core/profile/rules";
import { Plus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import * as v from "valibot";
import { Button } from "#/components/button";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { Section } from "#/components/page";
import { Field, TextField } from "#/components/text-field";
import { type ArtDraft, ArtField } from "#/features/media/art-field";
import { useHandleCheck } from "#/features/session/handle-check";
import { useMe } from "#/features/session/store";
import { AVATAR_FRAME, BANNER_FRAME } from "#/features/settings/profile-image";
import { reasonText } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { sticker, useTheme } from "#/lib/theme";
import { communityClient, NS } from "./data";

type FieldName = "name" | "handle" | "description" | "tags" | "schoolName";

const askCommunity = (handle: string) => communityClient().checkHandle({ handle });

/** A picture as the request takes it: as it is (`undefined`), another one, or none (`null`). */
const changeOf = ({ assetId, uri }: ArtDraft): ArtChange =>
  assetId === undefined ? undefined : assetId === "" ? null : { assetId, preview: uri ?? "" };

const artOf = (current: community.Community | undefined): Record<"icon" | "banner", ArtDraft> => ({
  icon: { uri: pictureUrl(current?.icon, 112) },
  banner: { uri: pictureUrl(current?.banner, 400) },
});

/**
 * What the creation form and the settings page hold: the draft of `@tokuly/core/community`, its
 * pictures, and what is wrong with it. `current` is the community being changed.
 */
export function useCommunityForm(current?: community.Community) {
  const limited = communityVisibilityLimited(useMe(), current);
  // What the form was filled with: only what differs from it is a change.
  const [before, setBefore] = useState(() => (current ? draftOf(current) : emptyDraft(limited)));
  const [typed, setTyped] = useState<CommunityDraft>(before);
  const [art, setArt] = useState(() => artOf(current));
  const [refused, setRefused] = useState<Partial<Record<FieldName, string>>>({});
  // Whether a save was asked for with a rule or a question left wrong: from then on they say so.
  const [tried, setTried] = useState(false);
  const free = useHandleCheck(typed.handle, before.handle, askCommunity);

  const draft: CommunityDraft = {
    ...typed,
    icon: changeOf(art.icon),
    banner: changeOf(art.banner),
  };
  const uploading = Boolean(art.icon.uploading || art.banner.uploading);
  const problems: Partial<Record<FieldName, string>> = {
    ...refused,
    ...draftProblems(draft),
    ...(!v.is(handleRule, draft.handle)
      ? { handle: "HANDLE_INVALID" }
      : free.status === "unavailable"
        ? { handle: free.reason || "HANDLE_INVALID" }
        : {}),
  };
  const offered = offeredCommunityVisibilities(limited);
  return {
    before,
    limited,
    draft,
    art,
    tried,
    uploading,
    free: free.status === "available",
    /** What it is now stays among the choices, also when it could not be chosen today. */
    visibilities:
      current && !offered.includes(current.visibility) ? [current.visibility, ...offered] : offered,
    /** What is wrong with a field, once it was touched. */
    problem(field: FieldName) {
      const reason = problems[field];
      return reason && draft[field] !== before[field]
        ? reasonText(reason, { namespace: NS })
        : undefined;
    },
    update(patch: Partial<CommunityDraft>) {
      setTyped((now) => ({ ...now, ...patch }));
      setRefused({});
    },
    setArt(slot: "icon" | "banner", next: ArtDraft) {
      setArt((now) => ({ ...now, [slot]: next }));
    },
    ready: Object.keys(problems).length === 0 && free.status !== "checking" && !uploading,
    /** Whether the rules and questions can go too; if not, they say what is wrong from now on. */
    complete() {
      const ok = draftSavable(draft);
      setTried(!ok);
      return ok;
    },
    /** Puts a refusal under its field; false when it belongs to none. */
    refuse(error: unknown): boolean {
      const reason = errorReason(error) ?? "";
      const field = FIELD_OF_REASON[reason as keyof typeof FIELD_OF_REASON];
      if (field) setRefused({ [field]: reason });
      return Boolean(field);
    },
    /** Fills the form again from the community as it was saved; what was typed since `sent` stays. */
    fill(saved: community.Community, sent: CommunityDraft) {
      setBefore(draftOf(saved));
      setTyped((now) => keepTyped(sent, now, draftOf(saved)));
      setArt(artOf(saved));
      setTried(false);
    },
  };
}

/** The fields of a community: creating one and its settings share them, as on the web. */
export function CommunityFields({ form }: { form: ReturnType<typeof useCommunityForm> }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const { draft, update, problem } = form;
  const wrong = form.tried ? draftRowProblems(draft) : undefined;
  const artWords = (slot: "icon" | "banner") => ({
    label: t(`form.${slot}`),
    choose: t("art.choose"),
    change: t("art.change"),
    remove: t("art.remove"),
  });
  const asksQuestions = VISIBILITY_KEYS[draft.visibility] === "restricted";
  return (
    <>
      <TextField
        testID="community-name"
        label={t("form.name")}
        placeholder={t("form.namePlaceholder")}
        value={draft.name}
        maxLength={COMMUNITY_NAME_MAX}
        error={problem("name")}
        onChangeText={(name) => update({ name })}
      />
      <TextField
        testID="community-handle"
        label={t("form.handle")}
        hint={t(form.free ? "form.handleFree" : "form.handleHint")}
        value={draft.handle}
        maxLength={24}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        error={problem("handle")}
        onChangeText={(handle) => update({ handle: handleInput(handle) })}
      />
      <TextField
        testID="community-description"
        label={t("form.description")}
        placeholder={t("form.descriptionPlaceholder")}
        value={draft.description}
        multiline
        error={problem("description")}
        onChangeText={(description) => update({ description })}
      />
      <Field label={t("form.category")}>
        <View className="flex-row flex-wrap gap-2">
          {CATEGORIES.map((option) => {
            const on = option.value === draft.category;
            return (
              <Pressable
                key={option.key}
                testID={`community-category-${option.key}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => update({ category: option.value })}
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
      {usesSchool(draft.category) && (
        <TextField
          testID="community-school"
          label={t("form.school")}
          hint={t("form.schoolHint")}
          value={draft.schoolName}
          maxLength={SCHOOL_NAME_MAX}
          error={problem("schoolName")}
          onChangeText={(schoolName) => update({ schoolName })}
        />
      )}
      <Section>
        <SelectField
          testID="community-visibility"
          label={t("form.visibility")}
          hint={form.limited ? t("form.visibilityLimited") : undefined}
          value={String(draft.visibility)}
          options={form.visibilities.map((value) => ({
            value: String(value),
            label: t(`visibility.${VISIBILITY_KEYS[value]}`),
            hint: t(`visibility.${VISIBILITY_KEYS[value]}Hint`),
          }))}
          onChange={(value) =>
            update({ visibility: Number(value) as community.CommunityVisibility })
          }
        />
      </Section>
      <TextField
        testID="community-tags"
        label={t("form.tags")}
        hint={t("form.tagsHint")}
        placeholder={t("examples.mobileTags")}
        value={draft.tags}
        autoCapitalize="none"
        error={problem("tags")}
        onChangeText={(tags) => update({ tags })}
      />
      <ArtField
        slot="icon"
        testID="community-icon"
        purpose={media.AssetPurpose.COMMUNITY_ICON}
        frame={AVATAR_FRAME}
        words={artWords("icon")}
        namespace={NS}
        draft={form.art.icon}
        onChange={(icon) => form.setArt("icon", icon)}
      />
      <ArtField
        slot="banner"
        testID="community-banner"
        purpose={media.AssetPurpose.COMMUNITY_BANNER}
        frame={BANNER_FRAME}
        words={artWords("banner")}
        namespace={NS}
        draft={form.art.banner}
        onChange={(banner) => form.setArt("banner", banner)}
      />
      <Section title={t("form.rules")} lead={t("form.rulesHint")}>
        <View className="gap-4 p-4">
          {draft.rules.map((rule, index) => {
            const change = (patch: Partial<typeof rule>) =>
              update({
                rules: draft.rules.map((each, at) => (at === index ? { ...each, ...patch } : each)),
              });
            return (
              <View key={index} className="flex-row items-start gap-2">
                <View className="min-w-0 flex-1 gap-2">
                  <TextField
                    testID={`community-rule-${index}`}
                    label={t("form.ruleTitle", { index: index + 1 })}
                    value={rule.title}
                    maxLength={RULE_TITLE_MAX}
                    error={
                      wrong?.rules.has(index)
                        ? reasonText("RULE_INVALID", { namespace: NS })
                        : undefined
                    }
                    onChangeText={(title) => change({ title })}
                  />
                  <TextField
                    testID={`community-rule-body-${index}`}
                    label={t("form.ruleBody", { index: index + 1 })}
                    placeholder={t("form.ruleBodyPlaceholder")}
                    value={rule.body}
                    multiline
                    onChangeText={(body) => change({ body })}
                  />
                </View>
                <IconButton
                  testID={`community-rule-remove-${index}`}
                  label={t("form.removeRule", { index: index + 1 })}
                  icon={<Trash2 size={18} color={colors["ink-soft"]} />}
                  onPress={() => update({ rules: draft.rules.filter((_, at) => at !== index) })}
                />
              </View>
            );
          })}
          {draft.rules.length < RULES_MAX && (
            <Button
              testID="community-rule-add"
              variant="secondary"
              icon={<Plus size={16} color={colors.ink} />}
              onPress={() => update({ rules: [...draft.rules, { title: "", body: "" }] })}
            >
              {t("form.addRule")}
            </Button>
          )}
        </View>
      </Section>
      {asksQuestions && (
        <Section title={t("form.questions")} lead={t("form.questionsHint")}>
          <View className="gap-4 p-4">
            {draft.questions.map((question, index) => (
              <View key={index} className="flex-row items-start gap-2">
                <View className="min-w-0 flex-1">
                  <TextField
                    testID={`community-question-${index}`}
                    label={t("form.question", { index: index + 1 })}
                    placeholder={t("form.questionPlaceholder")}
                    value={question}
                    maxLength={QUESTION_MAX}
                    error={
                      wrong?.questions.has(index)
                        ? reasonText("QUESTION_INVALID", { namespace: NS })
                        : undefined
                    }
                    onChangeText={(text) =>
                      update({
                        questions: draft.questions.map((each, at) => (at === index ? text : each)),
                      })
                    }
                  />
                </View>
                <IconButton
                  testID={`community-question-remove-${index}`}
                  label={t("form.removeQuestion", { index: index + 1 })}
                  icon={<Trash2 size={18} color={colors["ink-soft"]} />}
                  onPress={() =>
                    update({ questions: draft.questions.filter((_, at) => at !== index) })
                  }
                />
              </View>
            ))}
            {draft.questions.length < QUESTIONS_MAX && (
              <Button
                testID="community-question-add"
                variant="secondary"
                icon={<Plus size={16} color={colors.ink} />}
                onPress={() => update({ questions: [...draft.questions, ""] })}
              >
                {t("form.addQuestion")}
              </Button>
            )}
          </View>
        </Section>
      )}
      <Section title={t("form.permissions")}>
        <SwitchRow
          testID="community-members-invite"
          label={t("form.membersCanInvite")}
          hint={t("form.membersCanInviteHint")}
          value={draft.membersCanInvite}
          onChange={(membersCanInvite) => update({ membersCanInvite })}
        />
        <SwitchRow
          testID="community-members-events"
          label={t("form.membersCanCreateEvents")}
          hint={t("form.membersCanCreateEventsHint")}
          value={draft.membersCanCreateEvents}
          onChange={(membersCanCreateEvents) => update({ membersCanCreateEvents })}
        />
      </Section>
    </>
  );
}
