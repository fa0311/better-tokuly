import { useLocalSearchParams } from "expo-router";
import { checkInPoint } from "#/features/places/check-in-path";
import { CheckInScreen } from "#/features/places/check-in-screen";

export default function CheckInHere() {
  return <CheckInScreen point={checkInPoint(useLocalSearchParams())} />;
}
