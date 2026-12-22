import { useLocalSearchParams } from "expo-router";
import { EditShortScreen } from "#/features/shorts/edit-screen";

export default function EditShort() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditShortScreen key={id} shortId={id} />;
}
