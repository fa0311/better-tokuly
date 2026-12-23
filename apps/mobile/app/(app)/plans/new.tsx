import { planStart } from "@tokuly/core/plans";
import { useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { PlanNewScreen } from "#/features/plans/plan-new-screen";

export default function NewPlan() {
  const params = useLocalSearchParams();
  return <PlanNewScreen start={useMemo(() => planStart(params), [params])} />;
}
