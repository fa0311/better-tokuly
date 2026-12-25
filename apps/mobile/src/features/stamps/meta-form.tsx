import { stampEmojiRule, stampKeywordsRule, stampNameRule } from "@tokuly/core/stamps/rules";
import { useTranslation } from "react-i18next";
import { SentFields, withForm } from "#/components/form";
import { NS } from "./data";

export const EMPTY_META = { name: "", emoji: "", keywords: "" };

/** What a stamp is called and found by: its name, its emoji and its search words. */
export const StampMetaFields = withForm({
  defaultValues: EMPTY_META,
  /** `sending`: an answer is awaited, which may close the form, so nothing is typed. */
  props: {} as { sending: boolean },
  render: function StampMetaFieldsRender({ form, sending }) {
    const { t } = useTranslation(NS);
    return (
      <SentFields sending={sending}>
        <form.AppField name="name" validators={{ onChange: stampNameRule }}>
          {(field) => (
            <field.TextField
              live
              namespace={NS}
              testID="stamp-name"
              label={t("meta.name")}
              placeholder={t("meta.namePlaceholder")}
            />
          )}
        </form.AppField>
        <form.AppField name="emoji" validators={{ onChange: stampEmojiRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="stamp-emoji"
              label={t("meta.emoji")}
              placeholder="😆"
              maxLength={16}
            />
          )}
        </form.AppField>
        <form.AppField name="keywords" validators={{ onChange: stampKeywordsRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="stamp-keywords"
              label={t("meta.keywords")}
              placeholder={t("meta.keywordsPlaceholder")}
              maxLength={200}
              autoCapitalize="none"
              hint={t("meta.hint")}
            />
          )}
        </form.AppField>
      </SentFields>
    );
  },
});
