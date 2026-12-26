import { createFileRoute } from "@tanstack/react-router";
import { QuestionScreen } from "#/features/ask/question-screen";

/** `/ask/q/<id>`: the address the server uses for a question in notifications, search, the feed and share links. */
export const Route = createFileRoute("/_app/ask/q/$questionId")({
  component: QuestionPage,
});

function QuestionPage() {
  const { questionId } = Route.useParams();
  return <QuestionScreen key={questionId} questionId={questionId} />;
}
