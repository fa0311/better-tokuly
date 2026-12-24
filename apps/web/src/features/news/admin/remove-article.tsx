import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { feed } from "@tokuly/api";
import { dropArticle, newsKeys } from "@tokuly/core/news";
import { articleAddressRule, articleIdFrom } from "@tokuly/core/news/rules";
import { Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { useTranslation } from "#/lib/use-translation";
import { newsAdminClient, newsClient } from "../api";
import { PublishedAt, SourceIcon } from "../parts";
import { Pane, staffErrorMessage } from "./parts";

/**
 * Takes one article out of every list and out of search; it is not fetched
 * again. Staff paste the article's address (or ID), check that it is the
 * right one, then confirm.
 */
export function RemoveArticle() {
  const { t } = useTranslation("news");
  const queryClient = useQueryClient();
  const [article, setArticle] = useState<feed.NewsArticle>();
  const [confirming, setConfirming] = useState(false);
  const form = useAppForm({
    defaultValues: { address: "" },
    onSubmit: async ({ value, formApi }) => {
      const id = articleIdFrom(value.address) ?? "";
      try {
        const found = await queryClient.fetchQuery({
          queryKey: newsKeys.article(id),
          queryFn: () => newsClient().getNewsArticle({ articleId: id }),
        });
        setArticle(found.article);
      } catch (error) {
        showRefusal(formApi, error, { NEWS_ARTICLE_NOT_FOUND: "address" }, "news");
      }
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => newsAdminClient().removeNewsArticle({ articleId: id }),
    onSuccess: (_response, id) => {
      dropArticle(queryClient, id);
      toast.success(t("staff.articleRemoved"));
      form.reset();
      setArticle(undefined);
    },
    onError: (error) => toast.error(staffErrorMessage(error)),
    onSettled: () => setConfirming(false),
  });

  return (
    <Pane title={t("staff.remove.title")}>
      <form.AppForm>
        <form.Form className="flex flex-col gap-3 p-4">
          <p className="text-sm leading-relaxed text-ink-soft">{t("staff.remove.lead")}</p>
          <form.AppField
            name="address"
            validators={{ onChange: articleAddressRule }}
            // What was found is no longer what is typed.
            listeners={{ onChange: () => setArticle(undefined) }}
          >
            {(field) => (
              <field.TextField
                namespace="news"
                label={t("staff.remove.field")}
                placeholder="/news/01a200b9-…"
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
              />
            )}
          </form.AppField>
          <form.Subscribe selector={(state) => state.values.address.trim() === ""}>
            {(empty) => (
              <form.SubmitButton
                variant="secondary"
                disabled={empty}
                icon={<Search className="size-4" />}
              >
                {t("staff.remove.find")}
              </form.SubmitButton>
            )}
          </form.Subscribe>
        </form.Form>
      </form.AppForm>
      {article && (
        <div
          className="flex flex-col gap-3 border-t-2 border-line p-4"
          data-testid="article-to-remove"
        >
          <div>
            <p className="leading-snug font-black break-words">{article.title}</p>
            <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-ink-soft">
              <SourceIcon source={article.source} />
              <span className="truncate font-bold">{article.source?.name}</span>
              <span aria-hidden>·</span>
              <PublishedAt at={article.publishedAt} className="shrink-0" />
            </p>
          </div>
          <Button
            variant="danger"
            icon={<Trash2 className="size-4" />}
            onClick={() => setConfirming(true)}
          >
            {t("staff.removeArticle")}
          </Button>
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("staff.removeArticleTitle")}
        description={t("staff.removeArticleBody")}
        confirmLabel={t("staff.removeArticle")}
        danger
        loading={remove.isPending}
        onConfirm={() => article && remove.mutate(article.id)}
      />
    </Pane>
  );
}
