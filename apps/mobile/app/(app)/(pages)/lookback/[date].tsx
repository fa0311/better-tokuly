import { useLocalSearchParams } from "expo-router";
import { LookbackDayScreen } from "#/features/lookback/day-screen";

export default function LookbackDay() {
  const { date } = useLocalSearchParams<{ date: string }>();
  return <LookbackDayScreen key={date} date={date} />;
}
