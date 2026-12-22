import { useLocalSearchParams } from "expo-router";
import { DeviceLoginScreen } from "#/features/settings/device-login-screen";

export default function DeviceLogin() {
  const { code } = useLocalSearchParams<{ code?: string | string[] }>();
  // A link may carry anything: only one code is a code, as on the web.
  const linked = typeof code === "string" ? code.trim() : "";
  return <DeviceLoginScreen key={linked} linked={linked} />;
}
