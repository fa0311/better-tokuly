import { createFileRoute } from "@tanstack/react-router";
import { DecisionScreen } from "#/features/decisions/decisions-screen";

export const Route = createFileRoute("/_app/decisions/$decisionId")({ component: DecisionPage });

function DecisionPage() {
  const { decisionId } = Route.useParams();
  return <DecisionScreen key={decisionId} decisionId={decisionId} />;
}
