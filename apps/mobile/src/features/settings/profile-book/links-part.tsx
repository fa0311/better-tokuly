import { useMutation } from "@tanstack/react-query";
import { identity, maxItems } from "@tokuly/api";
import { ownAddress } from "@tokuly/core/hosts";
import { audiencesOf } from "@tokuly/core/profile";
import { LINK_TITLE_MAX, linkTitleRule, linkUrlRule } from "@tokuly/core/profile/rules";
import { BadgeCheck, Plus, RefreshCw, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { Section } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { SERVER_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import {
  AudienceRow,
  allValid,
  changeRow,
  NS,
  type PartProps,
  RuleField,
  SaveBar,
  useRowKeys,
  useSavePart,
} from "./shared";

const MAX_LINKS = maxItems(identity.ProfileLinkListSchema, "items") ?? Infinity;

const draftOf = (extras: identity.ProfileExtras) => ({
  audience: audiencesOf(extras).links,
  links: extras.links.map(({ id, title, url }) => ({ key: id, title, url })),
});

/** A row left empty is dropped rather than refused. */
const empty = (link: { title: string; url: string }) => !link.title.trim() && !link.url.trim();

/** リンク: titles and addresses, verified when the page links back. */
export function LinksPart({ extras }: PartProps) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const me = useMe();
  const newKey = useRowKeys();
  const [draft, setDraft] = useState(() => draftOf(extras));
  const [tried, setTried] = useState(false);
  const save = useSavePart({ extras }, (saved) => {
    setDraft(draftOf(saved));
    setTried(false);
  });
  const recheck = useMutation({
    mutationFn: () =>
      asAccount(({ api }) => api.service(identity.AccountService).recheckProfileLinks({})),
    onSuccess: (done) => {
      if (done) toast.success(t("links.rechecking"));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const verified = (url: string) => extras.links.find((link) => link.url === url)?.verified;
  const links = draft.links.filter((link) => !empty(link));
  const submit = () => {
    setTried(true);
    const valid = allValid(
      links.flatMap((link) => [
        [linkTitleRule, link.title] as const,
        [linkUrlRule, link.url] as const,
      ]),
    );
    if (!valid) return;
    save.mutate({
      patch: {
        links: links.map(({ title, url }) => ({ title: title.trim(), url: url.trim() })),
      },
      audiences: { links: draft.audience },
    });
  };
  return (
    <Section
      title={t("links.title")}
      lead={t("links.lead", { url: ownAddress(`${SERVER_URL}/u/${me?.user?.handle ?? ""}`) })}
    >
      {draft.links.map((link, index) => {
        const change = (patch: Partial<typeof link>) =>
          setDraft((now) => ({ ...now, links: changeRow(now.links, link.key, patch) }));
        return (
          <View key={link.key} testID="book-link" className="gap-3 border-b-4 border-bg p-4">
            <FieldRow>
              <View className="flex-1">
                <RuleField
                  testID={`book-link-title-${index}`}
                  rule={linkTitleRule}
                  tried={tried}
                  label={t("links.linkTitle")}
                  value={link.title}
                  onChangeText={(title) => change({ title })}
                  maxLength={LINK_TITLE_MAX}
                />
              </View>
              <View className="pb-1">
                <IconButton
                  testID={`book-link-delete-${index}`}
                  icon={<Trash2 size={18} color={colors.ink} />}
                  label={t("links.delete")}
                  onPress={() =>
                    setDraft((now) => ({
                      ...now,
                      links: now.links.filter(({ key }) => key !== link.key),
                    }))
                  }
                />
              </View>
            </FieldRow>
            <RuleField
              testID={`book-link-url-${index}`}
              rule={linkUrlRule}
              tried={tried && !empty(link)}
              label={t("links.url")}
              value={link.url}
              onChangeText={(url) => change({ url })}
              placeholder="https://"
              keyboardType="url"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {verified(link.url) && (
              <View className="flex-row items-center gap-1 px-1">
                <BadgeCheck size={16} color={colors.success} />
                <Text className="text-xs font-bold text-success">{t("links.verified")}</Text>
              </View>
            )}
          </View>
        );
      })}
      <AudienceRow
        testID="book-audience-links"
        what={t("links.title")}
        value={draft.audience}
        onChange={(audience) => setDraft((now) => ({ ...now, audience }))}
      />
      <SaveBar testID="book-links-save" saving={save.isPending} onPress={submit}>
        <Button
          testID="book-link-add"
          variant="secondary"
          icon={<Plus size={16} color={colors.ink} />}
          disabled={draft.links.length >= MAX_LINKS}
          onPress={() => {
            const added = { key: newKey(), title: "", url: "" };
            setDraft((now) => ({ ...now, links: [...now.links, added] }));
          }}
        >
          {t("links.add")}
        </Button>
      </SaveBar>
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
