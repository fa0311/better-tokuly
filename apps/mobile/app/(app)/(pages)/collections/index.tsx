import { Redirect, useLocalSearchParams } from "expo-router";
import { PublicCollectionsScreen } from "#/features/engagement/collection-screen";

/** `?user=<handle>`: the collections somebody shows to everybody. The caller's own are among what they saved. */
export default function Collections() {
  const { user } = useLocalSearchParams<{ user?: string }>();
  if (!user) return <Redirect href="/bookmarks" />;
  return <PublicCollectionsScreen key={user} handle={user} />;
}
