import { useQuery } from "@tanstack/react-query";
import { newsQueries } from "@tokuly/core/news";
import { Newspaper } from "lucide-react";
import { Heading } from "#/components/ui/block";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { SeeAll } from "#/components/ui/see-all";
import { useTranslation } from "#/lib/use-translation";
import { newsClient } from "./api";
import { ArticleRow } from "./article-card";

/**
 * The newest articles as a short list with a link to the news page: a block
 * for other screens (the explore page). Renders nothing when there is no
 * news, and holds what is under it back until that is known.
 */
export function FreshNews({ limit = 4, className }: { limit?: number; className?: string }) {
  const { t } = useTranslation("news");
  const latest = useQuery({ ...newsQueries.fresh(newsClient, limit), retry: false });
  if (latest.isLoading) return <Held />;
  const articles = latest.data?.articles ?? [];
  if (articles.length === 0 && !latest.isLoadingError) return null;
  return (
    <section aria-label={t("fresh.title")} className={className}>
      <Heading
        className="mb-2 px-1"
        icon={<Newspaper className="text-ink-soft" />}
        oneLine
        action={<SeeAll to="/news" />}
      >
        {t("fresh.title")}
      </Heading>
      {notRead(latest) ? (
        <NotRead compact query={latest} namespace="news" />
      ) : (
        <ul className="flex flex-col gap-2">
          {articles.map((article) => (
            <li key={article.id}>
              <ArticleRow article={article} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
