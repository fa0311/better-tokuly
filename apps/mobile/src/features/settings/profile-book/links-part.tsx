import { useStore } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { type common, identity, maxItems } from "@tokuly/api";
import { ownAddress } from "@tokuly/core/hosts";
import { audiencesOf } from "@tokuly/core/profile";
import { LINK_TITLE_MAX, linkTitleRule, linkUrlRule } from "@tokuly/core/profile/rules";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { BadgeCheck, Plus, RefreshCw, Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { reasonOf, SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { useUnsavedForm } from "#/components/leave-guard";
import { Section } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { SERVER_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { AudienceRow, NS, type PartProps, SaveBar, usePart, useRowKeys } from "./shared";

const MAX_LINKS = maxItems(identity.ProfileLinkListSchema, "items") ?? Infinity;

const valuesOf = (extras: identity.ProfileExtras) => ({
  audience: audiencesOf(extras).links,
  links: extras.links.map(({ id, title, url }) => ({ key: id, title, url })),
});

/** リンク: titles and addresses, verified when the page links back. */
export function LinksPart({ extras }: PartProps) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const me = useMe();
  const newKey = useRowKeys();
  const { base, save } = usePart({ extras });
  const form = useAppForm({
    defaultValues: valuesOf(base),
    onSubmit: async ({ value, formApi }) => {
      try {
        const stored = await save(
          {
            links: value.links
              .map(({ title, url }) => ({ title: title.trim(), url: url.trim() }))
              // A row left empty is dropped.
              .filter(({ title, url }) => title || url),
          },
          { links: value.audience },
        );
        if (stored) formApi.reset(valuesOf(stored));
      } catch (error) {
        showRefusal(formApi, error, {}, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  useUnsavedForm(useStore(form.store, (state) => !state.isDefaultValue));
  const links = useStore(form.store, (state) => state.values.links);
  const recheck = useMutation({
    mutationFn: () =>
      asAccount(({ api }) => api.service(identity.AccountService).recheckProfileLinks({})),
    onSuccess: (done) => {
      if (done) say(SETTINGS_ANSWERS, "profileBook:links.rechecking");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const verified = (url: string) => extras.links.find((link) => link.url === url)?.verified;
  return (
    <Section
      title={t("links.title")}
      lead={t("links.lead", { url: ownAddress(`${SERVER_URL}/u/${me?.user?.handle ?? ""}`) })}
    >
      <SentFields sending={submitting} className="">
        <form.AppField name="links" mode="array">
          {(list) =>
            links.map((link, index) => (
              <View key={link.key} testID="book-link" className="gap-3 border-b-4 border-bg p-4">
                <FieldRow>
                  <View className="flex-1">
                    <form.AppField
                      name={`links[${index}].title`}
                      validators={{ onChange: linkTitleRule }}
                    >
                      {(field) => (
                        <field.TextField
                          live
                          namespace={NS}
                          testID={`book-link-title-${index}`}
                          label={t("links.linkTitle")}
                          maxLength={LINK_TITLE_MAX}
                        />
                      )}
                    </form.AppField>
                  </View>
                  <View className="pb-1">
                    <IconButton
                      testID={`book-link-delete-${index}`}
                      icon={<Trash2 size={18} color={colors.ink} />}
                      label={t("links.delete")}
                      onPress={() => list.removeValue(index)}
                    />
                  </View>
                </FieldRow>
                <form.AppField
                  name={`links[${index}].url`}
                  validators={{
                    // A row left empty is dropped rather than refused.
                    onChangeListenTo: [`links[${index}].title`],
                    onChange: ({ value, fieldApi }) =>
                      value.trim() || fieldApi.form.getFieldValue(`links[${index}].title`).trim()
                        ? reasonOf(linkUrlRule, value)
                        : undefined,
                  }}
                >
                  {(field) => (
                    <field.TextField
                      namespace={NS}
                      testID={`book-link-url-${index}`}
                      label={t("links.url")}
                      placeholder="https://"
                      keyboardType="url"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  )}
                </form.AppField>
                {verified(link.url) && (
                  <View className="flex-row items-center gap-1 px-1">
                    <BadgeCheck size={16} color={colors.success} />
                    <Text className="text-xs font-bold text-success">{t("links.verified")}</Text>
                  </View>
                )}
              </View>
            ))
          }
        </form.AppField>
        <form.AppField name="audience">
          {(field) => (
            <field.Control>
              {(audience: common.Visibility, change) => (
                <AudienceRow
                  testID="book-audience-links"
                  what={t("links.title")}
                  value={audience}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </SentFields>
      <form.AppForm>
        <SaveBar
          beside={
            <Button
              testID="book-link-add"
              variant="secondary"
              icon={<Plus size={16} color={colors.ink} />}
              disabled={submitting || links.length >= MAX_LINKS}
              onPress={() => form.pushFieldValue("links", { key: newKey(), title: "", url: "" })}
            >
              {t("links.add")}
            </Button>
          }
        >
          <form.SubmitButton testID="book-links-save">{t("save")}</form.SubmitButton>
        </SaveBar>
      </form.AppForm>
      {extras.links.length > 0 && (
        <View className="px-4 pb-4">
          <Button
            testID="book-links-recheck"
            variant="ghost"
            icon={<RefreshCw size={16} color={colors.ink} />}
            loading={recheck.isPending}
            onPress={() => recheck.mutate()}
          >
            {t("links.recheck")}
          </Button>
        </View>
      )}
    </Section>
  );
}
