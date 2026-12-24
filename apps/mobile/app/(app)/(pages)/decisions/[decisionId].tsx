import { useLocalSearchParams } from "expo-router";
import { DecisionScreen } from "#/features/decisions/decisions-screen";

export default function Decision() {
  const { decisionId } = useLocalSearchParams<{ decisionId: string }>();
  return <DecisionScreen key={decisionId} decisionId={decisionId} />;
}
