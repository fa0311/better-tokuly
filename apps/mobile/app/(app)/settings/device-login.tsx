import { useLocalSearchParams } from "expo-router";
import { DeviceLoginScreen } from "#/features/settings/device-login-screen";

export default function DeviceLogin() {
  const { code = "" } = useLocalSearchParams<{ code?: string }>();
  return <DeviceLoginScreen key={code} linked={code} />;
}
