import type { community } from "@tokuly/api";
import { VISIBILITY_KEYS } from "@tokuly/core/community";
import { formatDate, formatNumber } from "@tokuly/core/format";
import { UserLink, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Fact, Facts } from "#/components/ui/facts";
import { EmojiText } from "#/features/emoji";
import { useTranslation } from "#/lib/use-translation";
import { NS } from "./api";
import { useWhen } from "./parts";

/** The rules of a community, numbered. */
export function Rules({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  if (c.rules.length === 0) return null;
  return (
    <section className="rounded-card bg-surface p-4">
      <Heading level={3}>{t("about.rules")}</Heading>
      <ol className="mt-2 flex flex-col gap-3">
        {c.rules.map((rule, index) => (
          <li key={index} className="flex gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-black text-brand-strong">
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="break-words font-bold">
                <EmojiText text={rule.title} />
              </p>
              {rule.body && (
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-soft">
                  <EmojiText text={rule.body} />
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Who runs it, since when, and how one gets in. */
export function CommunityFacts({ community: c }: { community: community.Community }) {
  const { t, i18n } = useTranslation(NS);
  const when = useWhen();
  return (
    <section className="rounded-card bg-surface p-4">
      <Heading level={3}>{t("about.title")}</Heading>
      <Facts className="mt-1">
        {c.owner && (
          <Fact label={t("common:people.role.owner")}>
            <UserLink user={c.owner} className="flex items-center gap-2">
              <Avatar user={c.owner} size="xs" />
              <span className="truncate">
                <UserName user={c.owner} link={false} />
              </span>
            </UserLink>
          </Fact>
        )}
        <Fact label={t("about.visibility")}>
          {t(`visibility.${VISIBILITY_KEYS[c.visibility]}`)}
          <span className="block text-sm font-normal text-ink-soft">
            {t(`visibility.${VISIBILITY_KEYS[c.visibility]}Hint`)}
          </span>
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
            {formatDate(i18n.language, Number(c.createdAt.seconds) * 1000, "date")}
          </Fact>
        )}
        {c.lastActivityAt && (
          <Fact label={t("about.active")}>{when(Number(c.lastActivityAt.seconds) * 1000)}</Fact>
        )}
      </Facts>
    </section>
  );
}
