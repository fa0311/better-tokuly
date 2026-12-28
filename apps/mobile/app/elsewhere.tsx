import { Redirect, useLocalSearchParams } from "expo-router";
import { ElsewhereScreen } from "#/features/invites/elsewhere-screen";

/** `?url=`: an invite on another Tokuly server than the app is on, signed in or not. */
export default function Elsewhere() {
  const { url } = useLocalSearchParams<{ url?: string }>();
  return url ? <ElsewhereScreen url={url} /> : <Redirect href="/" />;
}
