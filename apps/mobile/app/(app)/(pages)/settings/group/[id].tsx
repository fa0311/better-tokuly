import { useLocalSearchParams } from "expo-router";
import { SettingsGroupScreen } from "#/features/settings/settings-group-screen";

export default function SettingsGroup() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SettingsGroupScreen groupId={id} />;
}
