import { shortAddress } from "@tokuly/core/hosts";
import { ExternalLink } from "lucide-react";
import { IconTile } from "#/components/ui/icon-tile";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Row, Section } from "#/components/ui/row";
import { useTranslation } from "#/lib/use-translation";
import { useNewsSources } from "./api";
import { SourceIcon } from "./parts";

/** `/news/sources`: where the articles come from. A source opens the list filtered to it. */
export function SourcesScreen() {
  const { t } = useTranslation("news");
  const sources = useNewsSources();
  const list = sources.data?.sources ?? [];
  return (
    <Page title={t("sources.title")} back="/news">
      <p className="mb-4 px-1 text-sm leading-relaxed text-ink-soft">{t("sources.lead")}</p>
      {notRead(sources) ? (
        <NotRead
          query={sources}
          namespace="news"
          loading={
            <div className="flex flex-col gap-2" aria-busy>
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          }
        />
      ) : list.length === 0 ? (
        <EmptyState emoji="📡" title={t("sources.empty")} body={t("sources.emptyBody")} />
      ) : (
        <Section as="ul">
          {list.map((source) => (
            <li key={source.id}>
              <Row
                link={{ to: "/news", search: { source: source.id } }}
                leads
                leading={
                  <IconTile look="plain" tint="bg-surface-2">
                    <SourceIcon source={source} className="size-[22px]" />
                  </IconTile>
                }
                title={source.name}
                twoLines
                note={
                  <>
                    {source.language && (
                      <span className="mr-1.5 rounded bg-surface-2 px-1 text-xs font-bold uppercase">
                        {source.language}
                      </span>
                    )}
                    <span className="wrap-anywhere">{shortAddress(source.siteUrl)}</span>
                  </>
                }
              >
                {/^https?:\/\//.test(source.siteUrl) && (
                  <a
                    href={source.siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("sources.openSite", { name: source.name })}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2 hover:text-ink"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                )}
              </Row>
            </li>
          ))}
        </Section>
      )}
    </Page>
  );
}
