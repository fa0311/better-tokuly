import { createFileRoute, redirect } from "@tanstack/react-router";

// `/news/articles/<id>` is an earlier address of an article, kept for the entries and links that carry
// it; its page is `/news/<id>`.
export const Route = createFileRoute("/_app/news/articles/$articleId")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/news/$articleId",
      params: { articleId: params.articleId },
      replace: true,
    });
  },
});
