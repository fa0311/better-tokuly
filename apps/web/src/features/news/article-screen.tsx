import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, errorReason, feed } from "@tokuly/api";
import { siteName } from "@tokuly/core/hosts";
import {
  dropArticle,
  newsQueries,
  recordClick,
  relatedArticles,
  safeArticleUrl,
} from "@tokuly/core/news";
import { NEWS_ANSWERS } from "@tokuly/core/news/answers";
import { BookOpen, Dices, ExternalLink, MoreHorizontal, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { HashtagLink } from "#/components/named-links";
import { Heading } from "#/components/ui/block";
import { Button, buttonLook } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Gone } from "#/components/ui/load-failed";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { CommentThread } from "#/features/comments";
import {
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { newsAdminClient, newsClient } from "./api";
import { ArticleRow } from "./article-card";
import { ArticlePicture, FeedbackButtons, PublishedAt, SourceIcon } from "./parts";

/**
 * `/news/$articleId`: what the app knows about an article — excerpt, source,
 * tags, why it was shown — with the way out to the full text and the reader's
 * feedback. Opening it is what counts as reading: the click is recorded here.
 */
export function ArticleScreen({ articleId }: { articleId: string }) {
  const { t } = useTranslation("news");
  const queryClient = useQueryClient();
  const detail = useQuery(newsQueries.article(newsClient, articleId));
  const article = detail.data?.article;

  // Once per visit of the page, as soon as the article is known to exist.
  const loadedId = article?.id;
  const alreadyClicked = article?.clicked ?? false;
  // `alreadyClicked` is deliberately not a dependency: recording flips it, and must not record again.
  useEffect(() => {
    if (loadedId)
      void recordClick(queryClient, newsClient(), { id: loadedId, clicked: alreadyClicked });
  }, [loadedId, queryClient]);

  // An address that names no article is as gone as one that was taken away.
  if (!article) {
    const toNews = (
      <Link to="/news" className={buttonLook()}>
        {t("article.backToNews")}
      </Link>
    );
    return (
      <Page title={t("article.title")} back="/news">
        {errorReason(detail.error) === "INVALID_ID" ? (
          <Gone action={toNews} />
        ) : (
          <NotRead
            query={detail}
            namespace="news"
            gone={toNews}
            loading={
              <div className="flex flex-col gap-4" aria-busy>
                <Skeleton className="aspect-video w-full" />
                <Skeleton className="h-8 w-4/5" />
                <Skeleton className="h-24" />
              </div>
            }
          />
        )}
      </Page>
    );
  }

  const url = safeArticleUrl(article.url);
  const answered = article.feedback !== feed.NewsFeedback.UNSPECIFIED;
  const subject = { type: common.SubjectType.NEWS_ARTICLE, id: article.id };

  return (
    <Page title={t("article.title")} back="/news" actions={<StaffMenu article={article} />}>
      <article className="flex flex-col gap-4">
        <ArticlePicture
          url={article.imageUrl}
          className="sticker aspect-video w-full rounded-card bg-surface-3 object-cover"
          lazy={false}
        />
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
          {article.source && (
            <Link
              to="/news"
              search={{ source: article.source.id }}
              className="inline-flex min-w-0 items-center gap-1.5 font-bold text-ink hover:underline"
            >
              <SourceIcon source={article.source} className="size-5" />
              <span className="truncate">{article.source.name}</span>
            </Link>
          )}
          <span aria-hidden>·</span>
          <PublishedAt at={article.publishedAt} />
        </div>
        <Heading level={1}>{article.title}</Heading>
        {article.randomPick && (
          <p className="flex items-start gap-2.5 rounded-2xl border-2 border-ink bg-sun p-3 text-sm leading-relaxed font-bold text-[#17122b]">
            <Dices className="mt-0.5 size-5 shrink-0" />
            {t("random.explain")}
          </p>
        )}
        {article.summary && (
          <p className="text-[15px] leading-relaxed break-words whitespace-pre-line text-ink-soft">
            {article.summary}
          </p>
        )}

        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable sticker flex h-14 items-center justify-center gap-2 rounded-full bg-brand px-6 text-lg font-black text-on-brand"
          >
            <BookOpen className="size-5 shrink-0" />
            <span className="truncate">{t("article.read")}</span>
            <ExternalLink className="size-4 shrink-0 opacity-80" />
          </a>
        )}
        {url && (
          <p className="-mt-2 text-center text-xs text-ink-faint">
            {t("article.opensAt", { host: siteName(url) })}
          </p>
        )}

        <section aria-label={t("feedback.title")} className="rounded-card bg-surface p-4">
          <Heading level={3}>{t("feedback.title")}</Heading>
          {/* The thanks take the place of the question, so that nothing below moves. */}
          <div className="mt-0.5 mb-3 grid text-sm">
            <p className={cn("col-start-1 row-start-1 text-ink-soft", answered && "invisible")}>
              {t("feedback.lead")}
            </p>
            <p role="status" className="col-start-1 row-start-1 font-bold text-brand">
              {answered &&
                t(
                  article.feedback === feed.NewsFeedback.MORE
                    ? "feedback.thanksMore"
                    : "feedback.thanksLess",
                )}
            </p>
          </div>
          <FeedbackButtons article={article} />
        </section>

        {article.tags.length > 0 && (
          <ul aria-label={t("article.tags")} className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
            {article.tags.map((tag) => (
              <li key={tag} className="max-w-full">
                <HashtagLink tag={tag} scope="news" />
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-4" />
            {t("article.readers", { count: Number(article.clickCount) })}
          </span>
        </div>
        <ContentActions>
          <LikeAction subject={subject} />
          <CommentAction
            subject={subject}
            onOpen={() =>
              document
                .getElementById("article-comments")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          />
          <ShareAction subject={subject} title={article.title} path={`/news/${article.id}`} />
          <SaveAction subject={subject} />
          <MoreAction subject={subject} title={article.title} label={article.title} />
        </ContentActions>
      </article>
      <div id="article-comments" className="mt-8 scroll-mt-4">
        <CommentThread subject={subject} />
      </div>
      <Related article={article} />
    </Page>
  );
}

/** More articles carrying the article's first tag. */
function Related({ article }: { article: feed.NewsArticle }) {
  const { t } = useTranslation("news");
  const related = useQuery(newsQueries.related(newsClient, article.tags[0] ?? ""));
  const others = relatedArticles(article, related.data?.articles);
  if (others.length === 0 && !related.isLoadingError) return null;
  return (
    <section aria-label={t("article.related")} className="mt-8">
      <Heading className="mb-2 px-1">{t("article.related")}</Heading>
      {notRead(related) ? (
        <NotRead compact query={related} namespace="news" />
      ) : (
        <ul className="flex flex-col gap-2">
          {others.map((other) => (
            <li key={other.id}>
              <ArticleRow article={other} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Moderators and admins can take an article out of every list from its page. */
function StaffMenu({ article }: { article: feed.NewsArticle }) {
  const { t } = useTranslation("news");
  const roles = useMe()?.roles ?? [];
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const remove = useMutation({
    mutationFn: () => newsAdminClient().removeNewsArticle({ articleId: article.id }),
    onSuccess: () => {
      dropArticle(queryClient, article.id);
      say(NEWS_ANSWERS, "staff.articleRemoved");
      void navigate({ to: "/news" });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "news" })),
  });
  if (!roles.includes("admin") && !roles.includes("moderator")) return null;
  return (
    <>
      <Menu
        title={article.title}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={t("staff.menu")}>
            <MoreHorizontal className="size-5" />
          </Button>
        }
        actions={[
          {
            label: t("staff.removeArticle"),
            icon: <Trash2 />,
            danger: true,
            onSelect: () => setConfirming(true),
          },
        ]}
      />
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("staff.removeArticleTitle")}
        description={t("staff.removeArticleBody")}
        confirmLabel={t("staff.removeArticle")}
        danger
        send={() => remove.mutateAsync()}
      />
    </>
  );
}
