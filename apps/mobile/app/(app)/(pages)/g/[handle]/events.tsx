import { useLocalSearchParams } from "expo-router";
import { CommunityPlansScreen } from "#/features/community/plans-screen";

export default function CommunityPlans() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  return <CommunityPlansScreen key={handle} handle={handle} />;
}
