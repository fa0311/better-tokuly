import { useStore } from "@tanstack/react-form";
import { type common, create, identity } from "@tokuly/api";
import { graphemes } from "@tokuly/core/format";
import { CHANNEL_COLORS } from "@tokuly/core/notes";
import { audiencesOf, BLOOD_TYPES, PROFILE_STYLES } from "@tokuly/core/profile";
import {
  ABOUT_FIELD_OF_REASON,
  LONG_BIO_MAX,
  longBioRule,
  mbtiRule,
  PRONOUNS_MAX,
  pronounsRule,
} from "@tokuly/core/profile/rules";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ColorSwatches } from "#/components/color-swatches";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { useUnsavedForm } from "#/components/leave-guard";
import { Section } from "#/components/page";
import { AudienceRow, NS, type PartProps, SaveBar, usePart } from "./shared";

type Blood = (typeof BLOOD_TYPES)[number];
type Style = (typeof PROFILE_STYLES)[number];

const valuesOf = (extras: identity.ProfileExtras) => {
  const { mbti, bloodType, pronouns, zodiac, longBio } = audiencesOf(extras);
  return {
    mbti: extras.mbti,
    blood: (identity.BloodType[extras.bloodType] ?? "UNSPECIFIED") as Blood,
    pronouns: extras.pronouns,
    longBio: extras.longBio,
    color: extras.theme?.color ?? "",
    style: (identity.ProfileThemeStyle[extras.theme?.style ?? 0] ?? "UNSPECIFIED") as Style,
    visibility: { mbti, bloodType, pronouns, zodiac, longBio },
  };
};

/** わたしのこと: MBTI, blood type, pronouns, the zodiac, the long bio and how the page looks. */
export function AboutPart({ extras }: PartProps) {
  const { t } = useTranslation(NS);
  const { base, save } = usePart({ extras });
  const form = useAppForm({
    defaultValues: valuesOf(base),
    onSubmit: async ({ value, formApi }) => {
      try {
        const stored = await save(
          {
            mbti: value.mbti.trim().toUpperCase(),
            bloodType: identity.BloodType[value.blood],
            pronouns: value.pronouns.trim(),
            longBio: value.longBio,
            theme: create(identity.ProfileThemeSchema, {
              color: value.color,
              style: identity.ProfileThemeStyle[value.style],
            }),
          },
          value.visibility,
        );
        if (stored) formApi.reset(valuesOf(stored));
      } catch (error) {
        showRefusal(formApi, error, ABOUT_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  useUnsavedForm(useStore(form.store, (state) => !state.isDefaultValue));
  const written = useStore(form.store, (state) => graphemes(state.values.longBio.trim()).length);
  const audience = (field: keyof ReturnType<typeof valuesOf>["visibility"], what: string) => (
    <form.AppField name={`visibility.${field}`}>
      {(part) => (
        <part.Control>
          {(value: common.Visibility, change) => (
            <AudienceRow
              testID={`book-audience-${field}`}
              what={what}
              value={value}
              onChange={change}
            />
          )}
        </part.Control>
      )}
    </form.AppField>
  );
  return (
    <Section title={t("about.title")} lead={t("about.lead")}>
      <SentFields sending={submitting} className="">
        <View className="px-4 pt-4">
          <form.AppField name="mbti" validators={{ onChange: mbtiRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="book-mbti"
                label={t("about.mbti")}
                hint={t("about.mbtiHint")}
                maxLength={6}
                autoCapitalize="characters"
                autoCorrect={false}
              />
            )}
          </form.AppField>
        </View>
        {audience("mbti", t("about.mbti"))}
        <form.AppField name="blood">
          {(field) => (
            <field.Select<Blood>
              testID="book-blood"
              label={t("about.bloodType")}
              options={BLOOD_TYPES.map((value) => ({ value, label: t(`blood.${value}`) }))}
            />
          )}
        </form.AppField>
        {audience("bloodType", t("about.bloodType"))}
        <View className="px-4 pt-4">
          <form.AppField name="pronouns" validators={{ onChange: pronounsRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                live
                testID="book-pronouns"
                label={t("about.pronouns")}
                hint={t("about.pronounsHint")}
                maxLength={PRONOUNS_MAX}
                autoCapitalize="none"
              />
            )}
          </form.AppField>
        </View>
        {audience("pronouns", t("about.pronouns"))}
        <View className="flex-row flex-wrap gap-2 px-4 pt-4">
          <Text className="font-bold text-ink">{t("about.zodiac")}</Text>
          <Text className="text-ink-soft">
            {extras.zodiac ? t(`zodiac.${identity.Zodiac[extras.zodiac]}`) : t("about.zodiacNone")}
          </Text>
        </View>
        {audience("zodiac", t("about.zodiac"))}
        <View className="px-4 pt-4">
          <form.AppField name="longBio" validators={{ onChange: longBioRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                live
                testID="book-long-bio"
                label={t("about.longBio")}
                hint={written > 0 ? `${written} / ${LONG_BIO_MAX}` : t("about.longBioHint")}
                multiline
              />
            )}
          </form.AppField>
        </View>
        {audience("longBio", t("about.longBio"))}
        <View className="p-4">
          <form.AppField name="color">
            {(field) => (
              <field.Field label={t("about.color")}>
                {(color: string, change) => (
                  <ColorSwatches
                    testID="book-color"
                    colors={CHANNEL_COLORS}
                    value={color}
                    onChange={change}
                    label={(name) => t("about.colorLabel", { color: name })}
                    defaultLabel={t("about.colorDefault")}
                  />
                )}
              </field.Field>
            )}
          </form.AppField>
        </View>
        <form.AppField name="style">
          {(field) => (
            <field.Select<Style>
              testID="book-style"
              label={t("about.style")}
              options={PROFILE_STYLES.map((value) => ({ value, label: t(`style.${value}`) }))}
            />
          )}
        </form.AppField>
      </SentFields>
      <Text className="px-4 pt-3 text-xs text-ink-soft">{t("about.audienceNote")}</Text>
      <form.AppForm>
        <SaveBar>
          <form.SubmitButton testID="book-about-save">{t("save")}</form.SubmitButton>
        </SaveBar>
      </form.AppForm>
    </Section>
  );
}
