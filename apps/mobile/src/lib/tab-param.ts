import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

/**
 * The tab a page shows, which its address may name (`?tab=`) as on the web. An address opened over
 * the page itself, as the tabs of the tab bar stay mounted, turns to its tab as well; it is spent
 * then, so the same address works again after the person has gone to another tab.
 */
export function useTabParam<T extends string>(values: readonly T[], first: T) {
  const { tab: param } = useLocalSearchParams<{ tab?: string }>();
  const asked = values.find((value) => value === param);
  const [tab, setTab] = useState<T>(asked ?? first);
  useEffect(() => {
    if (!asked) return;
    setTab(asked);
    router.setParams({ tab: undefined });
  }, [asked]);
  return [tab, setTab] as const;
}
