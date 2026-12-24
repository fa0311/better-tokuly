import { stampEmojiRule, stampKeywordsRule, stampNameRule } from "@tokuly/core/stamps/rules";
import { FieldRow } from "#/components/ui/field";
import { withForm } from "#/components/ui/form";
import { useTranslation } from "#/lib/use-translation";

/** What people can say about a stamp, as typed in the form. */
export interface StampMeta {
  name: string;
  emoji: string;
  /** Search words as free text: separated by spaces or commas. */
  keywords: string;
}

export const EMPTY_META: StampMeta = { name: "", emoji: "", keywords: "" };

/** The name, emoji and search-word fields of a stamp, with stamp's rules. */
export const StampMetaFields = withForm({
  defaultValues: EMPTY_META,
  props: {} as { autoFocus?: boolean },
  render: function StampMetaFieldsRender({ form, autoFocus }) {
    const { t } = useTranslation("stamps");
    return (
      <div className="flex flex-col gap-3">
        <form.AppField name="name" validators={{ onChange: stampNameRule }}>
          {(field) => (
            <field.TextField
              live
              namespace="stamps"
              label={t("meta.name")}
              placeholder={t("meta.namePlaceholder")}
              autoFocus={autoFocus}
            />
          )}
        </form.AppField>
        <FieldRow className="grid grid-cols-[6.5rem_1fr] gap-3">
          <form.AppField name="emoji" validators={{ onChange: stampEmojiRule }}>
            {(field) => (
              <field.TextField
                namespace="stamps"
                label={t("meta.emoji")}
                placeholder="😆"
                maxLength={16}
                input={(text) => text.trim()}
              />
            )}
          </form.AppField>
          <form.AppField name="keywords" validators={{ onChange: stampKeywordsRule }}>
            {(field) => (
              <field.TextField
                namespace="stamps"
                label={t("meta.keywords")}
                placeholder={t("meta.keywordsPlaceholder")}
                maxLength={200}
              />
            )}
          </form.AppField>
        </FieldRow>
        <p className="px-1 text-xs text-ink-faint">{t("meta.hint")}</p>
      </div>
    );
  },
});
