import { useLocalSearchParams } from "expo-router";
import { ConnectionCallbackScreen } from "#/features/settings/connections-screen";

export default function ConnectionCallback() {
  const {
    provider = "",
    code = "",
    state = "",
    error = "",
  } = useLocalSearchParams<{ provider?: string; code?: string; state?: string; error?: string }>();
  return (
    <ConnectionCallbackScreen
      key={state}
      provider={provider}
      code={code}
      state={state}
      error={error}
    />
  );
}
