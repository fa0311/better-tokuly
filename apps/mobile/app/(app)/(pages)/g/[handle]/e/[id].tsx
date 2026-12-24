import { useLocalSearchParams } from "expo-router";
import { EventScreen } from "#/features/community/event-screen";

export default function Event() {
  const { handle, id, comments } = useLocalSearchParams<{
    handle: string;
    id: string;
    comments?: string;
  }>();
  return <EventScreen key={id} handle={handle} eventId={id} atComments={comments === "1"} />;
}
