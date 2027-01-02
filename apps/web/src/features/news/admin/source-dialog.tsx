import { useQueryClient } from "@tanstack/react-query";
import type { feed } from "@tokuly/api";
import { newsKeys } from "@tokuly/core/news";
import {
  feedUrlRule,
  parseTags,
  sourceLanguageRule,
  sourceNameRule,
  sourceSiteUrlRule,
  sourceTagsRule,
} from "@tokuly/core/news/rules";
import { toast } from "sonner";
import { changedFrom, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SwitchRow } from "#/components/ui/switch";
import { useTranslation } from "#/lib/use-translation";
import { newsAdminClient } from "../api";

/** A field's value when it differs from what the source has, else `undefined` (leave it alone). */
const changed = (value: string, before: string): string | undefined =>
  value.trim() === before.trim() ? undefined : value.trim();

/** Reasons the API gives for one field of the form. */
const FIELD_OF_REASON = {
  INVALID_FEED_URL: "feedUrl",
  FEED_URL_NOT_ALLOWED: "feedUrl",
  NEWS_SOURCE_EXISTS: "feedUrl",
  INVALID_NAME: "name",
  INVALID_SITE_URL: "siteUrl",
  INVALID_LANGUAGE: "language",
  INVALID_TAG: "tags",
  TOO_MANY_TAGS: "tags",
} as const;

/**
 * Adds an RSS/Atom feed as a news source, or changes one. Name and site URL
 * may stay empty: the feed says what it is called on the first fetch.
 */
export function SourceDialog({
  source,
  onClose,
  onSaved,
}: {
  /** The source to change; absent to add one. */ source?: feed.ManagedNewsSource;
  onClose(): void /** The source was added or changed (a fetch may have been queued). */;
  onSaved?(): void;
}) {
  const { t } = useTranslation(["news", "common"]);
  const queryClient = useQueryClient();
  const opened = {
    feedUrl: source?.feedUrl ?? "",
    name: source?.name ?? "",
    siteUrl: source?.siteUrl ?? "",
    language: source?.language ?? "ja",
    tags: source?.defaultTags.join(", ") ?? "",
    enabled: source?.enabled ?? true,
  };
  const form = useAppForm({
    defaultValues: opened,
    onSubmit: async ({ value, formApi }) => {
      const tags = parseTags(value.tags);
      try {
        if (source) {
          // Only what was changed is sent: a new feed URL, for one, makes the source start over.
          const before = changedFrom(formApi, opened);
          await newsAdminClient().updateNewsSource({
            sourceId: source.id,
            feedUrl: changed(value.feedUrl, before.feedUrl),
            name: changed(value.name, before.name),
            siteUrl: changed(value.siteUrl, before.siteUrl),
            language: changed(value.language, before.language),
            defaultTags:
              tags.join("\n") === parseTags(before.tags).join("\n") ? undefined : { tags },
            enabled: value.enabled === before.enabled ? undefined : value.enabled,
          });
        } else {
          await newsAdminClient().createNewsSource({
            feedUrl: value.feedUrl.trim(),
            name: value.name.trim(),
            siteUrl: value.siteUrl.trim(),
            language: value.language.trim(),
            defaultTags: tags,
            disabled: !value.enabled,
          });
        }
      } catch (error) {
        return showRefusal(formApi, error, FIELD_OF_REASON, "news");
      }
      toast.success(t(source ? "news:staff.sources.saved" : "news:staff.sources.created"));
      onSaved?.();
      if (!source || savedWhole(formApi, value)) onClose();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: newsKeys.admin.sources }),
        queryClient.invalidateQueries({ queryKey: newsKeys.sources }),
      ]);
    },
  });

  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t(source ? "news:staff.sources.editTitle" : "news:staff.sources.addTitle")}
        description={t("news:staff.sources.dialogLead")}
        submitLabel={t(source ? "common:actions.save" : "news:staff.sources.add")}
      >
        <form.AppField name="feedUrl" validators={{ onChange: feedUrlRule }}>
          {(field) => (
            <field.TextField
              kind="url"
              namespace="news"
              label={t("news:staff.sources.feedUrl")}
              hint={t("news:staff.sources.feedUrlHint")}
              placeholder="https://example.com/rss.xml"
              autoComplete="off"
            />
          )}
        </form.AppField>
        <form.AppField name="name" validators={{ onChange: sourceNameRule }}>
          {(field) => (
            <field.TextField
              namespace="news"
              label={t("news:staff.sources.name")}
              hint={t("news:staff.sources.nameHint")}
              autoComplete="off"
            />
          )}
        </form.AppField>
        <form.AppField name="siteUrl" validators={{ onChange: sourceSiteUrlRule }}>
          {(field) => (
            <field.TextField
              kind="url"
              namespace="news"
              label={t("news:staff.sources.siteUrl")}
              hint={t("news:staff.sources.siteUrlHint")}
              placeholder="https://example.com"
              autoComplete="off"
            />
          )}
        </form.AppField>
        <form.AppField name="language" validators={{ onChange: sourceLanguageRule }}>
          {(field) => (
            <field.TextField
              kind="key"
              namespace="news"
              label={t("news:staff.sources.language")}
              hint={t("news:staff.sources.languageHint")}
              placeholder="ja"
            />
          )}
        </form.AppField>
        <form.AppField name="tags" validators={{ onChange: sourceTagsRule }}>
          {(field) => (
            <field.TextField
              kind="verbatim"
              namespace="news"
              label={t("news:staff.sources.tags")}
              hint={t("news:staff.sources.tagsHint", {
                count: parseTags(field.state.value).length,
              })}
              placeholder={t("sourceTagExample")}
              autoComplete="off"
            />
          )}
        </form.AppField>
        <form.AppField name="enabled">
          {(field) => (
            <field.Control>
              {(value: boolean, change) => (
                <SwitchRow
                  label={t("news:staff.sources.enabled")}
                  hint={t("news:staff.sources.enabledHint")}
                  checked={value}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
