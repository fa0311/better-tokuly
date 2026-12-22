import { create, identity } from "@tokuly/api";
import { graphemes } from "@tokuly/core/format";
import { CHANNEL_COLORS } from "@tokuly/core/notes";
import { audiencesOf, type ExtrasAudiences } from "@tokuly/core/profile";
import {
  LONG_BIO_MAX,
  longBioRule,
  mbtiRule,
  PRONOUNS_MAX,
  pronounsRule,
} from "@tokuly/core/profile/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ColorSwatches } from "#/components/color-swatches";
import { SelectField } from "#/components/form-rows";
import { Section } from "#/components/page";
import { Field } from "#/components/text-field";
import {
  AudienceRow,
  allValid,
  NS,
  type PartProps,
  RuleField,
  SaveBar,
  useSavePart,
} from "./shared";

const BLOOD_TYPES = ["UNSPECIFIED", "A", "B", "O", "AB"] as const;
const STYLES = ["UNSPECIFIED", "POP", "PASTEL", "NEON", "MONO", "NIGHT"] as const;
type Blood = (typeof BLOOD_TYPES)[number];
type Style = (typeof STYLES)[number];

/** Which field a refusal of the server belongs under. */
const FIELD_OF_REASON: Record<string, "mbti" | "pronouns" | "longBio"> = {
  MBTI_INVALID: "mbti",
  PRONOUNS_INVALID: "pronouns",
  LONG_BIO_TOO_LONG: "longBio",
};

const draftOf = (extras: identity.ProfileExtras) => {
  const { mbti, bloodType, pronouns, zodiac, longBio } = audiencesOf(extras);
  return {
    mbti: extras.mbti,
    blood: (identity.BloodType[extras.bloodType] ?? "UNSPECIFIED") as Blood,
    pronouns: extras.pronouns,
    longBio: extras.longBio,
    color: extras.theme?.color ?? "",
    style: (identity.ProfileThemeStyle[extras.theme?.style ?? 0] ?? "UNSPECIFIED") as Style,
    audiences: { mbti, bloodType, pronouns, zodiac, longBio } as Partial<ExtrasAudiences>,
  };
};

/** わたしのこと: MBTI, blood type, pronouns, the zodiac, the long bio and how the page looks. */
export function AboutPart({ extras }: PartProps) {
  const { t } = useTranslation(NS);
  const [draft, setDraft] = useState(() => draftOf(extras));
  const [tried, setTried] = useState(false);
  const [refused, setRefused] = useState<{ field: string; message: string }>();
  const save = useSavePart(
    { extras },
    (saved) => {
      setDraft(draftOf(saved));
      setTried(false);
    },
    (reason, message) => {
      const field = FIELD_OF_REASON[reason ?? ""];
      if (field) setRefused({ field, message });
      return Boolean(field);
    },
  );
  const change = (patch: Partial<typeof draft>) => {
    setRefused(undefined);
    setDraft((now) => ({ ...now, ...patch }));
  };
  const refusal = (field: string) => (refused?.field === field ? refused.message : undefined);
  const audience = (field: keyof ReturnType<typeof audiencesOf>, what: string) => (
    <AudienceRow
      testID={`book-audience-${field}`}
      what={what}
      value={draft.audiences[field] ?? audiencesOf(undefined)[field]}
      onChange={(value) => change({ audiences: { ...draft.audiences, [field]: value } })}
    />
  );
  const submit = () => {
    setTried(true);
    const valid = allValid([
      [mbtiRule, draft.mbti],
      [pronounsRule, draft.pronouns],
      [longBioRule, draft.longBio],
    ]);
    if (!valid) return;
    save.mutate({
      patch: {
        mbti: draft.mbti.trim().toUpperCase(),
        bloodType: identity.BloodType[draft.blood],
        pronouns: draft.pronouns.trim(),
        longBio: draft.longBio,
        theme: create(identity.ProfileThemeSchema, {
          color: draft.color,
          style: identity.ProfileThemeStyle[draft.style],
        }),
      },
      audiences: draft.audiences,
    });
  };
  return (
    <Section title={t("about.title")} lead={t("about.lead")}>
      <View className="px-4 pt-4">
        <RuleField
          testID="book-mbti"
          rule={mbtiRule}
          tried={tried}
          error={refusal("mbti")}
          label={t("about.mbti")}
          hint={t("about.mbtiHint")}
          value={draft.mbti}
          onChangeText={(mbti) => change({ mbti })}
          maxLength={6}
          autoCapitalize="characters"
          autoCorrect={false}
        />
      </View>
      {audience("mbti", t("about.mbti"))}
      <SelectField<Blood>
        testID="book-blood"
        label={t("about.bloodType")}
        value={draft.blood}
        options={BLOOD_TYPES.map((value) => ({ value, label: t(`blood.${value}`) }))}
        onChange={(blood) => change({ blood })}
      />
      {audience("bloodType", t("about.bloodType"))}
      <View className="px-4 pt-4">
        <RuleField
          testID="book-pronouns"
          rule={pronounsRule}
          tried={tried}
          error={refusal("pronouns")}
          label={t("about.pronouns")}
          hint={t("about.pronounsHint")}
          value={draft.pronouns}
          onChangeText={(pronouns) => change({ pronouns })}
          maxLength={PRONOUNS_MAX}
          autoCapitalize="none"
        />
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
        <RuleField
          testID="book-long-bio"
          rule={longBioRule}
          tried={tried}
          error={refusal("longBio")}
          label={t("about.longBio")}
          hint={
            draft.longBio
              ? `${graphemes(draft.longBio.trim()).length} / ${LONG_BIO_MAX}`
              : t("about.longBioHint")
          }
          value={draft.longBio}
          onChangeText={(longBio) => change({ longBio })}
          multiline
        />
      </View>
      {audience("longBio", t("about.longBio"))}
      <View className="p-4">
        <Field label={t("about.color")}>
          <ColorSwatches
            testID="book-color"
            colors={CHANNEL_COLORS}
            value={draft.color}
            onChange={(color) => change({ color })}
            label={(color) => t("about.colorLabel", { color })}
            defaultLabel={t("about.colorDefault")}
          />
        </Field>
      </View>
      <SelectField<Style>
        testID="book-style"
        label={t("about.style")}
        value={draft.style}
        options={STYLES.map((value) => ({ value, label: t(`style.${value}`) }))}
        onChange={(style) => change({ style })}
      />
      <Text className="px-4 pt-3 text-xs text-ink-soft">{t("about.audienceNote")}</Text>
      <SaveBar testID="book-about-save" saving={save.isPending} onPress={submit} />
    </Section>
  );
}
