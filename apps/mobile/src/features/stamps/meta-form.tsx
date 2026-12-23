import { STAMP_META_FIELDS } from "@tokuly/core/stamps";
import { stampEmojiRule, stampKeywordsRule, stampNameRule } from "@tokuly/core/stamps/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TextField } from "#/components/text-field";
import { refusal, ruleProblem } from "#/lib/field-error";
import { NS } from "./data";

type MetaField = (typeof STAMP_META_FIELDS)[keyof typeof STAMP_META_FIELDS];
const RULES = { name: stampNameRule, emoji: stampEmojiRule, keywords: stampKeywordsRule };
export const EMPTY_META = { name: "", emoji: "", keywords: "" };

/** What a stamp is called and found by: its name, its emoji and its search words. */
export function useStampMeta(initial: Record<MetaField, string>) {
  const { t } = useTranslation(NS);
  const [meta, setMeta] = useState(initial);
  const [refused, setRefused] = useState<{ field: MetaField; message: string }>();
  const field = (name: MetaField) => ({
    testID: `stamp-${name}`,
    label: t(`meta.${name}`),
    value: meta[name],
    onChangeText: (text: string) => {
      if (refused?.field === name) setRefused(undefined);
      setMeta((current) => ({ ...current, [name]: text }));
    },
    error:
      ruleProblem(RULES[name], meta[name], NS) ??
      (refused?.field === name ? refused.message : undefined),
  });
  return {
    meta,
    /** A field breaks one of its rules. */
    wrong: (Object.keys(RULES) as MetaField[]).some((name) =>
      ruleProblem(RULES[name], meta[name], NS),
    ),
    /** Puts the server's refusal under the field it is about; the words for a toast when it is about none. */
    refuse: (error: unknown): string | undefined => {
      const { field: name, message } = refusal(error, STAMP_META_FIELDS, NS);
      if (!name) return message;
      setRefused({ field: name, message });
      return undefined;
    },
    /** The three fields; not `editable` while an answer is awaited, which may close the form. */
    fields: (editable: boolean) => (
      <>
        <TextField {...field("name")} editable={editable} placeholder={t("meta.namePlaceholder")} />
        <TextField {...field("emoji")} editable={editable} placeholder="😆" maxLength={16} />
        <TextField
          {...field("keywords")}
          editable={editable}
          placeholder={t("meta.keywordsPlaceholder")}
          maxLength={200}
          autoCapitalize="none"
          hint={t("meta.hint")}
        />
      </>
    ),
  };
}
