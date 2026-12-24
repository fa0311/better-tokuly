import { createFileRoute } from "@tanstack/react-router";
import { REVIEW_LISTS, type ReviewList } from "#/features/miniapps/review-lists";
import { ReviewScreen } from "#/features/miniapps/review-screen";

export const Route = createFileRoute("/_app/admin/mini-apps")({
  validateSearch: (search: Record<string, unknown>): { list?: ReviewList } => ({
    list: REVIEW_LISTS.find((list) => list === search.list),
  }),
  component: Review,
});

function Review() {
  return <ReviewScreen list={Route.useSearch().list ?? "waiting"} />;
}
