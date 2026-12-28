import { useLocalSearchParams } from "expo-router";
import { EditEventScreen } from "#/features/community/event-form-screen";

export default function EditEvent() {
  const { handle, id } = useLocalSearchParams<{ handle: string; id: string }>();
  return <EditEventScreen key={id} handle={handle} eventId={id} />;
}
