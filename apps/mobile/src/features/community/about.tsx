import { type community, toMillis } from "@tokuly/api";
import { VISIBILITY_KEYS } from "@tokuly/core/community";
import { formatDate, formatNumber } from "@tokuly/core/format";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Fact, Facts } from "#/components/facts";
import { UserFace, UserName } from "#/components/identity";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { NS } from "./data";
import { useWhen } from "./parts";

/** What a community is about: its rules, then who runs it, since when, and how one gets in. */
export function About({ community: c }: { community: community.Community }) {
  return (
    <View testID="community-about" className="gap-4 px-4 pb-8">
      <Rules community={c} />
      <CommunityFacts community={c} />
    </View>
  );
}

/** The rules of a community, numbered. */
function Rules({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const withEmoji = useEmojiText();
  if (c.rules.length === 0) return null;
  return (
    <View className="gap-3 rounded-card bg-surface p-4">
      <Heading level={3}>{t("about.rules")}</Heading>
      {c.rules.map((rule, index) => (
        <View key={index} className="flex-row gap-3">
          <View className="size-7 items-center justify-center rounded-full bg-brand-soft">
            <Text className="text-sm font-black text-brand-strong">{index + 1}</Text>
          </View>
          <View className="min-w-0 flex-1">
            <Text className="text-base font-bold text-ink">{withEmoji(rule.title, 16)}</Text>
            {rule.body !== "" && (
              <Text className="text-sm leading-5 text-ink-soft">{withEmoji(rule.body, 14)}</Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

function CommunityFacts({ community: c }: { community: community.Community }) {
  const { t, i18n } = useTranslation(NS);
  const when = useWhen();
  const visibility = VISIBILITY_KEYS[c.visibility];
  return (
    <View className="gap-2 rounded-card bg-surface p-4">
      <Heading level={3}>{t("about.title")}</Heading>
      <Facts>
        {c.owner && (
          <Fact label={t("common:people.role.owner")}>
            <View testID="community-owner" className="min-w-0 shrink flex-row items-center gap-2">
              <UserFace user={c.owner} size="xs" />
              <UserName user={c.owner} />
            </View>
          </Fact>
        )}
        <Fact label={t("about.visibility")}>
          <View className="min-w-0 flex-1">
            <Text className="text-right font-bold text-ink">{t(`visibility.${visibility}`)}</Text>
            <Text className="text-right text-sm text-ink-soft">
              {t(`visibility.${visibility}Hint`)}
            </Text>
          </View>
        </Fact>
        <Fact label={t("about.members")}>
          {t("about.memberOf", {
            count: formatNumber(i18n.language, c.memberCount),
            max: formatNumber(i18n.language, c.maxMembers),
          })}
        </Fact>
        <Fact label={t("about.threads")}>{formatNumber(i18n.language, c.threadCount)}</Fact>
        {c.createdAt && (
          <Fact label={t("about.created")}>
            {formatDate(i18n.language, toMillis(c.createdAt), "date")}
          </Fact>
        )}
        {c.lastActivityAt && (
          <Fact label={t("about.active")}>{when(toMillis(c.lastActivityAt))}</Fact>
        )}
      </Facts>
    </View>
  );
}
